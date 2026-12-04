import mysql from "mysql2";

const required = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
	console.error(`Missing environment variables: ${missing.join(", ")}`);
	console.error("Copy .env.example to .env and fill in the values.");
	process.exit(1);
}

// A pool reconnects automatically if MySQL drops an idle connection,
// which a single createConnection() does not.
export const db = mysql.createPool({
	host: process.env.DB_HOST,
	port: Number(process.env.DB_PORT || 3306),
	user: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	database: process.env.DB_NAME,
	connectionLimit: 10,
});

db.getConnection((err, connection) => {
	if (err) {
		console.error("Error connecting to the database:", err.message);
		return;
	}
	console.log("Connected to the database");
	connection.release();
});
