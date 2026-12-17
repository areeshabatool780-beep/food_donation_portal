

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (req, res) => {
    res.json({
        success: true,
        message: "FoodBridge Backend is Working!"
    });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing from .env");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully!");
        console.log("Main DB State:", mongoose.connection.readyState);
        console.log("Main DB Name:", mongoose.connection.name);

        // Load models and routes AFTER database connection
        const Donation = require("./models/Donation");
        const Request = require("./models/Request");

        console.log("Donation DB State:", Donation.db.readyState);
        console.log("Donation DB Name:", Donation.db.name);

        const donationRoutes = require("./routes/donationRoutes");
        const requestRoutes = require("./routes/requestRoutes");

        app.use("/api/donations", donationRoutes);
        app.use("/api/requests", requestRoutes);

        app.use("/api", (req, res) => {
            res.status(404).json({
                success: false,
                message: "API endpoint not found"
            });
        });

        app.use((req, res) => {
            res.status(404).send("Page not found");
        });

        app.listen(PORT, () => {
            console.log(`FoodBridge Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("MongoDB Error:", error.message);
    }
}

startServer();
