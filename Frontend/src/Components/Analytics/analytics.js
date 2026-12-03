
import React, { useEffect, useState } from "react";
import styled from "styled-components";

import {
    Chart as ChartJS,
    ArcElement,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Tooltip,
    Legend
} from "chart.js";

import { Doughnut, Bar, Line } from "react-chartjs-2";

import { useGlobalContext } from "../../Context/globalContext";
import { formatCurrency } from "../../Utils/formatCurrency";

ChartJS.register(
    ArcElement,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Tooltip,
    Legend
);

const COLORS = [
    "#10B981",
    "#6366F1",
    "#F59E0B",
    "#EC4899",
    "#06B6D4",
    "#8B5CF6",
    "#EF4444",
    "#84CC16",
    "#64748B"
];

function Analytics() {

    const {
        incomes,
        expenses,
        getIncomes,
        getExpenses,
        getBudgets,
        getMonthKey,
        monthlyIncome,
        monthlyExpenses,
        budgetSummary,
        loading,
        error,
        setError
    } = useGlobalContext();

    const [month, setMonth] = useState(getMonthKey());
    const [loadFailed, setLoadFailed] = useState(false);

    const loadData = async () => {
        setError(null);
        setLoadFailed(false);

        const results = await Promise.all([
            getIncomes(),
            getExpenses(),
            getBudgets()
        ]);

        setLoadFailed(results.some(result => !result));
    };

    useEffect(() => {
        loadData();
    }, []);

    // Format selected month
    const formattedMonth = new Date(
        `${month}-01T00:00:00`
    ).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });

    // Monthly financial calculations
    const income = monthlyIncome(month);
    const spent = monthlyExpenses(month);
    const balance = income - spent;

    const savingsRate = income > 0
        ? (balance / income) * 100
        : null;

    const budget = budgetSummary(month);

    // Filter transactions by selected month
    const selectedExpenses = expenses.filter(
        item => getMonthKey(item.date) === month
    );

    const selectedIncomes = incomes.filter(
        item => getMonthKey(item.date) === month
    );

    // Category-wise expense calculation
    const categoryTotals = selectedExpenses.reduce(
        (result, item) => {

            const category = item.category || "other";

            result[category] =
                (result[category] || 0) +
                Number(item.amount);

            return result;
        },
        Object.create(null)
    );

    const categories = Object.entries(categoryTotals)
        .map(([name, amount]) => ({
            name,
            amount,
            percentage: spent > 0
                ? (amount / spent) * 100
                : 0
        }))
        .sort((a, b) => b.amount - a.amount);

    const highestCategory = categories[0] || null;

    // Calculate number of days in selected month
    const [year, monthNumber] = month
        .split("-")
        .map(Number);

    const daysInMonth = new Date(
        year,
        monthNumber,
        0
    ).getDate();

    const today = new Date();
    const currentMonth = getMonthKey(today);

    const elapsedDays =
        month === currentMonth
            ? today.getDate()
            : month < currentMonth
                ? daysInMonth
                : 0;

    const averageDailySpending = elapsedDays > 0
        ? spent / elapsedDays
        : null;

    // Expense distribution chart
    const doughnutData = {
        labels: categories.map(item => item.name),

        datasets: [
            {
                data: categories.map(item => item.amount),

                backgroundColor: categories.map(
                    (_, index) => COLORS[index % COLORS.length]
                ),

                borderColor: "#FFFFFF",
                borderWidth: 3,
                hoverOffset: 8
            }
        ]
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",

        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    usePointStyle: true,
                    padding: 18
                }
            },

            tooltip: {
                callbacks: {
                    label: context =>
                        `${context.label}: ${
                            formatCurrency(context.raw)
                        }`
                }
            }
        }
    };

    // Income versus expenses chart
    const barData = {
        labels: ["Income", "Expenses", "Net Balance"],

        datasets: [
            {
                label: "Amount",

                data: [
                    income,
                    spent,
                    balance
                ],

                backgroundColor: [
                    "#10B981",
                    "#EF4444",
                    balance >= 0
                        ? "#3B82F6"
                        : "#F97316"
                ],

                borderRadius: 8,
                maxBarThickness: 75
            }
        ]
    };

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                display: false
            },

            tooltip: {
                callbacks: {
                    label: context =>
                        formatCurrency(context.raw)
                }
            }
        },

        scales: {
            y: {
                beginAtZero: true,

                ticks: {
                    callback: value =>
                        formatCurrency(value)
                }
            },

            x: {
                grid: {
                    display: false
                }
            }
        }
    };

    // Aggregate transactions by day
    const dailyIncome = Array(daysInMonth).fill(0);
    const dailyExpenses = Array(daysInMonth).fill(0);

    selectedIncomes.forEach(item => {
        const day = new Date(item.date).getDate();

        if (day >= 1 && day <= daysInMonth) {
            dailyIncome[day - 1] += Number(item.amount);
        }
    });

    selectedExpenses.forEach(item => {
        const day = new Date(item.date).getDate();

        if (day >= 1 && day <= daysInMonth) {
            dailyExpenses[day - 1] += Number(item.amount);
        }
    });

    // Chronological daily spending trends
    const trendData = {
        labels: Array.from(
            { length: daysInMonth },
            (_, index) => String(index + 1)
        ),

        datasets: [
            {
                label: "Income",
                data: dailyIncome,
                borderColor: "#10B981",
                backgroundColor: "#10B981",
                tension: 0,
                pointRadius: 3
            },

            {
                label: "Expenses",
                data: dailyExpenses,
                borderColor: "#EF4444",
                backgroundColor: "#EF4444",
                tension: 0,
                pointRadius: 3
            }
        ]
    };

    const trendOptions = {
        responsive: true,
        maintainAspectRatio: false,

        interaction: {
            mode: "index",
            intersect: false
        },

        plugins: {
            legend: {
                position: "top",

                labels: {
                    usePointStyle: true
                }
            },

            tooltip: {
                callbacks: {
                    label: context =>
                        `${context.dataset.label}: ${
                            formatCurrency(context.raw)
                        }`
                }
            }
        },

        scales: {
            y: {
                beginAtZero: true,

                ticks: {
                    callback: value =>
                        formatCurrency(value)
                }
            },

            x: {
                title: {
                    display: true,
                    text: "Day of the Month"
                },

                grid: {
                    display: false
                }
            }
        }
    };

    // Generate rule-based financial insights
    const insights = [];

    if (highestCategory) {
        insights.push({
            icon: "fa-chart-pie",
            color: "#6366F1",

            message:
                `${highestCategory.name} accounts for ` +
                `${highestCategory.percentage.toFixed(1)}% ` +
                `of your monthly expenses.`
        });
    }

    if (income > 0) {
        insights.push({
            icon: "fa-piggy-bank",

            color: balance >= 0
                ? "#059669"
                : "#DC2626",

            message: balance >= 0
                ? `You have saved ${savingsRate.toFixed(1)}% of your monthly income.`
                : "Your monthly expenses exceed your recorded income."
        });
    } else if (spent > 0) {
        insights.push({
            icon: "fa-circle-info",
            color: "#D97706",

            message:
                "Expenses have been recorded, but no income is recorded for this month."
        });
    }

    if (budget.hasBudget) {
        insights.push({
            icon: "fa-wallet",

            color: budget.utilization >= 100
                ? "#DC2626"
                : budget.utilization >= 80
                    ? "#D97706"
                    : "#059669",

            message:
                `You have utilized ${
                    budget.utilization.toFixed(1)
                }% of your ${
                    formatCurrency(budget.budget)
                } monthly budget.`
        });
    } else {
        insights.push({
            icon: "fa-wallet",
            color: "#2563EB",

            message:
                "No budget is configured for this month. Set a monthly budget to monitor spending limits."
        });
    }

    if (selectedExpenses.length > 0) {
        insights.push({
            icon: "fa-receipt",
            color: "#0891B2",

            message:
                `Your average expense transaction is ${
                    formatCurrency(
                        spent / selectedExpenses.length
                    )
                }.`
        });
    }

    return (
        <AnalyticsStyled>

            <div className="page-header">
                <div>
                    <h1>Financial Analytics</h1>

                    <p>
                        Understand your spending patterns
                        and financial performance.
                    </p>
                </div>

                <div className="month-selector">

                    <label htmlFor="analytics-month">
                        Select Month
                    </label>

                    <input
                        id="analytics-month"
                        type="month"
                        value={month}
                        disabled={loading}
                        onChange={e => {
                            if (e.target.value) {
                                setMonth(e.target.value);
                            }
                        }}
                    />

                </div>
            </div>

            {error && (
                <div className="error-message" role="alert">
                    {error}
                </div>
            )}

            {loading ? (

                <div className="panel">
                    Loading financial analytics...
                </div>

            ) : loadFailed ? (

                <div className="panel">

                    <p>Unable to load financial data.</p>

                    <button
                        className="retry-btn"
                        onClick={loadData}
                    >
                        Retry
                    </button>

                </div>

            ) : (

                <>
                    {/* Summary Cards */}

                    <div className="summary-grid">

                        {[
                            {
                                label: "Monthly Income",
                                value: formatCurrency(income),
                                icon: "fa-arrow-trend-up",
                                color: "#059669"
                            },
                            {
                                label: "Monthly Expenses",
                                value: formatCurrency(spent),
                                icon: "fa-credit-card",
                                color: "#DC2626"
                            },
                            {
                                label: "Net Balance",
                                value: formatCurrency(balance),
                                icon: "fa-wallet",
                                color: balance >= 0
                                    ? "#2563EB"
                                    : "#DC2626"
                            },
                            {
                                label: "Savings Rate",
                                value: savingsRate !== null
                                    ? `${savingsRate.toFixed(1)}%`
                                    : "N/A",
                                icon: "fa-piggy-bank",
                                color: balance >= 0
                                    ? "#059669"
                                    : "#DC2626"
                            },
                            {
                                label: "Highest Spending Category",
                                value: highestCategory
                                    ? highestCategory.name
                                    : "N/A",
                                icon: "fa-chart-pie",
                                color: "#7C3AED"
                            },
                            {
                                label: "Average Daily Spending",
                                value: averageDailySpending !== null
                                    ? formatCurrency(averageDailySpending)
                                    : "N/A",
                                icon: "fa-calendar-days",
                                color: "#0891B2"
                            }
                        ].map(item => (

                            <div
                                className="summary-card"
                                key={item.label}
                            >
                                <div
                                    className="card-icon"
                                    style={{
                                        color: item.color,
                                        background: `${item.color}15`
                                    }}
                                >
                                    <i className={
                                        `fa-solid ${item.icon}`
                                    }></i>
                                </div>

                                <span>{item.label}</span>

                                <h2 style={{
                                    color: item.color
                                }}>
                                    {item.value}
                                </h2>

                            </div>
                        ))}

                    </div>

                    {/* Charts */}

                    <div className="charts-grid">

                        <div className="panel">

                            <h2>Expense Distribution</h2>

                            <p className="panel-description">
                                Category-wise spending for {formattedMonth}
                            </p>

                            {categories.length > 0 ? (

                                <div className="chart-container">

                                    <Doughnut
                                        data={doughnutData}
                                        options={doughnutOptions}
                                    />

                                </div>

                            ) : (

                                <div className="empty-state">

                                    <i className="fa-solid fa-chart-pie"></i>

                                    <h3>No expense data</h3>

                                    <p>
                                        No expenses recorded for this month.
                                    </p>

                                </div>

                            )}

                        </div>

                        <div className="panel">

                            <h2>Income vs Expenses</h2>

                            <p className="panel-description">
                                Monthly financial comparison
                            </p>

                            <div className="chart-container">

                                <Bar
                                    data={barData}
                                    options={barOptions}
                                />

                            </div>

                        </div>

                    </div>

                    {/* Spending Trends */}

                    <div className="panel">

                        <h2>Daily Financial Trends</h2>

                        <p className="panel-description">
                            Daily income and expenses for {formattedMonth}
                        </p>

                        <div className="trend-chart">

                            <Line
                                data={trendData}
                                options={trendOptions}
                            />

                        </div>

                    </div>

                    <div className="details-grid">

                        {/* Category Breakdown */}

                        <div className="panel">

                            <h2>Category Breakdown</h2>

                            <p className="panel-description">
                                Where your money goes
                            </p>

                            {categories.length === 0 ? (

                                <p className="muted">
                                    No categories to display.
                                </p>

                            ) : (

                                categories.map((item, index) => (

                                    <div
                                        className="category-item"
                                        key={item.name}
                                    >

                                        <div className="category-header">

                                            <div className="category-name">

                                                <span
                                                    className="color-dot"
                                                    style={{
                                                        background:
                                                            COLORS[index % COLORS.length]
                                                    }}
                                                />

                                                <strong>{item.name}</strong>

                                            </div>

                                            <strong>
                                                {formatCurrency(item.amount)}
                                            </strong>

                                        </div>

                                        <div className="category-progress">

                                            <div style={{
                                                width: `${item.percentage}%`,
                                                background:
                                                    COLORS[index % COLORS.length]
                                            }}/>

                                        </div>

                                        <div className="category-percentage">

                                            {item.percentage.toFixed(1)}%

                                        </div>

                                    </div>

                                ))

                            )}

                        </div>

                        {/* Smart Insights */}

                        <div className="panel">

                            <h2>Smart Spending Insights</h2>

                            <p className="panel-description">
                                Automated observations based on your records
                            </p>

                            {insights.map((item, index) => (

                                <div
                                    className="insight"
                                    key={index}
                                >

                                    <div
                                        className="insight-icon"
                                        style={{
                                            color: item.color,
                                            background: `${item.color}15`
                                        }}
                                    >

                                        <i className={
                                            `fa-solid ${item.icon}`
                                        }></i>

                                    </div>

                                    <p>{item.message}</p>

                                </div>

                            ))}

                        </div>

                    </div>

                </>

            )}

        </AnalyticsStyled>
    );
}

