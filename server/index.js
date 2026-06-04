const fs = require('fs');
const path = require('path');
const express = require('express');
require('dotenv').config();

const OPENAI_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_KEY) {
  console.warn('OPENAI_API_KEY not set in server/.env — server will not be able to call OpenAI.');
}

const app = express();
app.use(express.json());

// Simple in-memory vector store
let VECTOR_STORE = [];

function cosine(a, b) {
  const dot = a.reduce((s, v, i) => s + v * b[i], 0);
  const na = Math.sqrt(a.reduce((s, v) => s + v * v, 0));
  const nb = Math.sqrt(b.reduce((s, v) => s + v * v, 0));
  return dot / (na * nb + 1e-10);
}

const { OpenAI } = require('openai');
const fetch = require('node-fetch');
const openai = new OpenAI({ apiKey: OPENAI_KEY });

async function embedText(text) {
  if (!OPENAI_KEY) throw new Error('OPENAI_API_KEY not configured');
  const resp = await openai.embeddings.create({ model: 'text-embedding-3-small', input: text });
  if (!resp || !resp.data || !resp.data[0] || !resp.data[0].embedding) {
    throw new Error('Invalid embedding response');
  }
  return resp.data[0].embedding;
}

async function loadDocs() {
  const base = path.resolve(__dirname, '..');
  const files = ['README.md'];
  const srcDir = path.join(base, 'src');
  if (fs.existsSync(srcDir)) {
    const walk = (dir) => {
      for (const f of fs.readdirSync(dir)) {
        const p = path.join(dir, f);
        if (fs.statSync(p).isDirectory()) walk(p);
        else if (/\.(md|ts|tsx|js|jsx|json|txt)$/.test(p)) files.push(path.relative(base, p));
      }
    };
    walk(srcDir);
  }

  VECTOR_STORE = [];
  console.log('Discovered files:', files.length);
  for (const file of files) {
    try {
      const txt = fs.readFileSync(path.join(base, file), 'utf8');
      // chunk by 1000 chars
      const chunkSize = 1000;
      for (let i = 0; i < txt.length; i += chunkSize) {
        const chunk = txt.slice(i, i + chunkSize);
        let emb;
        try {
          // eslint-disable-next-line no-await-in-loop
          emb = OPENAI_KEY ? await embedText(chunk) : new Array(1536).fill(0);
        } catch (err) {
          console.warn('Embedding failed for chunk, using fallback zero vector:', err?.message ?? err);
          emb = new Array(1536).fill(0);
        }
        VECTOR_STORE.push({ file, text: chunk, embedding: emb });
      }
    } catch (e) {
      console.warn('Failed to read file', file, e?.message ?? e);
    }
  }
  console.log('Loaded', VECTOR_STORE.length, 'doc chunks into memory');
}

app.post('/api/ask', async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ error: 'Missing question' });
  if (!OPENAI_KEY) return res.status(500).json({ error: 'OPENAI_API_KEY not configured on server' });

  try {
    const qEmb = await embedText(question);
    // score
    const scored = VECTOR_STORE.map((doc) => ({ ...doc, score: cosine(qEmb, doc.embedding) }));
    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 3);
    const context = top.map((t) => `---
file: ${t.file}
${t.text}`).join('\n\n');

    const messages = [
      { role: 'system', content: 'You are a helpful assistant that uses the provided context to answer.' },
      { role: 'user', content: `Context:
${context}
\nQuestion: ${question}` },
    ];

    const chat = await openai.chat.completions.create({ model: 'gpt-3.5-turbo', messages, max_tokens: 500 });
    const answer = chat?.choices?.[0]?.message?.content ?? '';
    res.json({ answer, sources: top.map((t) => ({ file: t.file, score: t.score })) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

(async () => {
  await loadDocs();
  const port = process.env.PORT || 5175;
  app.listen(port, () => console.log('RAG server listening on', port));
})();
