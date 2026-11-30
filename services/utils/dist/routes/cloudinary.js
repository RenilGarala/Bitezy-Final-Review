import express from "express";
import cloudinary from "cloudinary";
const router = express.Router();
router.post("/upload", async (req, res) => {
    try {
        const { buffer } = req.body;
        if (!buffer || typeof buffer !== "string") {
            return res.status(400).json({
                message: "Image data is required",
            });
        }
        const cloud = await cloudinary.v2.uploader.upload(buffer);
        res.json({
            url: cloud.secure_url,
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
});
export default router;
