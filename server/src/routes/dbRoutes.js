import express from "express";
import { authenticateUser } from "../middleware/authMiddleware.js";
import { clear, getUserRoute, loadUserChats } from "../controllers/dbController.js";
const router = express.Router();

router.post("/getchats", authenticateUser, loadUserChats);
router.post("/clear", authenticateUser, clear);
router.post("/getuserdata", authenticateUser, getUserRoute);

export default router;
