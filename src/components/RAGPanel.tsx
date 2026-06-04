import { useState } from 'react';
import { askRAG } from '../lib/api';

export default function RAGPanel() {
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const res = await askRAG(q);
      if (res?.error) setError(res.error);
      else setResult(res.answer ?? JSON.stringify(res));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 bg-white rounded-2xl border border-stone-100 p-6">
      <h4 className="text-sm font-semibold mb-2">Ask the codebase (RAG)</h4>
      <div className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="flex-1 border rounded px-3 py-2"
          placeholder="Ask a question about this project"
        />
        <button onClick={submit} disabled={!q || loading} className="px-4 py-2 bg-orange-500 text-white rounded">
          {loading ? 'Working...' : 'Ask'}
        </button>
      </div>
      {error && <p className="text-red-600 mt-3">{error}</p>}
      {result && (
        <div className="mt-4 whitespace-pre-wrap text-sm text-stone-700">
          {result}
        </div>
      )}
    </div>
  );
}
