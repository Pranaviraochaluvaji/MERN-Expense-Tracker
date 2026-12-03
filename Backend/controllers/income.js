
const IncomeSchema = require("../models/incomeModel");

// Common validation for adding and updating income
const validateIncome = ({ title, amount, category, description, date }) => {
    if (
        typeof title !== "string" || !title.trim() ||
        typeof description !== "string" || !description.trim() ||
        typeof category !== "string" || !category.trim() ||
        !date
    ) {
        return "All fields are required!";
    }

    if (
        (typeof amount !== "number" && typeof amount !== "string") ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) < 0.01
    ) {
        return "Amount must be at least 0.01!";
    }

    if (isNaN(new Date(date).getTime())) {
        return "Invalid transaction date!";
    }

    if (description.trim().length > 200) {
        return "Description cannot exceed 200 characters!";
    }

    return null;
};

// Add Income
exports.addIncome = async (req, res) => {
    try {
        const { title, amount, category, description, date } = req.body;

        const validationError = validateIncome(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const income = new IncomeSchema({
            title: title.trim(),
            amount: Number(amount),
            category,
            description: description.trim(),
            date
        });

        await income.save();

        return res.status(201).json({
            message: "Income added successfully",
            income
        });

    } catch (error) {
        console.error("Add Income Error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

// Get All Incomes
exports.getIncomes = async (req, res) => {
    try {
        const incomes = await IncomeSchema.find()
            .sort({ createdAt: -1 });

        return res.status(200).json(incomes);

    } catch (error) {
        console.error("Get Incomes Error:", error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

// Update Income
exports.updateIncome = async (req, res) => {
    try {
        const { id } = req.params;

        const { title, amount, category, description, date } = req.body;

        const validationError = validateIncome(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const updatedIncome = await IncomeSchema.findByIdAndUpdate(
            id,
            {
                title: title.trim(),
                amount: Number(amount),
                category,
                description: description.trim(),
                date
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedIncome) {
            return res.status(404).json({
                message: "Income not found"
            });
        }

        return res.status(200).json({
            message: "Income updated successfully",
            income: updatedIncome
        });

    } catch (error) {
        console.error("Update Income Error:", error);

        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

// Delete Income
exports.deleteIncome = async (req, res) => {
    try {
        const { id } = req.params;

        const income = await IncomeSchema.findByIdAndDelete(id);

        if (!income) {
            return res.status(404).json({
                message: "Income not found"
            });
        }

        return res.status(200).json({
            message: "Income deleted successfully"
        });

    } catch (error) {
        console.error("Delete Income Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid income ID"
            });
        }

        return res.status(500).json({
            message: "Server Error"
        });
    }
};
