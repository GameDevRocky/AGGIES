import express from "express";
import { sendMessage, getSmartRecommendations} from "../controllers/aiController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
const router = express.Router();

router.post("/chat", authenticateUser, sendMessage);
router.post("/recommendations", authenticateUser, getSmartRecommendations);

export default router;
