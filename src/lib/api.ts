import { supabase } from '../lib/supabase';
import type { Recipe } from '../types';

export async function suggestRecipes(ingredients: string[]): Promise<Recipe[]> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    // Supabase not configured — return empty suggestions and log a warning.
    // This keeps the app running locally without secrets.
    // eslint-disable-next-line no-console
    console.warn('VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is not set. suggestRecipes will return an empty list.');
    return [];
  }

  const url = `${supabaseUrl}/functions/v1/suggest-recipes`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${supabaseAnonKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ingredients }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? 'Failed to fetch suggestions');
  }

  const data = await res.json();
  return data.recipes as Recipe[];
}

export { supabase };

export async function askRAG(question: string) {
  try {
    const res = await fetch('http://localhost:5175/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
    return await res.json();
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('askRAG failed', e?.message ?? e);
    return { error: e?.message ?? String(e) };
  }
}
