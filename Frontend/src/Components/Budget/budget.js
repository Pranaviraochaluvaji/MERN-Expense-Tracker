
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useGlobalContext } from "../../Context/globalContext";
import { formatCurrency } from "../../Utils/formatCurrency";

function Budget() {
    const {
        budgets,
        getBudgets,
        setBudget,
        deleteBudget,
        getExpenses,
        getMonthKey,
        budgetSummary,
        loading,
        error,
        setError
    } = useGlobalContext();

    const [month, setMonth] = useState(getMonthKey());
    const [amount, setAmount] = useState("");
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [loadFailed, setLoadFailed] = useState(false);

    const loadData = async () => {
        setError(null);
        setLoadFailed(false);

        const results = await Promise.all([
            getBudgets(),
            getExpenses()
        ]);

        setLoadFailed(results.some(result => !result));
    };

    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const summary = budgetSummary(month);

    const existingBudget = budgets.find(
        item => item.month === month
    );

    const existingAmount = existingBudget?.amount;

    useEffect(() => {
        setAmount(
            existingAmount !== undefined
                ? String(existingAmount)
                : ""
        );
    }, [month, existingAmount]);

    // Display month in readable format
    const formatMonth = (value) => {
        if (!value) return "";

        return new Date(`${value}-01T00:00:00`)
            .toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric"
            });
    };

    // Change selected month
    const handleMonthChange = (e) => {
        if (!e.target.value) return;

        setMonth(e.target.value);
        setError(null);
        setFormError("");
        setSuccessMessage("");
    };

    // Create or update monthly budget
    const handleSave = async (e) => {
        e.preventDefault();

        if (saving || loading || loadFailed) return;

        setFormError("");
        setSuccessMessage("");
        setError(null);

        const numericAmount = Number(amount);

        if (!month) {
            setFormError("Please select a month.");
            return;
        }

        if (
            !Number.isFinite(numericAmount) ||
            numericAmount < 0.01
        ) {
            setFormError(
                "Budget must be at least ₹0.01."
            );
            return;
        }

        setSaving(true);

        try {
            const success = await setBudget({
                month,
                amount: numericAmount
            });

            if (success) {
                setSuccessMessage(
                    `Budget for ${formatMonth(month)} saved successfully!`
                );
            }

        } finally {
            setSaving(false);
        }
    };

    // Delete selected monthly budget
    const handleDelete = async (selectedMonth) => {
        const confirmed = window.confirm(
            `Delete budget for ${formatMonth(selectedMonth)}?`
        );

        if (!confirmed) return;

        setSuccessMessage("");
        setFormError("");

        const success = await deleteBudget(selectedMonth);

        if (success) {
            setSuccessMessage(
                "Monthly budget deleted successfully."
            );
        }
    };

    // Budget progress indicator
    const progress = summary.hasBudget
        ? Math.min(summary.utilization, 100)
        : 0;

    const getStatusColor = (status) => {
        switch (status) {
            case "safe":
                return "#059669";

            case "warning":
                return "#D97706";

            case "limit-reached":
            case "exceeded":
                return "#DC2626";

            default:
                return "#64748B";
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case "safe":
                return "Within Budget";

            case "warning":
                return "Approaching Limit";

            case "limit-reached":
                return "Limit Reached";

            case "exceeded":
                return "Budget Exceeded";

            default:
                return "Not Set";
        }
    };

    const statusColor = getStatusColor(summary.status);

    return (
        <BudgetStyled>

            {/* Page Header */}
            <div className="page-header">
                <div>
                    <h1>Monthly Budget</h1>

                    <p>
                        Plan your spending, track expenses
                        and stay in control of your finances.
                    </p>
                </div>

                <div className="month-selector">
                    <label htmlFor="budget-month">
                        Select Month
                    </label>

                    <input
                        id="budget-month"
                        type="month"
                        value={month}
                        onChange={handleMonthChange}
                        disabled={saving || loading}
                    />
                </div>
            </div>

            {/* Notifications */}
            {(formError || error) && (
                <div className="error-message" role="alert">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    {formError || error}
                </div>
            )}

            {successMessage && (
                <div className="success-message" role="status">
                    <i className="fa-solid fa-circle-check"></i>
                    {successMessage}
                </div>
            )}

            {loadFailed && (
                <div className="panel">
                    <p>Unable to load budget or expense data.</p>

                    <button
                        className="save-btn"
                        onClick={loadData}
                        disabled={loading}
                    >
                        Retry
                    </button>
                </div>
            )}

            {loading && (
                <p className="loading-message" role="status">
                    Loading...
                </p>
            )}

            {!loadFailed && (
                <>
                    {/* Budget Summary Cards */}
                    <div className="summary-grid">

                        <div className="summary-card">
                            <div className="card-icon blue">
                                <i className="fa-solid fa-wallet"></i>
                            </div>

                            <span>Monthly Budget</span>

                            <h2 className="blue-text">
                                {summary.hasBudget
                                    ? formatCurrency(summary.budget)
                                    : "Not Set"}
                            </h2>
                        </div>

                        <div className="summary-card">
                            <div className="card-icon red">
                                <i className="fa-solid fa-credit-card"></i>
                            </div>

                            <span>Amount Spent</span>

                            <h2 className="red-text">
                                {formatCurrency(summary.spent)}
                            </h2>
                        </div>

                        <div className="summary-card">
                            <div className="card-icon green">
                                <i className="fa-solid fa-piggy-bank"></i>
                            </div>

                            <span>Remaining Budget</span>

                            <h2 style={{
                                color: summary.remaining < 0
                                    ? "#DC2626"
                                    : "#059669"
                            }}>
                                {summary.hasBudget
                                    ? formatCurrency(summary.remaining)
                                    : "N/A"}
                            </h2>
                        </div>

                        <div className="summary-card">
                            <div className="card-icon purple">
                                <i className="fa-solid fa-chart-pie"></i>
                            </div>

                            <span>Budget Utilization</span>

                            <h2 style={{ color: statusColor }}>
                                {summary.hasBudget
                                    ? `${summary.utilization.toFixed(1)}%`
                                    : "N/A"}
                            </h2>
                        </div>

                    </div>

                    <div className="budget-grid">

                        {/* Set Budget Form */}
                        <div className="panel">
                            <h2>
                                {existingBudget
                                    ? "Update Monthly Budget"
                                    : "Set Monthly Budget"}
                            </h2>

                            <p className="panel-description">
                                Set your spending limit for{" "}
                                {formatMonth(month)}.
                            </p>

                            <form onSubmit={handleSave}>

                                <div className="form-group">
                                    <label htmlFor="budget-amount">
                                        Budget Amount (₹)
                                    </label>

                                    <input
                                        id="budget-amount"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        placeholder="Enter monthly budget"
                                        value={amount}
                                        onChange={e => {
                                            setAmount(e.target.value);
                                            setFormError("");
                                            setSuccessMessage("");
                                        }}
                                        required
                                        disabled={saving || loading}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="save-btn"
                                    disabled={saving || loading}
                                >
                                    <i className="fa-solid fa-floppy-disk"></i>

                                    {saving
                                        ? "Saving..."
                                        : existingBudget
                                            ? "Update Budget"
                                            : "Save Budget"}
                                </button>

                            </form>

                            <div className="budget-tip">
                                <i className="fa-solid fa-lightbulb"></i>

                                <p>
                                    Set a realistic spending limit
                                    and monitor your expenses regularly.
                                </p>
                            </div>
                        </div>

                        {/* Budget Progress */}
                        <div className="panel">
                            <h2>Budget Progress</h2>

                            <p className="panel-description">
                                {formatMonth(month)}
                            </p>

                            <div className="progress-header">
                                <span>Spending Utilization</span>

                                <strong style={{
                                    color: statusColor
                                }}>
                                    {summary.hasBudget
                                        ? `${summary.utilization.toFixed(1)}%`
                                        : "N/A"}
                                </strong>
                            </div>

                            <div
                                className="progress-track"
                                role="progressbar"
                                aria-label="Budget utilization"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={progress}
                            >
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${progress}%`,
                                        background: statusColor
                                    }}
                                />
                            </div>

                            <div className="progress-labels">
                                <span>0%</span>
                                <span>50%</span>
                                <span>100%</span>
                            </div>

                            <div
                                className="budget-alert"
                                style={{
                                    color: statusColor,
                                    background: `${statusColor}12`,
                                    borderColor: `${statusColor}35`
                                }}
                                role="status"
                            >
                                <i className={
                                    summary.status === "safe"
                                        ? "fa-solid fa-circle-check"
                                        : summary.status === "not-set"
                                            ? "fa-solid fa-circle-info"
                                            : "fa-solid fa-triangle-exclamation"
                                }></i>

                                <div>
                                    <strong>
                                        {getStatusLabel(summary.status)}
                                    </strong>

                                    <p>{summary.message}</p>
                                </div>
                            </div>

                            <div className="spending-details">

                                <div>
                                    <span>Budget Limit</span>

                                    <strong>
                                        {summary.hasBudget
                                            ? formatCurrency(summary.budget)
                                            : "N/A"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Total Spent</span>

                                    <strong className="red-text">
                                        {formatCurrency(summary.spent)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Remaining</span>

                                    <strong style={{
                                        color: statusColor
                                    }}>
                                        {summary.hasBudget
                                            ? formatCurrency(summary.remaining)
                                            : "N/A"}
                                    </strong>
                                </div>

                            </div>
                        </div>

                    </div>

                    {/* Budget History */}
                    <div className="panel">
                        <div className="history-header">
                            <div>
                                <h2>Budget History</h2>

                                <p className="panel-description">
                                    Manage your monthly spending plans.
                                </p>
                            </div>

                            <span className="record-count">
                                {budgets.length} budgets
                            </span>
                        </div>

                        {budgets.length === 0 ? (
                            <div className="empty-state">
                                <i className="fa-solid fa-wallet"></i>

                                <h3>No budgets created yet</h3>

                                <p>
                                    Create your first monthly budget above.
                                </p>
                            </div>
                        ) : (
                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Month</th>
                                            <th>Budget</th>
                                            <th>Spent</th>
                                            <th>Remaining</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {budgets.map(item => {
                                            const data = budgetSummary(
                                                item.month
                                            );

                                            const color = getStatusColor(
                                                data.status
                                            );

                                            return (
                                                <tr key={item._id}>

                                                    <td>
                                                        <strong>
                                                            {formatMonth(item.month)}
                                                        </strong>
                                                    </td>

                                                    <td>
                                                        {formatCurrency(data.budget)}
                                                    </td>

                                                    <td className="red-text">
                                                        {formatCurrency(data.spent)}
                                                    </td>

                                                    <td style={{ color }}>
                                                        {formatCurrency(data.remaining)}
                                                    </td>

                                                    <td>
                                                        <span
                                                            className="status-tag"
                                                            style={{
                                                                color,
                                                                background: `${color}15`
                                                            }}
                                                        >
                                                            {getStatusLabel(data.status)}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="table-actions">

                                                            <button
                                                                type="button"
                                                                className="edit-btn"
                                                                disabled={loading || saving}
                                                                aria-label={`Edit budget for ${formatMonth(item.month)}`}
                                                                onClick={() => {
                                                                    setMonth(item.month);
                                                                    setAmount(String(item.amount));
                                                                    setError(null);
                                                                    setFormError("");
                                                                    setSuccessMessage("");
                                                                }}
                                                            >
                                                                <i className="fa-solid fa-pen-to-square"></i>
                                                                Edit
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="delete-btn"
                                                                disabled={loading || saving}
                                                                aria-label={`Delete budget for ${formatMonth(item.month)}`}
                                                                onClick={() =>
                                                                    handleDelete(item.month)
                                                                }
                                                            >
                                                                <i className="fa-solid fa-trash"></i>
                                                                Delete
                                                            </button>

                                                        </div>
                                                    </td>

                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}

        </BudgetStyled>
    );
}

const BudgetStyled = styled.div`
    padding: 2rem;
    min-height: 100%;
    background: #F8FAFC;
    color: #0F172A;

    .page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1.5rem;
        margin-bottom: 2rem;

        h1 {
            font-size: 1.9rem;
            font-weight: 700;
        }

        p {
            margin-top: 0.6rem;
            color: #64748B;
            font-size: 0.9rem;
        }
    }

    .month-selector,
    .form-group {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;

        label {
            font-size: 0.85rem;
            font-weight: 600;
            color: #475569;
        }
    }

    input {
        width: 100%;
        box-sizing: border-box;
        padding: 0.85rem;
        border: 1px solid #CBD5E1;
        border-radius: 9px;
        background: #F8FAFC;
        font-family: inherit;
        color: #0F172A;
        outline: none;

        &:focus {
            border-color: #10B981;
            box-shadow: 0 0 0 3px rgba(16,185,129,0.12);
        }
    }

    .summary-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1rem;
        margin-bottom: 1.5rem;
    }

    .summary-card {
        background: white;
        border: 1px solid #E2E8F0;
        border-radius: 15px;
        padding: 1.4rem;
        min-width: 0;

        span {
            display: block;
            color: #64748B;
            font-size: 0.85rem;
            margin-bottom: 0.7rem;
        }

        h2 {
            font-size: clamp(1.2rem, 2vw, 1.75rem);
            overflow-wrap: anywhere;
        }
    }

    .card-icon {
        width: 45px;
        height: 45px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 1rem;
        font-size: 1.2rem;
    }

    .blue {
        background: #DBEAFE;
        color: #2563EB;
    }

    .red {
        background: #FEE2E2;
        color: #DC2626;
    }

    .green {
        background: #DCFCE7;
        color: #059669;
    }

    .purple {
        background: #F3E8FF;
        color: #9333EA;
    }

    .blue-text {
        color: #2563EB;
    }

    .red-text {
        color: #DC2626;
    }

    .budget-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
        gap: 1.5rem;
    }

    .panel {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 16px;
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        box-shadow: 0 3px 12px rgba(15,23,42,0.04);
        min-width: 0;

        h2 {
            font-size: 1.2rem;
            font-weight: 700;
        }
    }

    .panel-description {
        color: #64748B;
        font-size: 0.85rem;
        margin-top: 0.6rem;
        margin-bottom: 1.5rem;
        line-height: 1.6;
    }

    button {
        font-family: inherit;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;

        &:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
    }

    .save-btn {
        width: 100%;
        margin-top: 1.2rem;
        padding: 0.9rem;
        border: none;
        border-radius: 9px;
        background: #047857;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.6rem;

        &:hover:not(:disabled) {
            background: #065F46;
        }
    }

    .budget-tip {
        display: flex;
        align-items: flex-start;
        gap: 0.8rem;
        margin-top: 1.5rem;
        padding: 1rem;
        border-radius: 10px;
        background: #EFF6FF;
        color: #2563EB;

        p {
            font-size: 0.85rem;
            line-height: 1.6;
        }
    }

    .progress-header {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        font-size: 0.9rem;
        margin-bottom: 0.9rem;
    }

    .progress-track {
        width: 100%;
        height: 14px;
        background: #E2E8F0;
        border-radius: 20px;
        overflow: hidden;
    }

    .progress-fill {
        height: 100%;
        border-radius: 20px;
        transition: width 0.4s ease;
    }

    .progress-labels {
        display: flex;
        justify-content: space-between;
        margin-top: 0.6rem;
        font-size: 0.75rem;
        color: #64748B;
    }

    .budget-alert {
        display: flex;
        gap: 0.9rem;
        align-items: flex-start;
        padding: 1rem;
        margin-top: 1.4rem;
        border: 1px solid;
        border-radius: 10px;

        strong {
            font-size: 0.9rem;
        }

        p {
            font-size: 0.8rem;
            margin-top: 0.5rem;
            line-height: 1.5;
        }
    }

    .spending-details {
        margin-top: 1.5rem;

        div {
            display: flex;
            justify-content: space-between;
            gap: 1rem;
            padding: 0.85rem 0;
            border-bottom: 1px solid #E2E8F0;
            font-size: 0.85rem;

            span {
                color: #64748B;
            }
        }
    }

    .history-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
    }

    .record-count {
        padding: 0.5rem 0.8rem;
        border-radius: 8px;
        color: #047857;
        background: #ECFDF5;
        font-size: 0.8rem;
        font-weight: 600;
    }

    .table-wrapper {
        overflow-x: auto;
    }

    table {
        width: 100%;
        min-width: 750px;
        border-collapse: collapse;
        text-align: left;

        th {
            padding: 1rem;
            background: #F1F5F9;
            color: #475569;
            font-size: 0.8rem;
        }

        td {
            padding: 1rem;
            border-bottom: 1px solid #E2E8F0;
            font-size: 0.85rem;
        }

        tbody tr:hover {
            background: #F8FAFC;
        }
    }

    .status-tag {
        padding: 0.4rem 0.7rem;
        border-radius: 6px;
        font-size: 0.75rem;
        font-weight: 600;
        white-space: nowrap;
    }

    .table-actions {
        display: flex;
        gap: 0.5rem;

        button {
            padding: 0.5rem 0.7rem;
            border-radius: 7px;
            font-size: 0.75rem;
            display: flex;
            align-items: center;
            gap: 0.4rem;
        }
    }

    .edit-btn {
        background: #EFF6FF;
        color: #2563EB;
        border: 1px solid #BFDBFE;

        &:hover:not(:disabled) {
            background: #DBEAFE;
        }
    }

    .delete-btn {
        background: #FEF2F2;
        color: #DC2626;
        border: 1px solid #FECACA;

        &:hover:not(:disabled) {
            background: #FECACA;
        }
    }

    .empty-state {
        padding: 3rem 1rem;
        text-align: center;
        color: #64748B;

        i {
            font-size: 2.5rem;
            color: #CBD5E1;
            margin-bottom: 1rem;
        }

        h3 {
            color: #0F172A;
            margin-bottom: 0.6rem;
        }

        p {
            font-size: 0.85rem;
        }
    }

    .error-message,
    .success-message {
        display: flex;
        align-items: center;
        gap: 0.7rem;
        padding: 1rem;
        border-radius: 10px;
        margin-bottom: 1.5rem;
        font-size: 0.85rem;
    }

    .error-message {
        background: #FEF2F2;
        color: #DC2626;
    }

    .success-message {
        background: #ECFDF5;
        color: #047857;
    }

    .loading-message {
        color: #64748B;
        margin-bottom: 1rem;
    }

    @media (max-width: 1200px) {
        .summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .budget-grid {
            grid-template-columns: minmax(0, 1fr);
        }
    }

    @media (max-width: 600px) {
        padding: 1rem;

        .summary-grid {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export default Budget;
