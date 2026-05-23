const axios = require('axios');

const getUnsplashImage = async (query) => {
  try {
    // Step 1: Decide primary search query
    let searchQuery = `${query} food recipe`;

    const drinkKeywords = ["lassi", "smoothie", "juice", "shake", "coffee", "tea"];
    if (drinkKeywords.some(word => query.toLowerCase().includes(word))) {
      searchQuery = `${query} drink beverage`;
    }

    // Step 2: First Unsplash search
    let imageUrl = await searchUnsplash(searchQuery);
    if (imageUrl) return imageUrl;

    // Step 3: Fallback search with broader keywords
    let fallbackQuery = `${query} dish`;
    imageUrl = await searchUnsplash(fallbackQuery);
    if (imageUrl) return imageUrl;

    // Step 4: Ultimate fallback placeholder
    return 'https://images.unsplash.com/photo-1546548970-71785318a17b?w=800';

  } catch (error) {
    console.error('Unsplash API error:', error.message);
    return 'https://images.unsplash.com/photo-1546548970-71785318a17b?w=800';
  }
};

// Helper function for calling Unsplash API
const searchUnsplash = async (searchTerm) => {
  try {
    const response = await axios.get(`https://api.unsplash.com/search/photos`, {
      params: {
        query: searchTerm,
        per_page: 1,
        orientation: 'portrait',
        content_filter: 'high'
      },
      headers: {
        Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`
      }
    });

    if (response.data.results.length > 0) {
      return response.data.results[0].urls.small;
    }
    return null;

  } catch (error) {
    console.error('Unsplash search error:', error.message);
    return null;
  }
};

module.exports = { getUnsplashImage };
