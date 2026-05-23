'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import axios from 'axios';
import { useAuth } from '../../layout';
import AnimatedContainer from '../../../components/AnimatedContainer';

export default function RecipeDetail({ params }) {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    fetchRecipe();
  }, [params.id]);

  const fetchRecipe = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/recipes/${params.id}`);
      setRecipe(response.data);
    } catch (error) {
      console.error('Error fetching recipe:', error);
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this recipe?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/recipes/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      router.push('/');
    } catch (error) {
      console.error('Error deleting recipe:', error);
      alert('Failed to delete recipe');
    }
  };

  const toggleIngredient = (index) => {
    setCheckedIngredients(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-soft-pink"></div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Recipe not found</h2>
          <Link href="/" className="text-soft-pink hover:text-soft-purple">
            Go back to home
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user && recipe.user._id === user._id;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative h-64 md:h-96 rounded-2xl overflow-hidden mb-8"
        >
          <Image
            src={recipe.image || 'https://images.unsplash.com/photo-1546548970-71785318a17b?w=800'}
            alt={recipe.title}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="absolute bottom-6 left-6 text-white">
            <motion.h1
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-4xl md:text-5xl font-bold mb-2"
            >
              {recipe.title}
            </motion.h1>
            <motion.p
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-lg opacity-90"
            >
              By {recipe.user.name}
            </motion.p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <AnimatedContainer delay={0.2} className="card">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Description</h2>
              <p className="text-gray-600 leading-relaxed">{recipe.description}</p>
            </AnimatedContainer>

            <AnimatedContainer delay={0.3} className="card">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Ingredients</h2>
              <div className="space-y-3">
                {recipe.ingredients.map((ingredient, index) => (
                  <motion.div
                    key={index}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 * index, duration: 0.3 }}
                    className="flex items-center space-x-3"
                  >
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => toggleIngredient(index)}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                        checkedIngredients[index]
                          ? 'bg-soft-green border-soft-green'
                          : 'border-gray-300 hover:border-soft-green'
                      }`}
                    >
                      {checkedIngredients[index] && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </motion.button>
                    <span className={`${checkedIngredients[index] ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                      {ingredient}
                    </span>
                  </motion.div>
                ))}
              </div>
            </AnimatedContainer>

            <AnimatedContainer delay={0.4} className="card">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Instructions</h2>
              <div className="space-y-4">
                {recipe.instructions.map((instruction, index) => (
                  <motion.div
                    key={index}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 * index, duration: 0.4 }}
                    className="flex space-x-4"
                  >
                    <div className="flex-shrink-0 w-8 h-8 bg-soft-pink rounded-full flex items-center justify-center text-sm font-semibold text-gray-800">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 leading-relaxed pt-1">{instruction}</p>
                  </motion.div>
                ))}
              </div>
            </AnimatedContainer>
          </div>

          <div className="space-y-6">
            <AnimatedContainer delay={0.5} className="card">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Recipe Info</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Cooking Time</span>
                  <span className="font-medium">{recipe.cookingTime} min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Servings</span>
                  <span className="font-medium">{recipe.servings}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Created</span>
                  <span className="font-medium">
                    {new Date(recipe.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </AnimatedContainer>

            {isOwner && (
              <AnimatedContainer delay={0.6} className="card">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Actions</h3>
                <div className="space-y-3">
                  <Link href={`/edit/${recipe._id}`}>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full btn-secondary"
                    >
                      Edit Recipe
                    </motion.button>
                  </Link>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleDelete}
                    className="w-full bg-red-100 hover:bg-red-200 text-red-700 font-medium py-2 px-6 rounded-full transition-all duration-300"
                  >
                    Delete Recipe
                  </motion.button>
                </div>
              </AnimatedContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}