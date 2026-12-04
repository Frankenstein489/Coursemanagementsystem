// Must be the first import so .env is loaded before any other module reads it.
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import userRouter from "./routes/userRouter.js";
import courseRouter from "./routes/courseRouter.js";
import studentRouter from "./routes/studentRouter.js";
import teacherRouter from "./routes/teacherRouter.js";
import subjectRouter from "./routes/subjectRouter.js";
import { requireAuth } from "./middleware/auth.js";

if (!process.env.JWT_SECRET) {
	console.error("JWT_SECRET is not set. Copy .env.example to .env and set one.");
	process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
	console.warn("Warning: JWT_SECRET is shorter than 32 characters.");
}

const app = express();
app.use(helmet());
app.use(
	cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" })
);
app.use(express.json({ limit: "10kb" }));

// Public routes
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api", userRouter); // login and register

// Everything below this line requires a valid JWT.
app.use("/api", requireAuth);
app.use("/api", courseRouter);
app.use("/api", studentRouter);
app.use("/api", teacherRouter);
app.use("/api", subjectRouter);

app.use((req, res) => res.status(404).json({ message: "Not found" }));

// Last-resort handler so unexpected errors never leak stack traces.
app.use((err, req, res, next) => {
	console.error(err);
	res.status(err.status || 500).json({ message: "Server error" });
});

const port = process.env.PORT || 5050;
app.listen(port, () => {
	console.log(`Server is running on port ${port}`);
});
