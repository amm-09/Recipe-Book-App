'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import SearchBar from '../components/SearchBar';
import RecipeCard from '../components/RecipeCard';
import AnimatedContainer from '../components/AnimatedContainer';

export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async (search = '') => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/recipes${search ? `?search=${search}` : ''}`);
      setRecipes(response.data);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    fetchRecipes(query);
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedContainer className="text-center mb-12">
          <motion.h1
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, type: "spring" }}
            className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-soft-pink via-soft-purple to-soft-blue bg-clip-text text-transparent mb-4"
          >
            Recipe Book
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-xl text-gray-600 max-w-2xl mx-auto"
          >
            Discover, create, and share amazing recipes with our beautiful recipe collection
          </motion.p>
        </AnimatedContainer>

        <SearchBar onSearch={handleSearch} />

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 border-4 border-soft-pink border-t-transparent rounded-full"
            />
          </div>
        ) : (
          <AnimatedContainer delay={0.2}>
            {recipes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center py-20"
              >
                <div className="text-6xl mb-4">🍽️</div>
                <h3 className="text-2xl font-semibold text-gray-700 mb-2">
                  {searchQuery ? 'No recipes found' : 'No recipes yet'}
                </h3>
                <p className="text-gray-500">
                  {searchQuery 
                    ? `Try searching for something else` 
                    : 'Be the first to add a delicious recipe!'
                  }
                </p>
              </motion.div>
            ) : (
              <>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-6"
                >
                  <h2 className="text-2xl font-semibold text-gray-800">
                    {searchQuery ? `Search results for "${searchQuery}"` : 'All Recipes'} 
                    <span className="text-soft-pink ml-2">({recipes.length})</span>
                  </h2>
                </motion.div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {recipes.map((recipe, index) => (
                    <RecipeCard key={recipe._id} recipe={recipe} index={index} />
                  ))}
                </div>
              </>
            )}
          </AnimatedContainer>
        )}
      </div>
    </div>
  );
}