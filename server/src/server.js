// Import dotenv to load environment variables from a .env file
import dotenv from "dotenv";
dotenv.config(); // Initialize dotenv configuration

// Import necessary modules for building the Express server
import express from "express";
import cors from "cors";

// Import route handlers for authentication, AI, and database operations
import authRoutes from "./routes/authRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import dbRoutes from "./routes/dbRoutes.js";

// Create a new Express application instance
const app = express();

// Enable Cross-Origin Resource Sharing (CORS) to allow requests from other domains
app.use(cors());

// Enable JSON parsing for incoming request bodies
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  next();
});

// Register route handlers with their corresponding API paths
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/db", dbRoutes);

// Start the Express server on port 5000 and log a confirmation message
app.listen(5000, () => console.log("Server running on port 5000"));
