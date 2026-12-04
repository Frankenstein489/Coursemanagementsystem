import jwt from "jsonwebtoken";

// Verifies the "Authorization: Bearer <token>" header.
// Everything mounted after this middleware requires a valid, unexpired token.
export const requireAuth = (req, res, next) => {
	const header = req.headers.authorization || "";
	const [scheme, token] = header.split(" ");

	if (scheme !== "Bearer" || !token) {
		return res.status(401).json({ message: "Authentication required" });
	}

	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET, {
			algorithms: ["HS256"],
		});
		req.user = { id: payload.id, email: payload.email };
		return next();
	} catch (err) {
		const message =
			err.name === "TokenExpiredError" ? "Token expired" : "Invalid token";
		return res.status(401).json({ message });
	}
};
