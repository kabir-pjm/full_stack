# VITSPECT - MERN Stack

This is the MERN stack implementation of the VITSPECT Hostel Inspection System.

## Prerequisites
- Node.js installed
- MongoDB installed and running locally on port 27017 (or update `.env` with your URI)

## Project Structure
- `backend/`: Node.js + Express + MongoDB API
- `frontend/`: React + Vite UI

## Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install
# Create a .env file if not exists (see .env.example or below)
# PORT=5000
# MONGO_URI=mongodb://localhost:27017/vitspect
# JWT_SECRET=your_jwt_secret_key_here

# Run Server
npm run dev
```
The server will start on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend will start on `http://localhost:5173`.

## Features
- **Authentication**: Login/Signup for Students, Admins, Inspectors, and Service Providers.
- **Student Dashboard**: Report issues (Electric, Furniture, etc.) and view status.
- **Admin Dashboard**: Analytics/Charts showing total issues, resolution rate, and type distribution.
- **Inspector Dashboard**: Submit inspection reports with ratings.

## Tech Stack
- **MongoDB**: Database
- **Express.js**: Backend Framework
- **React.js**: Frontend Library (Vite)
- **Node.js**: Runtime Environment
- **Chart.js**: Data Visualization
