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

// Define allowed origins for CORS
// When running locally, the client is on 5173.
// When deployed, your frontend will have a different domain (e.g., https://my-frontend-domain.com).
// For testing local client against Cloud Run, we must include the local client's origin.
const allowedOrigins = [
    'http://localhost:5173', // ⬅️ THIS IS THE CRITICAL CHANGE FOR YOUR ISSUE
    'https://besmartvercel-6yg3k1zq5-gamedevrockys-projects.vercel.app', // Add your Vercel domain
    // Add your production frontend URL here when you deploy your client:
    // 'https://your-deployed-frontend-url.com' 
];

// Create a new Express application instance
const app = express();

// ➡️ CONFIGURE CORS TO USE THE ALLOWED ORIGINS LIST
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true); 
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
}));

// Enable JSON parsing for incoming request bodies
app.use(express.json());

// These headers are typically for securing embedded content and shouldn't impact basic API calls,
// but they can remain if required for other features.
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
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    if (process.env.NODE_ENV !== 'production' && PORT === 5000) {
        console.log("Listening locally on 5000");
    }
});