import express from "express";
import { verifyAndCreateUser } from "../controllers/authController.js";

const router = express.Router();

router.post("/verifyToken", verifyAndCreateUser);

export default router;
