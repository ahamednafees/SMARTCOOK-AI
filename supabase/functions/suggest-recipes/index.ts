import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { ingredients } = await req.json() as { ingredients: string[] };

    if (!ingredients || ingredients.length === 0) {
      return new Response(
        JSON.stringify({ error: "No ingredients provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Normalize ingredient names to lowercase
    const normalizedIngredients = ingredients.map((i) => i.toLowerCase().trim());

    // Get all recipe ingredients to perform matching
    const { data: allIngredients, error: ingError } = await supabase
      .from("recipe_ingredients")
      .select("recipe_id, ingredient_name, is_optional");

    if (ingError) throw ingError;

    // Build a map: recipe_id => { matched, total, optional_matched }
    const recipeMap: Record<string, { matched: number; total: number; required: number; requiredMatched: number }> = {};

    for (const row of allIngredients ?? []) {
      const rid = row.recipe_id;
      if (!recipeMap[rid]) {
        recipeMap[rid] = { matched: 0, total: 0, required: 0, requiredMatched: 0 };
      }
      recipeMap[rid].total += 1;
      if (!row.is_optional) recipeMap[rid].required += 1;

      const matches = normalizedIngredients.some((userIng) => {
        const recipeIng = row.ingredient_name.toLowerCase();
        return recipeIng.includes(userIng) || userIng.includes(recipeIng);
      });

      if (matches) {
        recipeMap[rid].matched += 1;
        if (!row.is_optional) recipeMap[rid].requiredMatched += 1;
      }
    }

    // Score recipes: % of required ingredients matched, min 1 match needed
    const scoredIds = Object.entries(recipeMap)
      .filter(([, v]) => v.matched >= 1)
      .map(([id, v]) => ({
        id,
        score: v.required > 0 ? (v.requiredMatched / v.required) * 100 : 0,
        matchedCount: v.matched,
        totalCount: v.total,
      }))
      .sort((a, b) => b.score - a.score || b.matchedCount - a.matchedCount)
      .slice(0, 9);

    if (scoredIds.length === 0) {
      return new Response(
        JSON.stringify({ recipes: [], message: "No matching recipes found" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const ids = scoredIds.map((r) => r.id);

    // Fetch full recipe data
    const { data: recipes, error: recipeError } = await supabase
      .from("recipes")
      .select("*")
      .in("id", ids);

    if (recipeError) throw recipeError;

    // Fetch steps for these recipes
    const { data: steps, error: stepsError } = await supabase
      .from("recipe_steps")
      .select("*")
      .in("recipe_id", ids)
      .order("step_number", { ascending: true });

    if (stepsError) throw stepsError;

    // Fetch ingredients for these recipes
    const { data: recipeIngredients, error: riError } = await supabase
      .from("recipe_ingredients")
      .select("*")
      .in("recipe_id", ids);

    if (riError) throw riError;

    // Combine data and attach scores
    const enriched = recipes?.map((r) => {
      const scoreData = scoredIds.find((s) => s.id === r.id)!;
      return {
        ...r,
        score: Math.round(scoreData.score),
        matchedCount: scoreData.matchedCount,
        totalIngredients: scoreData.totalCount,
        steps: steps?.filter((s) => s.recipe_id === r.id) ?? [],
        ingredients: recipeIngredients?.filter((i) => i.recipe_id === r.id) ?? [],
      };
    }).sort((a, b) => b.score - a.score || b.matchedCount - a.matchedCount);

    return new Response(
      JSON.stringify({ recipes: enriched }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
