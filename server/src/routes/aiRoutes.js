import express from "express";
import {sendImage, sendMessage } from "../controllers/aiController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
const router = express.Router();

router.post("/chat", authenticateUser, sendMessage);
router.post("/image-upload", authenticateUser, sendImage);

export default router;
