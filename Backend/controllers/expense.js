
const ExpenseSchema = require("../models/expenseModel");

// Common validation
const validateExpense = ({ title, amount, category, description, date }) => {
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

// Add Expense
exports.addExpense = async (req, res) => {
    try {
        const { title, amount, category, description, date } = req.body;

        const validationError = validateExpense(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const expense = new ExpenseSchema({
            user: req.user._id,
            title: title.trim(),
            amount: Number(amount),
            category: category.trim(),
            description: description.trim(),
            date
        });

        await expense.save();

        return res.status(201).json({
            message: "Expense added successfully",
            expense
        });

    } catch (error) {
        console.error("Add Expense Error:", error);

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

// Get User's Expenses
exports.getExpenses = async (req, res) => {
    try {
        const expenses = await ExpenseSchema.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json(expenses);

    } catch (error) {
        console.error("Get Expenses Error:", error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

// Update User's Expense
exports.updateExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, amount, category, description, date } = req.body;

        const validationError = validateExpense(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const updatedExpense = await ExpenseSchema.findOneAndUpdate(
            {
                _id: id,
                user: req.user._id
            },
            {
                $set: {
                    title: title.trim(),
                    amount: Number(amount),
                    category: category.trim(),
                    description: description.trim(),
                    date
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedExpense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        return res.status(200).json({
            message: "Expense updated successfully",
            expense: updatedExpense
        });

    } catch (error) {
        console.error("Update Expense Error:", error);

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

// Delete User's Expense
exports.deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const expense = await ExpenseSchema.findOneAndDelete({
            _id: id,
            user: req.user._id
        });

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        return res.status(200).json({
            message: "Expense deleted successfully"
        });

    } catch (error) {
        console.error("Delete Expense Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid expense ID"
            });
        }

        return res.status(500).json({
            message: "Server Error"
        });
    }
};
