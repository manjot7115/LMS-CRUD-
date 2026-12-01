require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use((req, res, next) => {
    const requestOrigin = req.headers.origin;
    if (allowedOrigins.length === 0) {
        if (requestOrigin) {
            res.setHeader("Access-Control-Allow-Origin", requestOrigin);
            res.setHeader("Vary", "Origin");
            res.setHeader("Access-Control-Allow-Credentials", "true");
        } else {
            res.setHeader("Access-Control-Allow-Origin", "*");
        }
    } else if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
        res.setHeader("Access-Control-Allow-Origin", requestOrigin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Credentials", "true");
    }
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }
    next();
});

app.use(express.json());
const routes = require("./routes/routes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
app.use("/api", routes);
app.use("/", routes);
app.use(notFound);
app.use(errorHandler);
const startServer = async () => {
    try {
        if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
            console.log("DATABASE_URL and JWT_SECRET must be set in .env");
        }
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("Database Connected");
        const port = process.env.PORT || 3000;
        app.listen(port, () => {
            console.log(`Server Started at ${port}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
    }
};

startServer();
