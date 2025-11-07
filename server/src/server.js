// server/src/server.js

import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import dbRoutes from "./routes/dbRoutes.js";

// ⚡ Allowed origins: your Vercel frontend domain(s)
const allowedOrigins = [
    'http://localhost:5173', // local dev
    'https://besmartvercel-6yg3k1zq5-gamedevrockys-projects.vercel.app', // deployed frontend
];

// Create Express app
const app = express();

// CORS configuration
app.use(cors({
    origin: function(origin, callback) {
        if (!origin) return callback(null, true); // allow curl, mobile apps
        if (allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS blocked for origin: ${origin}`), false);
        }
    },
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
}));

// JSON body parsing
app.use(express.json());

// 🔹 Optional headers removed to avoid blocking OAuth/popups
// app.use((req, res, next) => {
//     res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
//     res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
//     next();
// });

// Register routes
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/db", dbRoutes);

// Use the Cloud Run port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    if (process.env.NODE_ENV !== 'production' && PORT === 5000) {
        console.log("Listening locally on 5000");
    }
});
