
const mongoose = require("mongoose");

const IncomeSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50
        },

        amount: {
            type: Number,
            required: true,
            min: 0.01,
            validate: {
                validator: Number.isFinite,
                message: "Amount must be a valid number"
            }
        },

        type: {
            type: String,
            enum: ["income"],
            default: "income"
        },

        date: {
            type: Date,
            required: true
        },

        category: {
            type: String,
            required: true,
            trim: true,
            maxlength: 20
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        }
    },
    {
        timestamps: true
    }
);

IncomeSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model("Income", IncomeSchema);
