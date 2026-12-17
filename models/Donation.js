const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
    {
        donorName: { type: String, required: true, trim: true },
        foodName: { type: String, required: true, trim: true },
        foodCategory: { type: String, required: true },
        quantity: { type: String, required: true },
        description: { type: String, default: "" },
        pickupAddress: { type: String, required: true },
        expiryDate: { type: Date, required: true },
        status: {
            type: String,
            enum: ["Available", "Requested", "Donated"],
            default: "Available"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.connection.model(
    "Donation",
    donationSchema
);