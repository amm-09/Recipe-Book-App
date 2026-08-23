# 🍳 Recipe Book App

A pastel-themed full-stack Recipe Book web app built with Next.js and Express.js featuring smooth animations, authentication, AI-powered recipe suggestions, and full CRUD functionality.

## ✨ Features

- Beautiful pastel UI with Framer Motion animations
- User authentication with JWT
- Forgot password / reset password via email
- Create, edit, delete, and view recipes
- Search recipes by name or ingredients
- AI-powered "What Can I Cook?" recipe suggestions based on ingredients you have (Google Gemini)
- Save AI-generated recipes directly to your recipe book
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
- Nodemailer (password reset emails)
- Google Gemini API (AI recipe suggestions)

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
GEMINI_API_KEY=your_key
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASS=your_gmail_app_password
CLIENT_URL=http://localhost:3000
```

> `EMAIL_PASS` must be a Gmail **App Password** (Google Account → Security → 2-Step Verification → App Passwords), not your regular Gmail password.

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