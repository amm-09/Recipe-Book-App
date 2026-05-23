'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuth } from '../../layout';
import RecipeForm from '../../../components/RecipeForm';
import AnimatedContainer from '../../../components/AnimatedContainer';

export default function EditRecipe({ params }) {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchRecipe();
  }, [user, params.id]);

  const fetchRecipe = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/recipes/${params.id}`);
      const recipeData = response.data;
      
      if (user && recipeData.user._id !== user._id) {
        router.push('/');
        return;
      }
      
      setRecipe(recipeData);
    } catch (error) {
      console.error('Error fetching recipe:', error);
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/recipes/${params.id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setSuccess(true);
      setTimeout(() => {
        router.push(`/recipe/${params.id}`);
      }, 2000);
    } catch (error) {
      console.error('Error updating recipe:', error);
      alert('Failed to update recipe. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!user || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-soft-pink"></div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, repeat: 2 }}
            className="text-6xl mb-4"
          >
            ✨
          </motion.div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Recipe Updated!</h2>
          <p className="text-gray-600">Redirecting you to the recipe page...</p>
        </motion.div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Recipe not found</h2>
          <button onClick={() => router.push('/')} className="text-soft-pink hover:text-soft-purple">
            Go back to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedContainer className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-soft-pink to-soft-purple bg-clip-text text-transparent mb-2">
            Edit Recipe
          </h1>
          <p className="text-gray-600">Update your delicious creation</p>
        </AnimatedContainer>

        <AnimatedContainer delay={0.2} className="card max-w-2xl mx-auto">
          <RecipeForm 
            initialData={recipe} 
            onSubmit={handleSubmit} 
            isLoading={saving} 
          />
        </AnimatedContainer>
      </div>
    </div>
  );
}