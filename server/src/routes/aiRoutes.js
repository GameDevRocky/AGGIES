import express from "express";
import { getMessage } from "../controllers/aiController.js";


const router = express.Router();

router.post("/getMessage", getMessage);

export default router;
