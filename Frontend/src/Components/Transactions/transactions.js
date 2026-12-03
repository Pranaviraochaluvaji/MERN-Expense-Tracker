
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useGlobalContext } from "../../Context/globalContext";
import { formatCurrency } from "../../Utils/formatCurrency";
import { dateFormat } from "../../Utils/dateFormat";

function Transactions() {
    const {
        allTransactions,
        getIncomes,
        getExpenses,
        loading,
        error,
        setError
    } = useGlobalContext();

    const [search, setSearch] = useState("");
    const [type, setType] = useState("all");
    const [category, setCategory] = useState("all");
    const [sortBy, setSortBy] = useState("newest");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    useEffect(() => {
        setError(null);
        getIncomes();
        getExpenses();
    }, []);

    const transactions = allTransactions();

    // Get unique categories
    const categories = [
        ...new Set(
            transactions.map(item => item.category).filter(Boolean)
        )
    ].sort();

    // Convert dates to local YYYY-MM-DD format
    const localDate = value => {
        const d = new Date(value);

        if (isNaN(d.getTime())) return "";

        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    // Search and filter transactions
    const filteredTransactions = transactions
        .filter(item => {
            const query = search.trim().toLowerCase();

            const matchesSearch =
                (item.title || "").toLowerCase().includes(query) ||
                (item.description || "").toLowerCase().includes(query);

            const matchesType =
                type === "all" || item.type === type;

            const matchesCategory =
                category === "all" || item.category === category;

            const itemDate = localDate(item.date);

            const matchesStart =
                !startDate || (itemDate && itemDate >= startDate);

            const matchesEnd =
                !endDate || (itemDate && itemDate <= endDate);

            return (
                matchesSearch &&
                matchesType &&
                matchesCategory &&
                matchesStart &&
                matchesEnd
            );
        })
        .sort((a, b) => {
            switch (sortBy) {
                case "oldest":
                    return new Date(a.date) - new Date(b.date);

                case "highest":
                    return Number(b.amount) - Number(a.amount);

                case "lowest":
                    return Number(a.amount) - Number(b.amount);

                default:
                    return new Date(b.date) - new Date(a.date);
            }
        });

    // Calculate filtered totals
    const filteredIncome = filteredTransactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount), 0);

    const filteredExpenses = filteredTransactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0);

    const filteredBalance = filteredIncome - filteredExpenses;

    const invalidDateRange =
        startDate && endDate && startDate > endDate;

    // Reset all filters
    const resetFilters = () => {
        setSearch("");
        setType("all");
        setCategory("all");
        setSortBy("newest");
        setStartDate("");
        setEndDate("");
    };

    // Safely format CSV cells
    const csvCell = value => {
        let text = String(value ?? "");

        // Protect against spreadsheet formula injection
        if (/^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    };

    // Download filtered transactions as CSV
    const exportCSV = () => {
        const headers = [
            "Title",
            "Type",
            "Category",
            "Amount (INR)",
            "Date",
            "Description"
        ];

        const rows = filteredTransactions.map(item => [
            item.title,
            item.type,
            item.category,
            Number(item.amount),
            localDate(item.date),
            item.description
        ]);

        const csvContent = [headers, ...rows]
            .map(row => row.map(csvCell).join(","))
            .join("\r\n");

        const blob = new Blob(
            ["\uFEFF", csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "SpendWise-Transactions.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <TransactionsStyled>

            <div className="page-header">
                <div>
                    <h1>All Transactions</h1>
                    <p>
                        Search, filter and manage your financial records.
                    </p>
                </div>

                <button
                    className="export-btn"
                    onClick={exportCSV}
                    disabled={
                        loading ||
                        invalidDateRange ||
                        filteredTransactions.length === 0
                    }
                >
                    <i className="fa-solid fa-download"></i>
                    Export CSV
                </button>
            </div>

            {/* Financial Summary */}
            <div className="summary-grid">
                <div className="summary-card income">
                    <span>Filtered Income</span>
                    <h2>{formatCurrency(filteredIncome)}</h2>
                </div>

                <div className="summary-card expense">
                    <span>Filtered Expenses</span>
                    <h2>{formatCurrency(filteredExpenses)}</h2>
                </div>

                <div className="summary-card balance">
                    <span>Filtered Balance</span>
                    <h2>{formatCurrency(filteredBalance)}</h2>
                </div>

                <div className="summary-card">
                    <span>Transactions</span>
                    <h2>{filteredTransactions.length}</h2>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="panel">
                <div className="filter-header">
                    <h2>Search & Filters</h2>

                    <button
                        className="reset-btn"
                        onClick={resetFilters}
                    >
                        <i className="fa-solid fa-rotate"></i>
                        Reset Filters
                    </button>
                </div>

                <div className="search-box">
                    <i className="fa-solid fa-magnifying-glass"></i>

                    <input
                        type="text"
                        aria-label="Search transactions"
                        placeholder="Search by title or description..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="filters-grid">

                    <div className="filter">
                        <label htmlFor="transaction-type">Type</label>

                        <select
                            id="transaction-type"
                            value={type}
                            onChange={e => setType(e.target.value)}
                        >
                            <option value="all">All Types</option>
                            <option value="income">Income</option>
                            <option value="expense">Expense</option>
                        </select>
                    </div>

                    <div className="filter">
                        <label htmlFor="transaction-category">
                            Category
                        </label>

                        <select
                            id="transaction-category"
                            value={category}
                            onChange={e => setCategory(e.target.value)}
                        >
                            <option value="all">
                                All Categories
                            </option>

                            {categories.map(item => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter">
                        <label htmlFor="transaction-sort">Sort By</label>

                        <select
                            id="transaction-sort"
                            value={sortBy}
                            onChange={e => setSortBy(e.target.value)}
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="highest">Highest Amount</option>
                            <option value="lowest">Lowest Amount</option>
                        </select>
                    </div>

                    <div className="filter">
                        <label htmlFor="start-date">From Date</label>

                        <input
                            id="start-date"
                            type="date"
                            value={startDate}
                            onChange={e => setStartDate(e.target.value)}
                        />
                    </div>

                    <div className="filter">
                        <label htmlFor="end-date">To Date</label>

                        <input
                            id="end-date"
                            type="date"
                            value={endDate}
                            onChange={e => setEndDate(e.target.value)}
                        />
                    </div>

                </div>

                {invalidDateRange && (
                    <p className="error-message" role="alert">
                        From Date cannot be later than To Date.
                    </p>
                )}
            </div>

            {/* Transaction Table */}
            <div className="panel">

                <div className="table-header">
                    <h2>Transaction History</h2>

                    <span className="record-count">
                        {filteredTransactions.length} of{" "}
                        {transactions.length} records
                    </span>
                </div>

                {error && (
                    <p className="error-message" role="alert">
                        {error}
                    </p>
                )}

                {loading ? (
                    <div className="empty-state">
                        Loading transactions...
                    </div>
                ) : filteredTransactions.length === 0 ? (
                    <div className="empty-state">
                        <i className="fa-solid fa-magnifying-glass"></i>

                        <h3>No matching transactions</h3>

                        <p>Try changing or resetting your filters.</p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Transaction</th>
                                    <th>Type</th>
                                    <th>Category</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredTransactions.map(item => (
                                    <tr key={`${item.type}-${item._id}`}>

                                        <td>
                                            <strong>{item.title}</strong>

                                            <p className="description">
                                                {item.description}
                                            </p>
                                        </td>

                                        <td>
                                            <span
                                                className={`type-tag ${item.type}`}
                                            >
                                                {item.type}
                                            </span>
                                        </td>

                                        <td className="category">
                                            {item.category}
                                        </td>

                                        <td>
                                            {dateFormat(item.date)}
                                        </td>

                                        <td
                                            className={`amount ${item.type}`}
                                        >
                                            {item.type === "expense"
                                                ? "-"
                                                : "+"}

                                            {formatCurrency(item.amount)}
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>
        </TransactionsStyled>
    );
}

const TransactionsStyled = styled.div`
    padding: 2rem;
    min-height: 100%;
    background: #F8FAFC;
    color: #0F172A;

    .page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
        margin-bottom: 2rem;

        h1 {
            font-size: 1.9rem;
            font-weight: 700;
        }

        p {
            color: #64748B;
            font-size: 0.95rem;
            margin-top: 0.5rem;
        }
    }

    button {
        font-family: inherit;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .export-btn {
        background: #047857;
        color: white;
        border: none;
        border-radius: 10px;
        padding: 0.85rem 1.2rem;
        display: flex;
        align-items: center;
        gap: 0.7rem;

        &:hover {
            background: #065F46;
        }

        &:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
    }

    .summary-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1rem;
        margin-bottom: 1.5rem;
    }

    .summary-card {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 14px;
        padding: 1.3rem;
        min-width: 0;

        span {
            color: #64748B;
            font-size: 0.85rem;
        }

        h2 {
            font-size: clamp(1.2rem, 2vw, 1.8rem);
            margin-top: 0.7rem;
            overflow-wrap: anywhere;
        }
    }

    .summary-card.income h2 {
        color: #059669;
    }

    .summary-card.expense h2 {
        color: #DC2626;
    }

    .summary-card.balance h2 {
        color: #2563EB;
    }

    .panel {
        background: white;
        border: 1px solid #E2E8F0;
        border-radius: 16px;
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        box-shadow: 0 3px 12px rgba(15, 23, 42, 0.04);

        h2 {
            font-size: 1.2rem;
        }
    }

    .filter-header,
    .table-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
        margin-bottom: 1.5rem;
    }

    .reset-btn {
        background: #F1F5F9;
        border: 1px solid #CBD5E1;
        color: #475569;
        padding: 0.6rem 0.9rem;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 0.5rem;

        &:hover {
            background: #E2E8F0;
        }
    }

    .search-box {
        position: relative;
        margin-bottom: 1.5rem;

        i {
            position: absolute;
            left: 1rem;
            top: 50%;
            transform: translateY(-50%);
            color: #64748B;
        }

        input {
            padding-left: 2.7rem;
        }
    }

    input,
    select {
        width: 100%;
        box-sizing: border-box;
        padding: 0.8rem;
        border: 1px solid #CBD5E1;
        border-radius: 9px;
        background: #F8FAFC;
        color: #0F172A;
        font-family: inherit;
        font-size: 0.85rem;
        outline: none;

        &:focus {
            border-color: #10B981;
            box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.12);
        }
    }

    .filters-grid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 1rem;
    }

    .filter {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        min-width: 0;

        label {
            color: #475569;
            font-size: 0.8rem;
            font-weight: 600;
        }

        select {
            text-transform: capitalize;
        }
    }

    .record-count {
        background: #ECFDF5;
        color: #047857;
        padding: 0.5rem 0.8rem;
        border-radius: 8px;
        font-size: 0.8rem;
        font-weight: 600;
    }

    .table-wrapper {
        overflow-x: auto;
    }

    table {
        width: 100%;
        border-collapse: collapse;
        min-width: 650px;
        text-align: left;

        th {
            background: #F1F5F9;
            padding: 1rem;
            color: #475569;
            font-size: 0.8rem;
            font-weight: 600;
        }

        td {
            padding: 1.2rem 1rem;
            border-bottom: 1px solid #E2E8F0;
            font-size: 0.85rem;
        }

        tbody tr:hover {
            background: #F8FAFC;
        }

        .description {
            color: #64748B;
            font-size: 0.75rem;
            margin-top: 0.4rem;
            overflow-wrap: anywhere;
        }

        .category {
            text-transform: capitalize;
        }

        .amount {
            font-weight: 700;
            white-space: nowrap;
        }

        .amount.income {
            color: #059669;
        }

        .amount.expense {
            color: #DC2626;
        }
    }

    .type-tag {
        padding: 0.4rem 0.7rem;
        border-radius: 6px;
        text-transform: capitalize;
        font-size: 0.75rem;
        font-weight: 600;
    }

    .type-tag.income {
        background: #ECFDF5;
        color: #047857;
    }

    .type-tag.expense {
        background: #FEF2F2;
        color: #DC2626;
    }

    .empty-state {
        text-align: center;
        padding: 3rem 1rem;
        color: #64748B;

        i {
            font-size: 2.5rem;
            margin-bottom: 1rem;
            color: #CBD5E1;
        }

        h3 {
            color: #0F172A;
            margin-bottom: 0.6rem;
        }
    }

    .error-message {
        margin-top: 1rem;
        padding: 0.8rem;
        color: #DC2626;
        background: #FEF2F2;
        border-radius: 8px;
        font-size: 0.85rem;
    }

    @media (max-width: 1400px) {
        .filters-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }

    @media (max-width: 768px) {
        padding: 1rem;

        .filters-grid,
        .summary-grid {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export default Transactions;
