import express from "express";
import {sendMessage } from "../controllers/aiController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
const router = express.Router();

router.post("/chat", authenticateUser, sendMessage);

export default router;
