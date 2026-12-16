
const mongoose = require("mongoose");

const BudgetSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        month: {
            type: String,
            required: true,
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

BudgetSchema.index(
    { user: 1, month: 1 },
    { unique: true }
);

module.exports = mongoose.model("Budget", BudgetSchema);
