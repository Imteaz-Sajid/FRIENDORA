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

## ✅ Completed Modules (MVP)
Current Build v1.0 — Implemented by SuraiyaShanaz on [12/27/2025]
### Implemented Functional Requirements by suraiya

1. **FR-1: Profile View**
   - View own profile with username, bio, and follower/following counts
   - View other users' profiles
   - Toggle between own and other users' profile views

2. **FR-2: Edit Profile**
   - Update username and bio
   - Real-time validation and feedback
   - Persistent changes across sessions

3. **FR-3: Create Post**
   - Create text-based posts
   - Display posts in chronological order
   - Associate posts with user profiles

4. **FR-4: Follow/Unfollow System**
   - Follow other users from their profiles
   - Unfollow feature with state management
   - Follow button visibility (hidden on own profile)

5. **FR-5: Network Visualization**
   - View followers and following lists
   - Modal-based user list display
   - Navigate to user profiles from lists

6. **FR-6: Content Engagement (Likes)**
   - Like/unlike posts
   - Real-time like count updates
   - Optimistic UI with error recovery

### Feed & Navigation System
- **Homepage Feed**: Display posts from followed users
- **Navigation Bar**: Quick access to Home, Profile, and Create Post
- **User Experience**: Empty state guidance, click-to-navigate, responsive design

---

**Latest Build: December 27, 2025 at 14:30 UTC — Implemented by Suraiya**

---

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
```
# Environment variables for Friendora server

MONGODB_URI=mongodb+srv://Friendora:friendora@friendora.pxblfuv.mongodb.net/friendora
JWT_SECRET=a7f3d9e2b1c4f8a6e5d3c1b9f7a4e2d8c6b3f1a9d7e5c2b8f6a4d1e9c7b5f3a
PORT=5000
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=dncjfyu19
CLOUDINARY_API_KEY=381947442352234
CLOUDINARY_API_SECRET=Y3SFiANrH87fJ_oxVrJMlWhftlw

```

## License

ISC
