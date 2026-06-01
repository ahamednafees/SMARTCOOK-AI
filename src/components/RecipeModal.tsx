import { useEffect } from 'react';
import {
  X, Clock, Users, ChefHat, CheckCircle2, Circle,
  Flame, Star, UtensilsCrossed
} from 'lucide-react';
import type { Recipe } from '../types';

interface Props {
  recipe: Recipe;
  userIngredients: string[];
  onClose: () => void;
}

const DIFFICULTY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  easy: { label: 'Easy', color: 'text-emerald-700', bg: 'bg-emerald-50' },
  medium: { label: 'Medium', color: 'text-amber-700', bg: 'bg-amber-50' },
  hard: { label: 'Hard', color: 'text-red-700', bg: 'bg-red-50' },
};

export default function RecipeModal({ recipe, userIngredients, onClose }: Props) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const sortedSteps = [...recipe.steps].sort((a, b) => a.step_number - b.step_number);
  const diff = DIFFICULTY_CONFIG[recipe.difficulty] ?? DIFFICULTY_CONFIG.easy;
  const totalTime = recipe.prep_time_minutes + recipe.cook_time_minutes;

  function isMatched(ingredientName: string) {
    return userIngredients.some((u) => {
      const ing = ingredientName.toLowerCase();
      return ing.includes(u) || u.includes(ing);
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Sheet */}
      <div
        className="relative bg-white w-full sm:max-w-2xl max-h-[95vh] sm:max-h-[90vh] rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero image */}
        <div className="relative h-56 sm:h-64 shrink-0 bg-stone-100">
          <img
            src={recipe.image_url}
            alt={recipe.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow"
          >
            <X className="w-4 h-4 text-stone-700" />
          </button>

          {/* Match badge */}
          <div className="absolute top-4 left-4">
            <span className={`flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-full shadow ${
              recipe.score >= 80 ? 'bg-emerald-500 text-white' :
              recipe.score >= 50 ? 'bg-amber-400 text-white' :
              'bg-white/90 text-stone-700'
            }`}>
              <Star className="w-3.5 h-3.5" />
              {recipe.score}% match
            </span>
          </div>

          {/* Title overlay */}
          <div className="absolute bottom-4 left-5 right-5">
            <span className="text-white/80 text-xs font-medium mb-1 block">{recipe.cuisine} cuisine</span>
            <h2 className="text-white text-2xl font-bold leading-tight">{recipe.name}</h2>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {/* Stats bar */}
          <div className="flex items-center divide-x divide-stone-100 border-b border-stone-100 bg-stone-50">
            <div className="flex-1 flex flex-col items-center py-3 gap-0.5">
              <Clock className="w-4 h-4 text-stone-400" />
              <span className="text-sm font-bold text-stone-800">{totalTime} min</span>
              <span className="text-xs text-stone-400">Total time</span>
            </div>
            <div className="flex-1 flex flex-col items-center py-3 gap-0.5">
              <Clock className="w-4 h-4 text-stone-400" />
              <span className="text-sm font-bold text-stone-800">{recipe.prep_time_minutes} min</span>
              <span className="text-xs text-stone-400">Prep</span>
            </div>
            <div className="flex-1 flex flex-col items-center py-3 gap-0.5">
              <Flame className="w-4 h-4 text-stone-400" />
              <span className="text-sm font-bold text-stone-800">{recipe.cook_time_minutes} min</span>
              <span className="text-xs text-stone-400">Cook</span>
            </div>
            <div className="flex-1 flex flex-col items-center py-3 gap-0.5">
              <Users className="w-4 h-4 text-stone-400" />
              <span className="text-sm font-bold text-stone-800">{recipe.servings}</span>
              <span className="text-xs text-stone-400">Servings</span>
            </div>
            <div className="flex-1 flex flex-col items-center py-3 gap-0.5">
              <ChefHat className="w-4 h-4 text-stone-400" />
              <span className={`text-sm font-bold capitalize ${diff.color}`}>{diff.label}</span>
              <span className="text-xs text-stone-400">Level</span>
            </div>
          </div>

          <div className="p-5 space-y-7">
            {/* Description */}
            <p className="text-stone-600 text-sm leading-relaxed">{recipe.description}</p>

            {/* Ingredients */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 bg-orange-100 rounded-lg flex items-center justify-center">
                  <UtensilsCrossed className="w-4 h-4 text-orange-600" />
                </div>
                <h3 className="font-bold text-stone-900 text-base">Ingredients</h3>
                <span className="text-xs text-stone-400 ml-auto">
                  {recipe.matchedCount}/{recipe.totalIngredients} you have
                </span>
              </div>
              <ul className="space-y-2">
                {recipe.ingredients.map((ing) => {
                  const matched = isMatched(ing.ingredient_name);
                  return (
                    <li
                      key={ing.id}
                      className={`flex items-center gap-3 p-2.5 rounded-xl text-sm transition-colors ${
                        matched ? 'bg-emerald-50 border border-emerald-100' : 'bg-stone-50 border border-stone-100'
                      }`}
                    >
                      {matched ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-stone-300 shrink-0" />
                      )}
                      <span className={`flex-1 capitalize ${matched ? 'text-stone-800 font-medium' : 'text-stone-600'}`}>
                        {ing.ingredient_name}
                        {ing.is_optional && (
                          <span className="ml-1.5 text-xs text-stone-400 font-normal">(optional)</span>
                        )}
                      </span>
                      {(ing.quantity || ing.unit) && (
                        <span className="text-stone-400 text-xs font-medium shrink-0">
                          {ing.quantity} {ing.unit}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Preparation Steps */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 bg-orange-100 rounded-lg flex items-center justify-center">
                  <ChefHat className="w-4 h-4 text-orange-600" />
                </div>
                <h3 className="font-bold text-stone-900 text-base">Preparation Steps</h3>
              </div>
              <ol className="space-y-4">
                {sortedSteps.map((step) => (
                  <li key={step.id} className="flex gap-4">
                    <div className="shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-sm">
                      {step.step_number}
                    </div>
                    <div className="flex-1 pt-1">
                      <p className="text-stone-700 text-sm leading-relaxed">{step.instruction}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Bottom padding for mobile */}
            <div className="h-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
