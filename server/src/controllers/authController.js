// Import Firebase Admin utilities including the custom verifyToken function
import admin, { verifyToken } from "../config/firebaseAdmin.js";
// Import database controller functions to get and create user records
import { getUserById, createUser } from "./dbController.js";

// Function to verify a user's token and create their account if it doesn't exist
export const verifyAndCreateUser = async (req, res) => {
    // Extract token and optional name data from the request body
    const { token, fname, lname } = req.body;
    
    // Verify the provided Firebase token
    const decoded = await verifyToken(token);

    // If verification fails, return an unauthorized response
    if (!decoded) return res.status(401).send("Unauthorized");

    // Extract user information from the decoded token
    const uid = decoded.uid;
    const email = decoded.email;
    const fullName = decoded.name || "";
    const nameParts = fullName.split(" ");
    
    // Determine the user's first and last name from request data or token info
    const firstName = fname || nameParts[0] || "";
    const lastName = lname || nameParts.slice(1).join(" ") || "";
    
    try {
        // Check if the user already exists in the database
        const user = await getUserById(uid);

        // If the user doesn't exist, create a new one with trimmed data
        if (!user) {
            const userData = {
                uid,
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email
            };
            await createUser(userData);
        }

        // Respond with success if the token is valid
        res.json({ message: "Token valid", uid });
    } catch (err) {
        // Log any errors and respond with an internal server error
        console.error("Error creating user document:", err);
        res.status(500).json({ error: "Internal server error" });
    }
};
