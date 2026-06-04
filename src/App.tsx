import { useState, useRef } from 'react';
import {
  ChefHat, Search, X, Plus, Clock, Users, Flame,
  Utensils, ChevronRight, Star, BookOpen, Loader2,
  AlertTriangle
} from 'lucide-react';
import { suggestRecipes } from './lib/api';
import type { Recipe } from './types';
import RecipeModal from './components/RecipeModal';
import RAGPanel from './components/RAGPanel';

const SUGGESTED_INGREDIENTS = [
  'chicken', 'eggs', 'garlic', 'tomato', 'onion', 'butter',
  'rice', 'pasta', 'cheese', 'mushroom', 'lemon', 'avocado',
  'potato', 'salmon', 'shrimp', 'beef', 'banana', 'milk',
];

const DIFFICULTY_COLOR: Record<string, string> = {
  easy: 'text-emerald-600 bg-emerald-50',
  medium: 'text-amber-600 bg-amber-50',
  hard: 'text-red-600 bg-red-50',
};

export default function App() {
  const [inputValue, setInputValue] = useState('');
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function addIngredient(value: string) {
    const clean = value.trim().toLowerCase();
    if (!clean || ingredients.includes(clean)) return;
    setIngredients((prev) => [...prev, clean]);
    setInputValue('');
    inputRef.current?.focus();
  }

  function removeIngredient(ing: string) {
    setIngredients((prev) => prev.filter((i) => i !== ing));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addIngredient(inputValue);
    }
    if (e.key === 'Backspace' && !inputValue && ingredients.length > 0) {
      removeIngredient(ingredients[ingredients.length - 1]);
    }
  }

  async function handleSearch() {
    if (ingredients.length === 0) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const results = await suggestRecipes(ingredients);
      setRecipes(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  function clearAll() {
    setIngredients([]);
    setRecipes([]);
    setSearched(false);
    setError(null);
    setInputValue('');
    inputRef.current?.focus();
  }

  const unusedSuggestions = SUGGESTED_INGREDIENTS.filter(
    (s) => !ingredients.includes(s)
  ).slice(0, 10);

  return (
    <div className="min-h-screen bg-[#faf9f7]">
      {/* Header */}
      <header className="bg-white border-b border-stone-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center shadow">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-stone-900 leading-none">FridgeMate</h1>
            <p className="text-xs text-stone-400 mt-0.5">Cook with what you have</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-10">
        {/* Hero */}
        {!searched && (
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-orange-50 text-orange-600 text-sm font-medium px-4 py-1.5 rounded-full mb-5 border border-orange-100">
              <Flame className="w-3.5 h-3.5" />
              No meal planning stress
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-stone-900 leading-tight mb-4">
              What's in your<br />
              <span className="text-orange-500">fridge?</span>
            </h2>
            <p className="text-stone-500 text-lg max-w-md mx-auto">
              Tell us your ingredients and we'll suggest delicious recipes you can make right now.
            </p>
          </div>
        )}

        {/* Ingredient Input Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6 mb-8">
          {searched && (
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-stone-700">Your ingredients</h3>
              <button
                onClick={clearAll}
                className="text-xs text-stone-400 hover:text-stone-600 transition-colors flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Clear all
              </button>
            </div>
          )}

          {/* Chips + Input */}
          <div
            className="flex flex-wrap gap-2 p-3 bg-stone-50 rounded-xl border border-stone-200 min-h-[52px] cursor-text focus-within:ring-2 focus-within:ring-orange-400 focus-within:border-orange-400 transition-all"
            onClick={() => inputRef.current?.focus()}
          >
            {ingredients.map((ing) => (
              <span
                key={ing}
                className="flex items-center gap-1.5 bg-orange-100 text-orange-800 text-sm font-medium px-3 py-1 rounded-full"
              >
                {ing}
                <button
                  onClick={(e) => { e.stopPropagation(); removeIngredient(ing); }}
                  className="hover:text-orange-600 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={ingredients.length === 0 ? 'Type an ingredient and press Enter...' : 'Add more...'}
              className="flex-1 min-w-[180px] bg-transparent text-stone-800 placeholder-stone-400 text-sm outline-none py-1"
            />
            {inputValue && (
              <button
                onClick={() => addIngredient(inputValue)}
                className="flex items-center gap-1 bg-orange-500 text-white text-xs font-medium px-3 py-1 rounded-full hover:bg-orange-600 transition-colors"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            )}
          </div>

          {/* Quick add suggestions */}
          {unusedSuggestions.length > 0 && (
            <div className="mt-3">
              <p className="text-xs text-stone-400 mb-2">Quick add:</p>
              <div className="flex flex-wrap gap-1.5">
                {unusedSuggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => addIngredient(s)}
                    className="text-xs text-stone-600 bg-stone-100 hover:bg-orange-100 hover:text-orange-700 px-2.5 py-1 rounded-full transition-colors border border-stone-200 hover:border-orange-200"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Button */}
          <div className="mt-4 flex gap-3">
            <button
              onClick={handleSearch}
              disabled={ingredients.length === 0 || loading}
              className="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Finding recipes...</>
              ) : (
                <><Search className="w-4 h-4" /> Find Recipes</>
              )}
            </button>
            {ingredients.length > 0 && !loading && (
              <button
                onClick={clearAll}
                className="px-4 py-3 rounded-xl border border-stone-200 text-stone-500 hover:bg-stone-50 transition-colors text-sm font-medium"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 rounded-xl p-4 mb-6">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Results */}
        {searched && !loading && !error && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-xl font-bold text-stone-900">
                  {recipes.length > 0 ? `${recipes.length} recipe${recipes.length > 1 ? 's' : ''} found` : 'No recipes found'}
                </h3>
                {recipes.length > 0 && (
                  <p className="text-stone-500 text-sm mt-0.5">
                    Based on {ingredients.length} ingredient{ingredients.length > 1 ? 's' : ''} you provided
                  </p>
                )}
              </div>
              {recipes.length > 0 && (
                <div className="flex items-center gap-1.5 text-stone-400 text-sm">
                  <BookOpen className="w-4 h-4" />
                  Sorted by match
                </div>
              )}
            </div>

            {recipes.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-stone-100">
                <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Utensils className="w-7 h-7 text-stone-400" />
                </div>
                <h4 className="text-stone-800 font-semibold mb-2">No matching recipes</h4>
                <p className="text-stone-500 text-sm max-w-sm mx-auto">
                  Try adding more ingredients or different combinations to discover recipes.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {recipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    userIngredients={ingredients}
                    onClick={() => setSelectedRecipe(recipe)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* RAG panel */}
        <RAGPanel />

        {/* Empty state before search */}
        {!searched && (
          <div className="mt-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-4 text-center">
              Popular recipe categories
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Quick & Easy', desc: '< 30 mins', icon: '⚡', color: 'bg-yellow-50 border-yellow-100' },
                { label: 'Pasta & Noodles', desc: 'Comfort classics', icon: '🍝', color: 'bg-orange-50 border-orange-100' },
                { label: 'Healthy Bowls', desc: 'Fresh & vibrant', icon: '🥗', color: 'bg-green-50 border-green-100' },
                { label: 'Protein-Rich', desc: 'Chicken, fish, beef', icon: '🥩', color: 'bg-rose-50 border-rose-100' },
                { label: 'Breakfast', desc: 'Start your day', icon: '🥞', color: 'bg-amber-50 border-amber-100' },
                { label: 'One-Pan Meals', desc: 'Less washing up', icon: '🍳', color: 'bg-sky-50 border-sky-100' },
              ].map((cat) => (
                <div key={cat.label} className={`${cat.color} border rounded-xl p-4 cursor-default`}>
                  <div className="text-2xl mb-1">{cat.icon}</div>
                  <p className="font-semibold text-stone-800 text-sm">{cat.label}</p>
                  <p className="text-stone-400 text-xs">{cat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Recipe Modal */}
      {selectedRecipe && (
        <RecipeModal
          recipe={selectedRecipe}
          userIngredients={ingredients}
          onClose={() => setSelectedRecipe(null)}
        />
      )}
    </div>
  );
}

function RecipeCard({
  recipe,
  userIngredients,
  onClick,
}: {
  recipe: Recipe;
  userIngredients: string[];
  onClick: () => void;
}) {
  const matchPercent = recipe.score;

  return (
    <button
      onClick={onClick}
      className="text-left bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group"
    >
      {/* Image */}
      <div className="relative h-44 overflow-hidden bg-stone-100">
        <img
          src={recipe.image_url}
          alt={recipe.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        {/* Match badge */}
        <div className="absolute top-3 right-3">
          <span className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full shadow ${
            matchPercent >= 80 ? 'bg-emerald-500 text-white' :
            matchPercent >= 50 ? 'bg-amber-400 text-white' :
            'bg-white/90 text-stone-700'
          }`}>
            <Star className="w-3 h-3" />
            {matchPercent}% match
          </span>
        </div>
        {/* Cuisine tag */}
        <div className="absolute bottom-3 left-3">
          <span className="text-xs font-medium bg-white/90 text-stone-700 px-2 py-0.5 rounded-full">
            {recipe.cuisine}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-stone-900 text-base leading-tight">{recipe.name}</h3>
          <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-orange-400 transition-colors shrink-0 mt-0.5" />
        </div>
        <p className="text-stone-500 text-xs leading-relaxed mb-3 line-clamp-2">{recipe.description}</p>

        {/* Meta row */}
        <div className="flex items-center gap-3 text-xs text-stone-500 mb-3">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {recipe.prep_time_minutes + recipe.cook_time_minutes} min
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {recipe.servings} servings
          </span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${DIFFICULTY_COLOR[recipe.difficulty]}`}>
            {recipe.difficulty}
          </span>
        </div>

        {/* Ingredient match indicator */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-stone-400">
              {recipe.matchedCount} of {recipe.totalIngredients} ingredients
            </span>
          </div>
          <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                matchPercent >= 80 ? 'bg-emerald-400' :
                matchPercent >= 50 ? 'bg-amber-400' : 'bg-stone-300'
              }`}
              style={{ width: `${Math.min(100, (recipe.matchedCount / recipe.totalIngredients) * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </button>
  );
}
