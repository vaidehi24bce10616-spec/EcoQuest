import express from "express";
import User from "../models/User.js";

const router = express.Router();

router.post("/update", async (req, res) => {
    try {
        const { userId, game, score } = req.body;

        // Basic Validation
        if (!userId || !game || typeof score !== "number") {
            return res.status(400).json({ message: "Invalid data" });
        }

        // Prevent cheating
        if (score < 0 || score > 5000) {
            return res.status(400).json({ message: "Invalid score value" });
        }

        let user = await User.findOne({ userId });

        if (!user) {
            user = new User({ userId });
        }

        user.ecoPoints += score;

        await user.save();

        res.json({
            message: "Score updated",
            totalEcoPoints: user.ecoPoints
        });

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

export default router;