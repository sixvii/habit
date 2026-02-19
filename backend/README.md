# Habit Backend

This is the backend for the Habit app, built with Node.js, Express.js, and MongoDB.

## Setup

1. Install dependencies:
   ```sh
   npm install
   ```
2. Create a `.env` file with your MongoDB connection string:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   PORT=5000
   ```
3. Start the server:
   ```sh
   npm run dev
   ```

## Project Structure

- `src/` - Express app source code
- `src/routes/` - API route handlers
- `src/models/` - Mongoose models
- `src/controllers/` - Controller logic

## API Endpoints

- `GET /api/health` - Health check endpoint

## Notes
- This backend is designed to integrate with the frontend in the `../frontend` folder.
