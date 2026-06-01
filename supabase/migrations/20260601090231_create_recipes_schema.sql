/*
  # Create Food Suggestion App Schema

  ## Summary
  Sets up the core database tables for a food suggestion web application.

  ## New Tables

  ### `recipes`
  - `id` (uuid, PK) - unique recipe identifier
  - `name` (text) - recipe display name
  - `description` (text) - brief recipe overview
  - `cuisine` (text) - cuisine type (e.g., Italian, Mexican)
  - `difficulty` (text) - easy / medium / hard
  - `prep_time_minutes` (int) - preparation time
  - `cook_time_minutes` (int) - cooking time
  - `servings` (int) - number of servings
  - `image_url` (text) - Pexels stock photo URL
  - `created_at` (timestamptz)

  ### `recipe_ingredients`
  - `id` (uuid, PK)
  - `recipe_id` (uuid, FK → recipes)
  - `ingredient_name` (text) - normalized lowercase ingredient name
  - `quantity` (text) - amount (e.g., "2", "1/2")
  - `unit` (text) - unit (e.g., "cups", "tbsp")
  - `is_optional` (bool)

  ### `recipe_steps`
  - `id` (uuid, PK)
  - `recipe_id` (uuid, FK → recipes)
  - `step_number` (int) - ordering
  - `instruction` (text) - step description

  ## Security
  - RLS enabled on all tables
  - Public read-only access (anon can read recipes; no write access)
*/

CREATE TABLE IF NOT EXISTS recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  cuisine text NOT NULL DEFAULT 'International',
  difficulty text NOT NULL DEFAULT 'easy',
  prep_time_minutes int NOT NULL DEFAULT 10,
  cook_time_minutes int NOT NULL DEFAULT 20,
  servings int NOT NULL DEFAULT 4,
  image_url text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  ingredient_name text NOT NULL,
  quantity text NOT NULL DEFAULT '',
  unit text NOT NULL DEFAULT '',
  is_optional bool NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS recipe_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  step_number int NOT NULL,
  instruction text NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_recipe_id ON recipe_ingredients(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_name ON recipe_ingredients(ingredient_name);
CREATE INDEX IF NOT EXISTS idx_recipe_steps_recipe_id ON recipe_steps(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_steps_step_number ON recipe_steps(recipe_id, step_number);

-- RLS
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_steps ENABLE ROW LEVEL SECURITY;

-- Public read access for all recipes (this is a public recipe database)
CREATE POLICY "Anyone can read recipes"
  ON recipes FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can read recipe ingredients"
  ON recipe_ingredients FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can read recipe steps"
  ON recipe_steps FOR SELECT
  TO anon, authenticated
  USING (true);
