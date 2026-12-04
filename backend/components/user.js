import { db } from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export const checkUserLogin = (req, res) => {
	const { email, password } = req.body ?? {};

	if (typeof email !== "string" || typeof password !== "string") {
		return res.status(400).json({ message: "Email and password are required" });
	}

	const q = "SELECT id, email, password FROM users WHERE email = ?";
	db.query(q, [email], async (error, result) => {
		if (error) {
			console.error("Login query failed:", error.message);
			return res.status(500).json({ message: "Server error" });
		}

		// Same message for "no such email" and "wrong password", so the
		// endpoint cannot be used to find out which emails are registered.
		const invalid = () =>
			res.status(401).json({
				message: "Login unsuccessful",
				error: "Invalid email or password",
			});

		if (result.length === 0) return invalid();

		const user = result[0];
		const match = await bcrypt.compare(password, user.password);
		if (!match) return invalid();

		const token = jwt.sign(
			{ id: user.id, email: user.email },
			process.env.JWT_SECRET,
			{
				algorithm: "HS256",
				expiresIn: process.env.JWT_EXPIRES_IN || "1h",
			}
		);
		return res.status(200).json({
			message: "Login successful",
			user: { id: user.id, email: user.email },
			token,
		});
	});
};

export const addUser = async (req, res) => {
	if (process.env.ALLOW_REGISTRATION !== "true") {
		return res.status(403).json({ message: "Registration is disabled" });
	}

	const { email, password } = req.body ?? {};

	if (typeof email !== "string" || !EMAIL_PATTERN.test(email)) {
		return res.status(400).json({ message: "A valid email is required" });
	}
	if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
		return res.status(400).json({
			message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
		});
	}

	const hashedPassword = await bcrypt.hash(password, 10);
	const q = "INSERT INTO users (email, password) VALUES (?, ?)";
	db.query(q, [email, hashedPassword], (error, result) => {
		if (error) {
			if (error.code === "ER_DUP_ENTRY") {
				return res.status(409).json({ message: "Email already registered" });
			}
			console.error("Register query failed:", error.message);
			return res.status(500).json({ message: "Server error" });
		}
		return res.status(200).json({
			message: "User added successfully",
			user: { id: result.insertId, email },
		});
	});
};
