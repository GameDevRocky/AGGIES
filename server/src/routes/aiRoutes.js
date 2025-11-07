import express from "express";
import {sendMessage } from "../controllers/aiController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
const router = express.Router();

router.post("/chat", sendMessage);

export default router;
