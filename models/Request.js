const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
    {
        receiverName: {
            type: String,
            required: true
        },

        foodId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Donation",
            required: true
        },

        foodName: {
            type: String,
            required: true
        },

        quantity: {
            type: String,
            required: true
        },

        pickupAddress: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Request", requestSchema);