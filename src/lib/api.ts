import { supabase } from '../lib/supabase';
import type { Recipe } from '../types';

export async function suggestRecipes(ingredients: string[]): Promise<Recipe[]> {
  const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/suggest-recipes`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ingredients }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? 'Failed to fetch suggestions');
  }

  const data = await res.json();
  return data.recipes as Recipe[];
}

export { supabase };