const AnalyticsStyled = styled.div`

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

    .month-selector {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;

        label {
            font-size: 0.85rem;
            font-weight: 600;
            color: #475569;
        }

        input {
            padding: 0.8rem;
            border: 1px solid #CBD5E1;
            border-radius: 9px;
            background: #FFFFFF;
            color: #0F172A;
            font-family: inherit;
        }
    }

    .summary-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem;
        margin-bottom: 1.5rem;
    }

    .summary-card {
        background: #FFFFFF;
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
            font-size: clamp(1.2rem, 2vw, 1.8rem);
            text-transform: capitalize;
            overflow-wrap: anywhere;
        }
    }

    .card-icon {
        width: 44px;
        height: 44px;
        border-radius: 11px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 1rem;
        font-size: 1.2rem;
    }

    .charts-grid,
    .details-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.5rem;
    }

    .panel {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 16px;
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        min-width: 0;
        box-shadow: 0 3px 12px rgba(15,23,42,0.04);

        h2 {
            font-size: 1.2rem;
            font-weight: 700;
        }
    }

    .panel-description {
        color: #64748B;
        font-size: 0.85rem;
        margin: 0.6rem 0 1.5rem;
    }

    .chart-container {
        position: relative;
        height: 300px;
        width: 100%;
    }

    .trend-chart {
        position: relative;
        height: 320px;
        width: 100%;
    }

    .category-item {
        margin-bottom: 1.5rem;
    }

    .category-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
        font-size: 0.85rem;
        margin-bottom: 0.75rem;
    }

    .category-name {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        text-transform: capitalize;
    }

    .color-dot {
        width: 10px;
        height: 10px;
        border-radius: 4px;
        flex-shrink: 0;
    }

    .category-progress {
        height: 10px;
        background: #F1F5F9;
        border-radius: 20px;
        overflow: hidden;

        div {
            height: 100%;
            border-radius: 20px;
            transition: width 0.4s ease;
        }
    }

    .category-percentage {
        text-align: right;
        font-size: 0.75rem;
        color: #64748B;
        margin-top: 0.5rem;
    }

    .insight {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem 0;
        border-bottom: 1px solid #E2E8F0;

        p {
            font-size: 0.85rem;
            color: #475569;
            line-height: 1.6;
        }

        &:last-child {
            border-bottom: none;
        }
    }

    .insight-icon {
        width: 42px;
        height: 42px;
        flex-shrink: 0;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.1rem;
    }

    .empty-state {
        text-align: center;
        padding: 4rem 1rem;
        color: #64748B;

        i {
            font-size: 3rem;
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

    .muted {
        color: #64748B;
        font-size: 0.85rem;
    }

    .error-message {
        background: #FEF2F2;
        color: #DC2626;
        padding: 1rem;
        border-radius: 9px;
        margin-bottom: 1rem;
    }

    .retry-btn {
        margin-top: 1rem;
        padding: 0.8rem 1.2rem;
        background: #047857;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
    }

    @media (max-width: 1200px) {

        .summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .charts-grid,
        .details-grid {
            grid-template-columns: minmax(0, 1fr);
        }
    }

    @media (max-width: 600px) {

        padding: 1rem;

        .summary-grid {
            grid-template-columns: minmax(0, 1fr);
        }

        .chart-container,
        .trend-chart {
            height: 260px;
        }
    }
`;

export default Analytics;
