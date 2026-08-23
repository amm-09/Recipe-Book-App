const axios = require('axios');

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

/**
 * Given a list of ingredients the user has on hand, ask Gemini to generate
 * a small number of recipe ideas using mostly those ingredients.
 * Returns an array of recipe-shaped objects matching the Recipe model
 * (title, description, ingredients, instructions, cookingTime, servings).
 */
const generateRecipesFromIngredients = async (ingredients) => {
  try {
    const ingredientList = ingredients.join(', ');

    const prompt = `You are a recipe generator for a recipe book app.
A user has these ingredients available: ${ingredientList}.

Suggest 3 recipes they could make. Prefer recipes that mostly use the
ingredients listed, but you may include 1-2 common pantry staples
(salt, oil, water, spices) if needed. It's fine if the recipes don't use
every ingredient listed.

Respond with ONLY a JSON array (no markdown, no code fences) of exactly
3 objects, each with this exact shape:
{
  "title": string,
  "description": string (1-2 sentences),
  "ingredients": string[] (each entry like "2 cups rice"),
  "instructions": string[] (each entry one step),
  "cookingTime": number (minutes),
  "servings": number
}`;

    const response = await axios.post(
      `${GEMINI_URL}?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.8,
        },
      }
    );

    const rawText = response.data.candidates[0].content.parts[0].text;
    const recipes = JSON.parse(rawText);

    // Basic shape validation so a malformed AI response can't break the app
    return recipes.filter(
      (r) =>
        r.title &&
        Array.isArray(r.ingredients) &&
        Array.isArray(r.instructions)
    );
  } catch (error) {
    console.error('Gemini API error:', error.response?.data || error.message);
    return [];
  }
};

module.exports = { generateRecipesFromIngredients };