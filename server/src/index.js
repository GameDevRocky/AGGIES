import express from "express";
import cors from "cors";
import { verifyToken } from "./config/firebaseAdmin.js";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/verifyToken", async (req, res) => {
  const { token } = req.body;
  const decoded = await verifyToken(token);
  if (!decoded) return res.status(401).send("Unauthorized");
  res.send({ message: "Token valid", uid: decoded.uid });
});

app.listen(5000, () => console.log("Server running on port 5000"));
