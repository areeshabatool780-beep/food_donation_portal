const express = require("express");
const mongoose = require("mongoose");

const Request = require("../models/Request");
const Donation = require("../models/Donation");

const router = express.Router();

// GET all requests
router.get("/", async (req, res) => {
    try {
        const requests = await Request.find()
            .sort({ createdAt: -1 })
            .populate("foodId", "foodName status");

        res.status(200).json({
            success: true,
            requests
        });

    } catch (error) {
        console.log("Request GET Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// POST food request
router.post("/", async (req, res) => {
    try {
        const {
            receiverName,
            foodId,
            quantity,
            pickupAddress
        } = req.body;

        if (!receiverName || !foodId || !quantity || !pickupAddress) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        if (!mongoose.isValidObjectId(foodId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID"
            });
        }

        const donation = await Donation.findById(foodId);

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found"
            });
        }

        if (donation.status !== "Available") {
            return res.status(409).json({
                success: false,
                message: "Food is not available"
            });
        }

        const newRequest = await Request.create({
            receiverName,
            foodId,
            foodName: donation.foodName,
            quantity,
            pickupAddress
        });

        donation.status = "Requested";
        await donation.save();

        res.status(201).json({
            success: true,
            message: "Food request submitted successfully!",
            request: newRequest
        });

    } catch (error) {
        console.log("Request POST Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;