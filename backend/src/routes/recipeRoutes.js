const express = require('express');
const Recipe = require('../models/Recipe');
const { protect } = require('../middleware/authMiddleware');
const { getUnsplashImage } = require('../utils/unsplash');
const { generateRecipesFromIngredients } = require('../utils/geminiAI');
const router = express.Router();

// Get all recipes
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    
    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { ingredients: { $in: [new RegExp(search, 'i')] } }
        ]
      };
    }

    const recipes = await Recipe.find(query)
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Suggest recipes based on ingredients the user has on hand
router.post('/suggest', async (req, res) => {
  try {
    const { ingredients } = req.body;

    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ message: 'Please provide a list of ingredients' });
    }

    // 1. Look for existing recipes with good ingredient overlap
    const searchRegexes = ingredients.map((ing) => new RegExp(ing, 'i'));
    const candidates = await Recipe.find({
      ingredients: { $in: searchRegexes },
    }).populate('user', 'name');

    const scored = candidates
      .map((recipe) => {
        const matchCount = recipe.ingredients.filter((recipeIng) =>
          ingredients.some((userIng) =>
            recipeIng.toLowerCase().includes(userIng.toLowerCase())
          )
        ).length;
        return { recipe, matchCount };
      })
      .sort((a, b) => b.matchCount - a.matchCount);

    const existingMatches = scored.slice(0, 3).map((s) => s.recipe);

    // 2. Only call the AI if existing recipes don't cover it well
    const needsAI = scored.length < 2 || scored[0]?.matchCount < 2;
    const aiSuggestions = needsAI
      ? await generateRecipesFromIngredients(ingredients)
      : [];

    res.json({ existingMatches, aiSuggestions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single recipe
router.get('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id).populate('user', 'name');
    if (recipe) {
      res.json(recipe);
    } else {
      res.status(404).json({ message: 'Recipe not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create recipe (always fetch Unsplash image)
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, ingredients, instructions, cookingTime, servings } = req.body;

    // Always get image from Unsplash based on title
    const recipeImage = await getUnsplashImage(title);

    const recipe = new Recipe({
      title,
      description,
      ingredients,
      instructions,
      cookingTime,
      servings,
      image: recipeImage,
      user: req.user._id,
    });

    const createdRecipe = await recipe.save();
    res.status(201).json(createdRecipe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update recipe
router.put('/:id', protect, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (recipe) {
      if (recipe.user.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized' });
      }

      const { title, description, ingredients, instructions, cookingTime, servings, image } = req.body;

      recipe.title = title || recipe.title;
      recipe.description = description || recipe.description;
      recipe.ingredients = ingredients || recipe.ingredients;
      recipe.instructions = instructions || recipe.instructions;
      recipe.cookingTime = cookingTime || recipe.cookingTime;
      recipe.servings = servings || recipe.servings;
      recipe.image = image || recipe.image;

      const updatedRecipe = await recipe.save();
      res.json(updatedRecipe);
    } else {
      res.status(404).json({ message: 'Recipe not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete recipe
router.delete('/:id', protect, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (recipe) {
      if (recipe.user.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized' });
      }

      await Recipe.findByIdAndDelete(req.params.id);
      res.json({ message: 'Recipe removed' });
    } else {
      res.status(404).json({ message: 'Recipe not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
