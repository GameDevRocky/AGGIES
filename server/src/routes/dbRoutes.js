import express from "express";
import { authenticateUser } from "../middleware/authMiddleware.js";
import { 
  clear, 
  getProducerInfo, 
  getProducers, 
  getProdProducts, 
  getUserRoute, 
  loadUserChats, 
  setUserAnswers,
  getSmartRecommendations
} from "../controllers/dbController.js";

const router = express.Router();

router.post("/getchats", authenticateUser, loadUserChats);
router.post("/clear", authenticateUser, clear);
router.post("/getuserdata", authenticateUser, getUserRoute);
router.post("/getproducerinfo", authenticateUser, getProducerInfo);
router.post("/getproducers", authenticateUser, getProducers);
router.post("/setuseranswers", authenticateUser, setUserAnswers);
router.post("/get-prod-products", authenticateUser, getProdProducts);

// --- 2. ADD YOUR NEW ROUTE FOR THE SMART MODEL ---
router.post("/get-recommendations", authenticateUser, getSmartRecommendations); 

export default router;