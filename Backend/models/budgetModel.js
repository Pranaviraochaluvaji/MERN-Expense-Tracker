
const mongoose = require("mongoose");

const BudgetSchema = new mongoose.Schema(
    {
        month: {
            type: String,
            required: true,
            unique: true,
            match: /^\d{4}-(0[1-9]|1[0-2])$/
        },

        amount: {
            type: Number,
            required: true,
            min: 0.01,
            validate: {
                validator: Number.isFinite,
                message: "Budget must be a valid number"
            }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Budget", BudgetSchema);
