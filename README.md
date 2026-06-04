# food_suggest

[![Open in Bolt](https://bolt.new/static/open-in-bolt.svg)](https://bolt.new/~/sb1-ila1vrgm)

Local setup
-----------

1. Copy `.env.example` to `.env` and fill in your Supabase details:

	- `VITE_SUPABASE_URL`
	- `VITE_SUPABASE_ANON_KEY`

2. Install deps and run:

```bash
npm install
npm run dev
```

If you don't provide Supabase env vars the app will still run, but features that call Supabase Functions or the database will be disabled and a warning will appear in the console.

Detailed description
--------------------

`food_suggest` is a lightweight React + TypeScript application (Vite) that suggests food recipes based on a list of available ingredients. It integrates with Supabase Functions to compute recipe suggestions server-side and stores recipe data in a Supabase database for persistence. The project provides a clean, modern UI using TailwindCSS and supports fast development with Vite's hot module replacement.

Key features
 - Suggest recipes based on user-provided ingredients (via Supabase Function `suggest-recipes`).
 - Displays recipe details, ingredients and step-by-step instructions.
 - Lightweight React + TypeScript frontend built with Vite for fast local development.
 - Optional Supabase integration for functions, authentication, and storage.

When to use this project
 - As a starter to build recipe or meal-planning apps.
 - To learn integrating Supabase Functions with a React frontend.
 - As a template for small full-stack apps using serverless functions.

Project structure
 - `src/` — React application source (components, pages, styles).
 - `supabase/` — server-side functions and database migrations for Supabase.
 - `package.json` — npm scripts and dependencies.
 - `.env.example` — example environment variables for local development.

Tech stack
 - Frontend: React 18, TypeScript, Vite
 - Styling: TailwindCSS, PostCSS
 - Backend / Functions: Supabase Functions
 - Hosting / Deployment: Any static host for the frontend (Vercel, Netlify) plus Supabase for functions and database

Contributing
 - Fork the repository, create a feature branch, and open a PR with a clear description of changes.
 - Run linters and type checks before submitting: `npm run lint` and `npm run typecheck`.

Security and environment
 - Do NOT commit secrets. Use `.env` (ignored by git) for local env vars.
 - Provide only `VITE_`-prefixed vars in `.env` so Vite exposes them to the client.

License
 - This repository does not include a license file. Add `LICENSE` if you'd like to set terms for reuse.

Getting help
 - Open an issue on the GitHub repository describing the problem and steps to reproduce.

Contact
 - For quick changes, edit the README locally and push a branch, then create a PR on GitHub.
