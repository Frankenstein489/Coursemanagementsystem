import axios from "axios";

export const TOKEN_KEY = "token";

const api = axios.create({
	baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:5050"}/api`,
});

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
	const token = localStorage.getItem(TOKEN_KEY);
	if (token) config.headers.Authorization = `Bearer ${token}`;
	return config;
});

// If the server rejects the token (expired or invalid), log the user out.
// Failed logins also return 401, so the login endpoint is excluded.
api.interceptors.response.use(
	(response) => response,
	(error) => {
		const isLoginCall = error.config?.url?.includes("checkUserLogin");
		if (error.response?.status === 401 && !isLoginCall) {
			localStorage.removeItem(TOKEN_KEY);
			localStorage.removeItem("user");
			if (window.location.pathname !== "/login") {
				window.location.assign("/login");
			}
		}
		return Promise.reject(error);
	}
);

// True if a token exists and its "exp" claim is still in the future.
// This is only a UX check; the server is what actually enforces access.
export const hasValidToken = () => {
	const token = localStorage.getItem(TOKEN_KEY);
	if (!token) return false;
	try {
		const payload = JSON.parse(
			atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
		);
		return typeof payload.exp === "number" && payload.exp * 1000 > Date.now();
	} catch {
		return false;
	}
};

export default api;
