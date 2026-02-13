import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        unique: true
    },
    ecoPoints: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

export default mongoose.model("User", userSchema);