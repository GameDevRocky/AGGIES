// Import the verifyToken function from Firebase Admin configuration
import { verifyToken } from "../config/firebaseAdmin.js";

// Middleware to authenticate users by verifying their Firebase token
export const authenticateUser = async (req, res, next) => {
  try {
    // Retrieve the Authorization header from the incoming request
    const authHeader = req.headers.authorization;

    // Check if the header exists and starts with "Bearer "
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" }); // Reject if missing
    }

    // Extract the token portion after "Bearer "
    const token = authHeader.split(" ")[1];
    // Verify the token using Firebase Admin SDK
    const decoded = await verifyToken(token);

    // If verification fails, return an unauthorized error
    if (!decoded) {
      return res.status(401).json({ error: "Invalid token" });
    }

    // Attach decoded user information to the request object for later use
    req.user = decoded;

    // Pass control to the next middleware or route handler
    next();
  } catch (err) {
    // Log token verification errors and return an unauthorized response
    console.error("Token verification error:", err);
    res.status(401).json({ error: "Unauthorized" });
  }
};
