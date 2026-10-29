require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const app = express();
app.use(express.json());
const routes = require("./routes/routes");
const {notFound,errorHandler} = require("./middleware/errorMiddleware");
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
        app.listen(3000, () => {
            console.log("Server Started at 3000");
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
    }
};

startServer();