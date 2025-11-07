import express from "express";
import { authenticateUser } from "../middleware/authMiddleware.js";
import { clear, getUserRoute, loadUserChats } from "../controllers/dbController.js";
const router = express.Router();

router.post("/getchats", loadUserChats);
router.post("/clear", clear);
router.post("/getuserdata", getUserRoute);

export default router;
