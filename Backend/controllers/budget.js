
const BudgetSchema = require("../models/budgetModel");

const isValidMonth = (month) => {
    return (
        typeof month === "string" &&
        /^\d{4}-(0[1-9]|1[0-2])$/.test(month)
    );
};

// Create or Update User's Monthly Budget
exports.setBudget = async (req, res) => {
    try {
        const { month, amount } = req.body;

        if (!isValidMonth(month)) {
            return res.status(400).json({
                message: "Month must be in YYYY-MM format!"
            });
        }

        const numericAmount = Number(amount);

        if (
            (typeof amount !== "number" &&
             typeof amount !== "string") ||
            !Number.isFinite(numericAmount) ||
            numericAmount < 0.01
        ) {
            return res.status(400).json({
                message: "Budget must be at least 0.01!"
            });
        }

        const budget = await BudgetSchema.findOneAndUpdate(
            {
                user: req.user._id,
                month
            },
            {
                $set: {
                    amount: numericAmount
                },
                $setOnInsert: {
                    user: req.user._id,
                    month
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.status(200).json({
            message: "Monthly budget saved successfully",
            budget
        });

    } catch (error) {
        console.error("Set Budget Error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Budget already exists. Please retry."
            });
        }

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

// Get User's Monthly Budgets
exports.getBudgets = async (req, res) => {
    try {
        const budgets = await BudgetSchema.find({
            user: req.user._id
        }).sort({ month: -1 });

        return res.status(200).json(budgets);

    } catch (error) {
        console.error("Get Budgets Error:", error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

// Get User's Budget for a Specific Month
exports.getBudgetByMonth = async (req, res) => {
    try {
        const { month } = req.params;

        if (!isValidMonth(month)) {
            return res.status(400).json({
                message: "Invalid month format!"
            });
        }

        const budget = await BudgetSchema.findOne({
            user: req.user._id,
            month
        });

        return res.status(200).json(budget);

    } catch (error) {
        console.error("Get Monthly Budget Error:", error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

// Delete User's Monthly Budget
exports.deleteBudget = async (req, res) => {
    try {
        const { month } = req.params;

        if (!isValidMonth(month)) {
            return res.status(400).json({
                message: "Invalid month format!"
            });
        }

        const budget = await BudgetSchema.findOneAndDelete({
            user: req.user._id,
            month
        });

        if (!budget) {
            return res.status(404).json({
                message: "Budget not found"
            });
        }

        return res.status(200).json({
            message: "Budget deleted successfully"
        });

    } catch (error) {
        console.error("Delete Budget Error:", error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};
