import express from "express";
import { authenticateUser } from "../middleware/authMiddleware.js";
import { clear, loadUserChats } from "../controllers/dbController.js";
const router = express.Router();

router.post("/getchats", authenticateUser, loadUserChats);
router.post("/clear", authenticateUser, clear);

export default router;
