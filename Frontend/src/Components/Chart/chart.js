
import React from "react";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
} from "chart.js";

import { Line } from "react-chartjs-2";
import styled from "styled-components";

import { useGlobalContext } from "../../Context/globalContext";
import { formatCurrency } from "../../Utils/formatCurrency";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

function Chart() {

    const { incomes, expenses } = useGlobalContext();

    // Convert transaction date into YYYY-MM-DD
    const getDateKey = (value) => {
        const date = new Date(value);

        if (isNaN(date.getTime())) {
            return "";
        }

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    // Aggregate transactions by date
    const incomeByDate = Object.create(null);
    const expensesByDate = Object.create(null);

    incomes.forEach(item => {
        const date = getDateKey(item.date);

        if (!date) return;

        incomeByDate[date] =
            (incomeByDate[date] || 0) +
            Number(item.amount);
    });

    expenses.forEach(item => {
        const date = getDateKey(item.date);

        if (!date) return;

        expensesByDate[date] =
            (expensesByDate[date] || 0) +
            Number(item.amount);
    });

    // Combine all income and expense dates
    const allDates = [
        ...new Set([
            ...Object.keys(incomeByDate),
            ...Object.keys(expensesByDate)
        ])
    ].sort();

    // Display dates without unnecessary timestamps
    const formatChartDate = (value) => {
        return new Date(`${value}T00:00:00`)
            .toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });
    };

    const data = {
        labels: allDates.map(formatChartDate),

        datasets: [
            {
                label: "Income",

                data: allDates.map(
                    date => incomeByDate[date] || 0
                ),

                borderColor: "#10B981",
                backgroundColor: "#10B981",
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 7,
                tension: 0
            },

            {
                label: "Expenses",

                data: allDates.map(
                    date => expensesByDate[date] || 0
                ),

                borderColor: "#EF4444",
                backgroundColor: "#EF4444",
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 7,
                tension: 0
            }
        ]
    };

    const options = {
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
                    usePointStyle: true,
                    padding: 20,
                    color: "#475569",

                    font: {
                        size: 12
                    }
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
            x: {
                grid: {
                    display: false
                },

                ticks: {
                    color: "#64748B",
                    maxTicksLimit: 8
                }
            },

            y: {
                beginAtZero: true,

                grid: {
                    color: "#E2E8F0"
                },

                ticks: {
                    color: "#64748B",

                    callback: value =>
                        formatCurrency(value)
                }
            }
        }
    };

    return (
        <ChartStyled>

            {allDates.length === 0 ? (

                <div className="empty-state">

                    <i className="fa-solid fa-chart-line"></i>

                    <h3>No transaction data</h3>

                    <p>
                        Add income or expenses to view
                        your financial trends.
                    </p>

                </div>

            ) : (

                <div className="chart-container">

                    <Line
                        data={data}
                        options={options}
                    />

                </div>

            )}

        </ChartStyled>
    );
}

const ChartStyled = styled.div`

    width: 100%;
    min-width: 0;
    background: #FFFFFF;
    padding: 0.5rem;
    box-sizing: border-box;

    .chart-container {
        position: relative;
        width: 100%;
        height: 340px;
    }

    .empty-state {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        min-height: 300px;
        text-align: center;
        color: #64748B;
        gap: 1rem;

        i {
            font-size: 3rem;
            color: #CBD5E1;
        }

        h3 {
            font-size: 1rem;
            color: #0F172A;
        }

        p {
            font-size: 0.85rem;
        }
    }

    @media (max-width: 600px) {
        .chart-container {
            height: 260px;
        }
    }
`;

export default Chart;
