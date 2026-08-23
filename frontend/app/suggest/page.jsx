'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '../layout';
import AnimatedContainer from '../../components/AnimatedContainer';

export default function SuggestRecipes() {
  const [ingredientInput, setIngredientInput] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [savingIndex, setSavingIndex] = useState(null);
  const [savedIndices, setSavedIndices] = useState([]);
  const { user } = useAuth();
  const router = useRouter();

  const addIngredient = () => {
    const trimmed = ingredientInput.trim();
    if (trimmed && !ingredients.includes(trimmed)) {
      setIngredients([...ingredients, trimmed]);
    }
    setIngredientInput('');
  };

  const removeIngredient = (ing) => {
    setIngredients(ingredients.filter((i) => i !== ing));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addIngredient();
    }
  };

  const handleSaveRecipe = async (recipe, index) => {
    if (!user) {
      router.push('/login');
      return;
    }
    setSavingIndex(index);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/recipes`,
        {
          title: recipe.title,
          description: recipe.description,
          ingredients: recipe.ingredients,
          instructions: recipe.instructions,
          cookingTime: recipe.cookingTime,
          servings: recipe.servings,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSavedIndices([...savedIndices, index]);
    } catch (err) {
      console.error('Error saving recipe:', err);
      alert('Failed to save recipe. Please try again.');
    } finally {
      setSavingIndex(null);
    }
  };

  const handleSubmit = async () => {
    if (ingredients.length === 0) return;
    setLoading(true);
    setError('');
    setResults(null);
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/recipes/suggest`,
        { ingredients }
      );
      setResults(res.data);
    } catch (err) {
      console.error('Error fetching suggestions:', err);
      setError('Something went wrong finding recipes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedContainer className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-soft-pink to-soft-purple bg-clip-text text-transparent mb-2">
            What Can I Cook? 🥕
          </h1>
          <p className="text-gray-600">
            Add the ingredients you have, and we'll find or generate recipes for you
          </p>
        </AnimatedContainer>

        <AnimatedContainer delay={0.1} className="card mb-8">
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={ingredientInput}
              onChange={(e) => setIngredientInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. chicken, rice, spinach"
              className="flex-1 px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-soft-pink"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={addIngredient}
              className="btn-secondary"
            >
              Add
            </motion.button>
          </div>

          <div className="flex flex-wrap gap-2 mb-4 min-h-[2rem]">
            <AnimatePresence>
              {ingredients.map((ing) => (
                <motion.span
                  key={ing}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="bg-soft-pink/20 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                >
                  {ing}
                  <button
                    onClick={() => removeIngredient(ing)}
                    className="text-gray-500 hover:text-gray-800"
                  >
                    ×
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            disabled={ingredients.length === 0 || loading}
            className="btn-primary w-full disabled:opacity-50"
          >
            {loading ? 'Finding recipes...' : 'Find Recipes'}
          </motion.button>

          {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
        </AnimatedContainer>

        {results && (
          <div className="space-y-10">
            {results.existingMatches?.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  From the Recipe Book
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {results.existingMatches.map((recipe) => (
                    <Link key={recipe._id} href={`/recipe/${recipe._id}`}>
                      <div className="card cursor-pointer hover:shadow-lg transition-shadow">
                        <div className="relative h-32 mb-3 rounded-xl overflow-hidden">
                          <Image
                            src={recipe.image || 'https://images.unsplash.com/photo-1546548970-71785318a17b?w=800'}
                            alt={recipe.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <h3 className="font-semibold text-gray-800">{recipe.title}</h3>
                        <p className="text-sm text-gray-500 line-clamp-2">{recipe.description}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {results.aiSuggestions?.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  ✨ AI-Generated Ideas
                </h2>
                <div className="space-y-4">
                  {results.aiSuggestions.map((recipe, i) => (
                    <AnimatedContainer key={i} delay={i * 0.1} className="card">
                      <h3 className="text-xl font-semibold text-gray-800 mb-1">
                        {recipe.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3">{recipe.description}</p>
                      <div className="flex gap-4 text-sm text-gray-500 mb-3">
                        <span>⏱ {recipe.cookingTime} min</span>
                        <span>🍽 {recipe.servings} servings</span>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4 mb-4">
                        <div>
                          <h4 className="font-medium text-gray-700 mb-1">Ingredients</h4>
                          <ul className="text-sm text-gray-600 list-disc list-inside space-y-0.5">
                            {recipe.ingredients.map((ing, idx) => (
                              <li key={idx}>{ing}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-700 mb-1">Instructions</h4>
                          <ol className="text-sm text-gray-600 list-decimal list-inside space-y-0.5">
                            {recipe.instructions.map((step, idx) => (
                              <li key={idx}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      </div>

                      {savedIndices.includes(i) ? (
                        <p className="text-sm text-green-600 font-medium">✅ Saved to your recipes!</p>
                      ) : (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSaveRecipe(recipe, i)}
                          disabled={savingIndex === i}
                          className="btn-secondary disabled:opacity-50"
                        >
                          {savingIndex === i ? 'Saving...' : '💾 Save to My Recipes'}
                        </motion.button>
                      )}
                    
                    </AnimatedContainer>
                  ))}
                </div>
              </div>
            )}

            {results.existingMatches?.length === 0 && results.aiSuggestions?.length === 0 && (
              <p className="text-center text-gray-500">
                No matches found — try adding a few more ingredients.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}