
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Donation = require("../models/Donation");

// GET all donations
router.get("/", async (req, res) => {
    try {
        console.log("Donation DB State:", Donation.db.readyState);
        console.log("Donation DB Name:", Donation.db.name);

        console.log(
            "Same connection:",
            Donation.db === mongoose.connection
        );

        console.log(
            "Model collection:",
            Donation.collection.name
        );

        if (Donation.db.readyState !== 1) {
            return res.status(503).json({
                success: false,
                message: "Donation database is not connected"
            });
        }

        const donations = await Donation.find({})
            .sort({ createdAt: -1 })
            .exec();

        res.status(200).json({
            success: true,
            donations: donations
        });

    } catch (error) {
        console.log("Donation GET Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// POST new donation
router.post("/", async (req, res) => {
    try {
        const {
            donorName,
            foodName,
            foodCategory,
            quantity,
            description,
            pickupAddress,
            expiryDate
        } = req.body;

        if (
            !donorName ||
            !foodName ||
            !foodCategory ||
            !quantity ||
            !pickupAddress ||
            !expiryDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const donation = await Donation.create({
            donorName,
            foodName,
            foodCategory,
            quantity,
            description,
            pickupAddress,
            expiryDate
        });

        res.status(201).json({
            success: true,
            message: "Donation saved successfully!",
            donation: donation
        });

    } catch (error) {
        console.log("Donation POST Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
