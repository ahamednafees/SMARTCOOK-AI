import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class LocalHashEmbeddings {
  constructor(dimension = 256) {
    this.dimension = dimension;
  }

  vectorize(text) {
    const vec = new Array(this.dimension).fill(0);
    const tokens = String(text).toLowerCase().match(/[a-z0-9]+/g) || [];

    for (const token of tokens) {
      let hash = 0;
      for (let i = 0; i < token.length; i += 1) {
        hash = (hash * 31 + token.charCodeAt(i)) >>> 0;
      }
      vec[hash % this.dimension] += 1;
    }

    const norm = Math.sqrt(vec.reduce((sum, value) => sum + value * value, 0)) || 1;
    return vec.map((value) => value / norm);
  }
}

const embeddings = new LocalHashEmbeddings();
const app = express();

app.use(cors({ origin: 'http://localhost:5174' }));
app.options('*', cors());
app.use(express.json());

const documents = [];

function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, value, index) => sum + value * b[index], 0);
  const normA = Math.sqrt(a.reduce((sum, value) => sum + value * value, 0)) || 1;
  const normB = Math.sqrt(b.reduce((sum, value) => sum + value * value, 0)) || 1;
  return dot / (normA * normB);
}

function chunkText(text, size = 1000, overlap = 120) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(text.length, start + size);
    chunks.push(text.slice(start, end));
    if (end === text.length) break;
    start = end - overlap;
  }

  return chunks;
}

function collectFiles() {
  const base = path.resolve(__dirname, '..');
  const files = ['README.md'];
  const stack = [path.join(base, 'src')];

  while (stack.length > 0) {
    const dir = stack.pop();
    if (!fs.existsSync(dir)) continue;

    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (/\.(md|ts|tsx|js|jsx|json|txt)$/.test(fullPath)) {
        files.push(path.relative(base, fullPath));
      }
    }
  }

  return files;
}

function buildDocuments() {
  const base = path.resolve(__dirname, '..');
  const files = collectFiles();

  console.log('Discovered files:', files.length);

  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(base, file), 'utf8');
      for (const chunk of chunkText(raw)) {
        documents.push({
          file,
          text: chunk,
          embedding: embeddings.vectorize(chunk),
        });
      }
    } catch (error) {
      console.warn('Failed to read file', file, error?.message ?? error);
    }
  }

  console.log('Loaded', documents.length, 'doc chunks into the local retriever');
}

function retrieve(question, limit = 3) {
  const queryEmbedding = embeddings.vectorize(question);
  return [...documents]
    .map((doc) => ({
      ...doc,
      score: cosineSimilarity(queryEmbedding, doc.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function buildAnswer(question, docs) {
  const sourceList = docs.map((doc, index) => {
    const excerpt = doc.text.replace(/\s+/g, ' ').trim().slice(0, 320);
    return `${index + 1}. ${doc.file} (${Math.round(doc.score * 100)}% match)\n   ${excerpt}`;
  });

  return [
    `Question: ${question}`,
    '',
    'Top matching sources:',
    ...sourceList,
    '',
    'This response is generated locally with a hashed retriever. It does not call OpenAI and works without API keys.',
  ].join('\n');
}

app.get('/api/health', (req, res) => {
  const payload = {
    ok: true,
    status: 'healthy',
    documents: documents.length,
    retriever: 'local',
  };

  if (req.accepts('html')) {
    res.type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Food Suggest Health</title>
    <style>
      body { font-family: system-ui, sans-serif; margin: 32px; color: #111827; background: #f9fafb; }
      .card { max-width: 420px; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px; background: white; box-shadow: 0 8px 30px rgba(0,0,0,.06); }
      h1 { margin: 0 0 8px; font-size: 24px; }
      p { margin: 8px 0; line-height: 1.5; }
      .ok { color: #059669; font-weight: 700; }
      .meta { color: #6b7280; font-size: 14px; }
      code { background: #f3f4f6; padding: 2px 6px; border-radius: 6px; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Server Health</h1>
      <p class="ok">OK</p>
      <p>Local retriever is running and indexed <strong>${payload.documents}</strong> document chunks.</p>
      <p class="meta">Status: <code>${payload.status}</code> · Retriever: <code>${payload.retriever}</code></p>
    </div>
  </body>
</html>`);
    return;
  }

  res.json(payload);
});

app.post('/api/ask', (req, res) => {
  const { question } = req.body ?? {};

  if (!question || typeof question !== 'string') {
    return res.status(400).json({ error: 'Missing question' });
  }

  if (documents.length === 0) {
    return res.status(503).json({ error: 'Retriever is not ready yet' });
  }

  const docs = retrieve(question, 3);
  return res.json({
    answer: buildAnswer(question, docs),
    sources: docs.map((doc) => ({ file: doc.file, score: doc.score })),
  });
});

buildDocuments();

const port = process.env.PORT || 5175;
app.listen(port, () => {
  console.log('Local retriever server listening on', port);
});
