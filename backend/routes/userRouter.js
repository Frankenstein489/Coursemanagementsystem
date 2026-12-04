import express from "express";
import rateLimit from "express-rate-limit";
import { checkUserLogin, addUser } from "../components/user.js";

const router = express.Router();

// Slows down password guessing and account spam from a single IP.
const authLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: Number(process.env.AUTH_RATE_LIMIT || 20),
	standardHeaders: true,
	legacyHeaders: false,
	message: { message: "Too many attempts, try again later" },
});

router.post("/checkUserLogin", authLimiter, checkUserLogin);
router.post("/addUser", authLimiter, addUser);

export default router;
