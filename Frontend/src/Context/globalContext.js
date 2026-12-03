
import React, { useState, useContext } from "react";
import axios from "axios";

const BASE_URL =
    process.env.REACT_APP_API_URL ||
    "http://localhost:5000/api/v1/";

const GlobalContext = React.createContext();

export const GlobalProvider = ({ children }) => {

    const [incomes, setIncomes] = useState([]);
    const [expenses, setExpenses] = useState([]);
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
