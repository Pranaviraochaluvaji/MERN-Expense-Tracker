
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { db } = require("./db/db");

const app = express();
const PORT = process.env.PORT || 5000;

// Validate environment configuration
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 64) {
    console.error("Missing or insufficient JWT_SECRET in .env");
    process.exit(1);
}

// Middlewares
app.use(express.json());

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// API Routes
app.use("/api/v1/auth", require("./routes/authRoutes"));
app.use("/api/v1", require("./routes/transactions"));

// Health check
app.get("/", (req, res) => {
    res.status(200).json({
        message: "SpendWise API is running",
        status: "healthy"
    });
});

// Start server
const server = async () => {
    try {
        await db();

        app.listen(PORT, () => {
            console.log(`SpendWise server started on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

server();
