# 🍳 Recipe Book App

A pastel-themed full-stack Recipe Book web app built with Next.js and Express.js featuring smooth animations, authentication, and full CRUD functionality.

## ✨ Features

- Beautiful pastel UI with Framer Motion animations
- User authentication with JWT
- Create, edit, delete, and view recipes
- Search recipes by name or ingredients
- Responsive design for all devices
- Auto-fetch recipe images using Unsplash API

## 🛠️ Tech Stack

### Frontend
- Next.js 14
- React 18
- Tailwind CSS
- Framer Motion
- Axios

### Backend
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs

## 🚀 Setup

### Backend
```bash
cd backend
npm install
npm run dev
```

Create `.env`:
```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret
UNSPLASH_ACCESS_KEY=your_key
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```


Made with ❤️ and lots of recipes 🍽️