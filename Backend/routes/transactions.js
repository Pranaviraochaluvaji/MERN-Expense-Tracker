
const router = require("express").Router();

const {
    addIncome,
    getIncomes,
    updateIncome,
    deleteIncome
} = require("../controllers/income");

const {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense
} = require("../controllers/expense");

// Income Routes
router.post("/add-income", addIncome);
router.get("/get-incomes", getIncomes);
router.put("/update-income/:id", updateIncome);
router.delete("/delete-income/:id", deleteIncome);

// Expense Routes
router.post("/add-expense", addExpense);
router.get("/get-expenses", getExpenses);
router.put("/update-expense/:id", updateExpense);
router.delete("/delete-expense/:id", deleteExpense);

module.exports = router;