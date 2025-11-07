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

// Start the Express server
// Cloud Run automatically sets the PORT environment variable.
// Your application MUST listen on this port. The default is 8080.
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    // Optional: Log a message specific to the environment
    if (process.env.NODE_ENV !== 'production' && PORT === 5000) {
        console.log("Listening locally on 5000");
    }
});