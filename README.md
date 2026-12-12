# Student Management System (MERN)

student-management-mern-complete/
  backend/    Express + Mongoose API  (port 5000)
  frontend/   React + Vite app        (port 5173)

## 1. Start MongoDB
Mac (Homebrew):
  brew tap mongodb/brew
  brew install mongodb-community
  brew services start mongodb-community
Or use MongoDB Atlas: put its connection string in backend/.env as MONGO_URI.

## 2. Backend (terminal 1)
  cd backend
  npm install
  npm run dev
Expect: "MongoDB connected" and "API running at http://localhost:5000"

## 3. Frontend (terminal 2)
  cd frontend
  npm install
  npm run dev
Open http://localhost:5173

## API
GET    /api/health
GET    /api/students
GET    /api/students/:id
POST   /api/students        { name, email, course }
PUT    /api/students/:id    { name, email, course }
DELETE /api/students/:id
