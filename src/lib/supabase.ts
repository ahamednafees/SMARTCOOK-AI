import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let _supabase: ReturnType<typeof createClient> | null = null;

if (supabaseUrl && supabaseAnonKey) {
	_supabase = createClient(supabaseUrl, supabaseAnonKey);
} else {
	// Don't throw here so the app can run without Supabase configured locally.
	// Callers should handle missing features (e.g. functions) when env vars are absent.
	// Log a visible warning to help developers configure the app.
	// eslint-disable-next-line no-console
	console.warn(
		'VITE_SUPABASE_URL and/or VITE_SUPABASE_ANON_KEY are not set. Supabase client is disabled.'
	);
}

export const supabase = _supabase as unknown as ReturnType<typeof createClient>;
