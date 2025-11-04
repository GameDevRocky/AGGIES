import admin, { verifyToken } from "../config/firebaseAdmin.js";
import { getUserById, createUser } from "./dbController.js";

export const verifyAndCreateUser = async (req, res) => {
    const { token, fname, lname } = req.body;
    
    const decoded = await verifyToken(token);

    if (!decoded) return res.status(401).send("Unauthorized");

    const uid = decoded.uid;
    const email = decoded.email
    const fullName = decoded.name || "";
    const nameParts = fullName.split(" ");
    
    const firstName =  fname ||  nameParts[0] || "";
    const lastName = lname || nameParts.slice(1).join(" ") || "";
    
    try {
        const user = await getUserById(uid);

        if (!user) {
            const userData = {
                uid,
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email
            };
            await createUser(userData);
        }

        res.json({ message: "Token valid", uid });
    } catch (err) {
        console.error("Error creating user document:", err);
        res.status(500).json({ error: "Internal server error" });
    }
    };
