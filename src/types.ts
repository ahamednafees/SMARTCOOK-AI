export interface RecipeIngredient {
  id: string;
  recipe_id: string;
  ingredient_name: string;
  quantity: string;
  unit: string;
  is_optional: boolean;
}

export interface RecipeStep {
  id: string;
  recipe_id: string;
  step_number: number;
  instruction: string;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  difficulty: 'easy' | 'medium' | 'hard';
  prep_time_minutes: number;
  cook_time_minutes: number;
  servings: number;
  image_url: string;
  created_at: string;
  score: number;
  matchedCount: number;
  totalIngredients: number;
  steps: RecipeStep[];
  ingredients: RecipeIngredient[];
}
