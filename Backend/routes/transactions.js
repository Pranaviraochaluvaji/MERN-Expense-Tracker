
const router = require("express").Router();

const protect = require("../middleware/authMiddleware");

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

const {
    setBudget,
    getBudgets,
    getBudgetByMonth,
    deleteBudget
} = require("../controllers/budget");

// Protect all financial routes
router.use(protect);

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

// Budget Routes
router.put("/set-budget", setBudget);
router.get("/get-budgets", getBudgets);
router.get("/get-budget/:month", getBudgetByMonth);
router.delete("/delete-budget/:month", deleteBudget);

module.exports = router;
