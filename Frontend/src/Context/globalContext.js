
import React, { useState, useContext } from "react";
import axios from "axios";

const BASE_URL =
    process.env.REACT_APP_API_URL ||
    "http://localhost:5000/api/v1/";

const GlobalContext = React.createContext();

export const GlobalProvider = ({ children }) => {

    const [incomes, setIncomes] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [error, setError] = useState(null);
    const [pendingRequests, setPendingRequests] = useState(0);

    const loading = pendingRequests > 0;

    // Common API error handler
    const handleError = (err) => {
        setError(
            err.response?.data?.message ||
            err.message ||
            "Something went wrong. Please try again."
        );
    };

    // ==================== INCOME ====================

    // Fetch all incomes
    const getIncomes = async () => {
        setPendingRequests(prev => prev + 1);

        try {
            const response = await axios.get(
                `${BASE_URL}get-incomes`
            );

            setIncomes(response.data);
            return true;

        } catch (err) {
            handleError(err);
            return false;

        } finally {
            setPendingRequests(prev => prev - 1);
        }
    };

    // Add income
    const addIncome = async (income) => {
        setError(null);

        try {
            await axios.post(
                `${BASE_URL}add-income`,
                income
            );

            await getIncomes();
            return true;

        } catch (err) {
            handleError(err);
            return false;
        }
    };

    // Update income
    const updateIncome = async (id, income) => {
        setError(null);
        setPendingRequests(prev => prev + 1);

        try {
            const response = await axios.put(
                `${BASE_URL}update-income/${id}`,
                income
            );

            const updatedIncome = response.data.income;

            setIncomes(prev =>
                prev.map(item =>
                    item._id === id ? updatedIncome : item
                )
            );

            return true;

        } catch (err) {
            handleError(err);
            return false;

        } finally {
            setPendingRequests(prev => prev - 1);
        }
    };

    // Delete income
    const deleteIncome = async (id) => {
        setError(null);

        try {
            await axios.delete(
                `${BASE_URL}delete-income/${id}`
            );

            await getIncomes();
            return true;

        } catch (err) {
            handleError(err);
            return false;
        }
    };

    // Calculate total income
    const totalIncome = () => {
        return incomes.reduce(
            (total, income) => total + Number(income.amount),
            0
        );
    };

    // ==================== EXPENSES ====================

    // Fetch all expenses
    const getExpenses = async () => {
        setPendingRequests(prev => prev + 1);

        try {
            const response = await axios.get(
                `${BASE_URL}get-expenses`
            );

            setExpenses(response.data);
            return true;

        } catch (err) {
            handleError(err);
            return false;

        } finally {
            setPendingRequests(prev => prev - 1);
        }
    };

    // Add expense
    const addExpense = async (expense) => {
        setError(null);

        try {
            await axios.post(
                `${BASE_URL}add-expense`,
                expense
            );

            await getExpenses();
            return true;

        } catch (err) {
            handleError(err);
            return false;
        }
    };

    // Update expense
    const updateExpense = async (id, expense) => {
        setError(null);
        setPendingRequests(prev => prev + 1);

        try {
            const response = await axios.put(
                `${BASE_URL}update-expense/${id}`,
                expense
            );

            const updatedExpense = response.data.expense;

            setExpenses(prev =>
                prev.map(item =>
                    item._id === id ? updatedExpense : item
                )
            );

            return true;

        } catch (err) {
            handleError(err);
            return false;

        } finally {
            setPendingRequests(prev => prev - 1);
        }
    };

    // Delete expense
    const deleteExpense = async (id) => {
        setError(null);

        try {
            await axios.delete(
                `${BASE_URL}delete-expense/${id}`
            );

            await getExpenses();
            return true;

        } catch (err) {
            handleError(err);
            return false;
        }
    };

    // Calculate total expenses
    const totalExpenses = () => {
        return expenses.reduce(
            (total, expense) => total + Number(expense.amount),
            0
        );
    };

    // ==================== BUDGET ====================

    // Fetch all monthly budgets
    const getBudgets = async () => {
        setPendingRequests(prev => prev + 1);

        try {
            const response = await axios.get(
                `${BASE_URL}get-budgets`
            );

            setBudgets(response.data);
            return true;

        } catch (err) {
            handleError(err);
            return false;

        } finally {
            setPendingRequests(prev => prev - 1);
        }
    };

    // Create or update monthly budget
    const setBudget = async (budgetData) => {
        setError(null);
        setPendingRequests(prev => prev + 1);

        try {
            const response = await axios.put(
                `${BASE_URL}set-budget`,
                budgetData
            );

            const savedBudget = response.data.budget;

            setBudgets(prev => [
                ...prev.filter(
                    item => item.month !== savedBudget.month
                ),
                savedBudget
            ].sort(
                (a, b) => b.month.localeCompare(a.month)
            ));

            return true;

        } catch (err) {
            handleError(err);
            return false;

        } finally {
            setPendingRequests(prev => prev - 1);
        }
    };

    // Delete monthly budget
    const deleteBudget = async (month) => {
        setError(null);
        setPendingRequests(prev => prev + 1);

        try {
            await axios.delete(
                `${BASE_URL}delete-budget/${month}`
            );

            setBudgets(prev =>
                prev.filter(item => item.month !== month)
            );

            return true;

        } catch (err) {
            handleError(err);
            return false;

        } finally {
            setPendingRequests(prev => prev - 1);
        }
    };

    // Retrieve budget from local state
    const getBudgetByMonth = (month) => {
        return budgets.find(
            item => item.month === month
        ) || null;
    };

    // Convert a date into YYYY-MM
    const getMonthKey = (value = new Date()) => {
        const date = new Date(value);

        if (isNaN(date.getTime())) {
            return "";
        }

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        return `${year}-${month}`;
    };

    // Calculate expenses for a specific month
    const monthlyExpenses = (month = getMonthKey()) => {
        return expenses
            .filter(expense =>
                getMonthKey(expense.date) === month
            )
            .reduce(
                (total, expense) =>
                    total + Number(expense.amount),
                0
            );
    };

    // Calculate income for a specific month
    const monthlyIncome = (month = getMonthKey()) => {
        return incomes
            .filter(income =>
                getMonthKey(income.date) === month
            )
            .reduce(
                (total, income) =>
                    total + Number(income.amount),
                0
            );
    };

    // Calculate budget utilization and alerts
    const budgetSummary = (month = getMonthKey()) => {

        const budgetRecord = getBudgetByMonth(month);
        const spent = monthlyExpenses(month);

        if (!budgetRecord) {
            return {
                month,
                hasBudget: false,
                budget: 0,
                spent,
                remaining: null,
                utilization: null,
                status: "not-set",
                message: "No budget set for this month."
            };
        }

        const budget = Number(budgetRecord.amount);

        const remaining = budget - spent;

        const utilization = budget > 0
            ? (spent / budget) * 100
            : 0;

        let status = "safe";
        let message = "You are within your monthly budget.";

        if (utilization > 100) {
            status = "exceeded";
            message = "Budget exceeded! Review your spending.";

        } else if (utilization >= 100) {
            status = "limit-reached";
            message = "You have reached your monthly budget limit.";

        } else if (utilization >= 80) {
            status = "warning";
            message = "Warning! You are approaching your budget limit.";
        }

        return {
            month,
            hasBudget: true,
            budget,
            spent,
            remaining,
            utilization,
            status,
            message
        };
    };

    // ==================== FINANCIAL SUMMARY ====================

    // Calculate available balance
    const totalBalance = () => {
        return totalIncome() - totalExpenses();
    };

    // Calculate savings rate
    const savingsRate = () => {
        const income = totalIncome();

        return income > 0
            ? ((income - totalExpenses()) / income) * 100
            : null;
    };

    // Retrieve all transactions
    const allTransactions = () => {
        return [...incomes, ...expenses].sort(
            (a, b) =>
                new Date(b.createdAt) -
                new Date(a.createdAt)
        );
    };

    // Retrieve recent transactions for dashboard
    const transactionHistory = () => {
        return allTransactions().slice(0, 3);
    };

    return (
        <GlobalContext.Provider
            value={{
                incomes,
                expenses,
                budgets,

                addIncome,
                getIncomes,
                updateIncome,
                deleteIncome,
                totalIncome,

                addExpense,
                getExpenses,
                updateExpense,
                deleteExpense,
                totalExpenses,

                getBudgets,
                setBudget,
                deleteBudget,
                getBudgetByMonth,
                getMonthKey,
                monthlyExpenses,
                monthlyIncome,
                budgetSummary,

                totalBalance,
                savingsRate,

                allTransactions,
                transactionHistory,

                loading,
                error,
                setError
            }}
        >
            {children}
        </GlobalContext.Provider>
    );
};

export const useGlobalContext = () => {
    return useContext(GlobalContext);
};
