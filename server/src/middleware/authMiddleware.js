import { verifyToken } from "../config/firebaseAdmin.js";

export const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = await verifyToken(token);

    if (!decoded) {
      return res.status(401).json({ error: "Invalid token" });
    }

    // Attach user info to request so other routes can use it
    req.user = decoded;

    next(); // ✅ continue to next route/controller
  } catch (err) {
    console.error("Token verification error:", err);
    res.status(401).json({ error: "Unauthorized" });
  }
};
