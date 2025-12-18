# Friendora MERN Project

A modern social networking application built with MongoDB, Express, React, and Node.js.

## Project Structure

```
Friendora/
├── server/              # Backend (Express + Node.js)
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Custom middleware
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── server.js        # Main server file
│   ├── .env             # Environment variables
│   └── package.json     # Dependencies
│
└── client/              # Frontend (React)
    ├── public/          # Static files
    ├── src/
    │   ├── pages/       # Page components
    │   ├── components/  # Reusable components
    │   ├── styles/      # CSS styles
    │   ├── App.js       # Main app component
    │   ├── index.js     # Entry point
    │   └── AuthContext.js  # Authentication context
    └── package.json     # Dependencies
```

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account

## Installation

### 1. Backend Setup

```bash
cd server
npm install
```

Update `.env` file with your MongoDB connection string (already configured).

### 2. Frontend Setup

```bash
cd client
npm install
```

## Running the Application

### Start Backend Server

```bash
cd server
npm run dev
```

The server will run on `http://localhost:5000`

### Start Frontend (in a new terminal)

```bash
cd client
npm start
```

The frontend will run on `http://localhost:3000`

## Features

- User Registration and Login
- JWT-based Authentication
- Protected Routes
- User Dashboard
- Password Hashing with bcryptjs
- MongoDB Integration
- Responsive Design

## API Endpoints

### Authentication Routes

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

## Default Test Credentials

After registration, you can login with your credentials.

## Technology Stack

### Backend
- Express.js
- MongoDB
- Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- CORS

### Frontend
- React
- React Router
- Axios
- CSS3

## Environment Variables (.env)

```
MONGODB_URI=mongodb+srv://Friendora:3YoWyGBDk1iPTcSn@cluster0.pnfabzb.mongodb.net/friendora
JWT_SECRET=your_jwt_secret_key_change_this
PORT=5000
NODE_ENV=development
```

## License

ISC
