
import React, { useState } from "react";
import styled from "styled-components";
import {
    calender, comment, trash, money, freelance,
    stocks, users, bitcoin, card, yt, piggy,
    book, food, medical, tv, takeaway, clothing, circle
} from "../../Utils/icons";

import { dateFormat } from "../../Utils/dateFormat";
import { formatCurrency } from "../../Utils/formatCurrency";
import { useGlobalContext } from "../../Context/globalContext";

function IncomeItem({
    id,
    title,
    amount,
    date,
    category,
    description,
    deleteItem,
    type
}) {
    const {
        updateIncome,
        updateExpense,
        error,
        setError
    } = useGlobalContext();

    const isExpense = type === "expense";

    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [editData, setEditData] = useState({
        title: "",
        amount: "",
        date: "",
        category: "",
        description: ""
    });

    const incomeCategories = [
        "salary",
        "freelancing",
        "investments",
        "stocks",
        "bitcoin",
        "bank",
        "youtube",
        "other"
    ];

    const expenseCategories = [
        "education",
        "groceries",
        "health",
        "subscriptions",
        "takeaways",
        "clothing",
        "travelling",
        "other"
    ];

    const availableCategories = [
        ...new Set([
            ...(isExpense ? expenseCategories : incomeCategories),
            category
        ].filter(Boolean))
    ];

    const categoryIcon = () => {
        switch (category) {
            case "salary": return money;
            case "freelancing": return freelance;
            case "investments": return stocks;
            case "stocks": return users;
            case "bitcoin": return bitcoin;
            case "bank": return card;
            case "youtube": return yt;
            case "other": return piggy;
            default: return money;
        }
    };

    const expenseCatIcon = () => {
        switch (category) {
            case "education": return book;
            case "groceries": return food;
            case "health": return medical;
            case "subscriptions": return tv;
            case "takeaways": return takeaway;
            case "clothing": return clothing;
            case "travelling": return freelance;
            case "other": return circle;
            default: return card;
        }
    };

    // Convert date to YYYY-MM-DD for the date input
    const formatInputDate = (value) => {
        const d = new Date(value);

        if (isNaN(d.getTime())) return "";

        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    // Open edit form with existing transaction data
    const handleEdit = () => {
        setError(null);
        setFormError("");

        setEditData({
            title: title || "",
            amount: amount ?? "",
            date: formatInputDate(date),
            category: category || "",
            description: description || ""
        });

        setIsEditing(true);
    };

    // Handle form input changes
    const handleInput = (e) => {
        const { name, value } = e.target;

        setEditData(prev => ({
            ...prev,
            [name]: value
        }));

        setFormError("");
        setError(null);
    };

    // Cancel editing
    const handleCancel = () => {
        setIsEditing(false);
        setFormError("");
        setError(null);
    };

    // Save updated transaction
    const handleSave = async (e) => {
        e.preventDefault();

        if (saving) return;

        const numericAmount = Number(editData.amount);

        if (
            !editData.title.trim() ||
            !editData.description.trim() ||
            !editData.date ||
            !editData.category
        ) {
            setFormError("All fields are required!");
            return;
        }

        if (
            !Number.isFinite(numericAmount) ||
            numericAmount < 0.01
        ) {
            setFormError("Amount must be at least 0.01!");
            return;
        }

        if (editData.description.trim().length > 200) {
            setFormError(
                "Description cannot exceed 200 characters!"
            );
            return;
        }

        setSaving(true);
        setFormError("");
        setError(null);

        try {
            const payload = {
                ...editData,
                title: editData.title.trim(),
                description: editData.description.trim(),
                amount: numericAmount
            };

            const success = isExpense
                ? await updateExpense(id, payload)
                : await updateIncome(id, payload);

            if (success) {
                setIsEditing(false);
            }

        } finally {
            setSaving(false);
        }
    };

    // Delete transaction with confirmation
    const handleDelete = () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${title}"?`
        );

        if (confirmed) {
            deleteItem(id);
        }
    };

    return (
        <IncomeItemStyled $isExpense={isExpense}>

            <div className="transaction-header">

                <div className="icon">
                    {isExpense
                        ? expenseCatIcon()
                        : categoryIcon()}
                </div>

                <div className="transaction-info">
                    <h3>{title}</h3>

                    <span className="category">
                        {category || "Uncategorized"}
                    </span>
                </div>

                <div className="amount">
                    {isExpense ? "-" : "+"}
                    {formatCurrency(amount)}
                </div>

            </div>

            {isEditing ? (

                <form
                    className="edit-form"
                    onSubmit={handleSave}
                >
                    <h3>
                        Edit {isExpense ? "Expense" : "Income"}
                    </h3>

                    {(formError || error) && (
                        <p className="edit-error" role="alert">
                            {formError || error}
                        </p>
                    )}

                    <div className="form-group">
                        <label htmlFor={`title-${id}`}>
                            Title
                        </label>

                        <input
                            id={`title-${id}`}
                            name="title"
                            type="text"
                            value={editData.title}
                            onChange={handleInput}
                            required
                            disabled={saving}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor={`amount-${id}`}>
                            Amount (₹)
                        </label>

                        <input
                            id={`amount-${id}`}
                            name="amount"
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={editData.amount}
                            onChange={handleInput}
                            required
                            disabled={saving}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor={`date-${id}`}>
                            Date
                        </label>

                        <input
                            id={`date-${id}`}
                            name="date"
                            type="date"
                            value={editData.date}
                            onChange={handleInput}
                            required
                            disabled={saving}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor={`category-${id}`}>
                            Category
                        </label>

                        <select
                            id={`category-${id}`}
                            name="category"
                            value={editData.category}
                            onChange={handleInput}
                            required
                            disabled={saving}
                        >
                            <option value="">
                                Select Category
                            </option>

                            {availableCategories.map(item => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor={`description-${id}`}>
                            Description
                        </label>

                        <textarea
                            id={`description-${id}`}
                            name="description"
                            value={editData.description}
                            onChange={handleInput}
                            maxLength={200}
                            rows={3}
                            required
                            disabled={saving}
                        />

                        <small>
                            {editData.description.length}/200 characters
                        </small>
                    </div>

                    <div className="edit-actions">

                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={handleCancel}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-btn"
                            disabled={saving}
                        >
                            <i className="fa-solid fa-check"></i>

                            {saving
                                ? "Saving..."
                                : "Save Changes"}
                        </button>

                    </div>
                </form>

            ) : (

                <>
                    <div className="transaction-details">

                        <div className="detail">
                            {calender}
                            <span>{dateFormat(date)}</span>
                        </div>

                        {description && (
                            <div className="detail description">
                                {comment}
                                <span>{description}</span>
                            </div>
                        )}

                    </div>

                    <div className="transaction-footer">

                        <span className="transaction-type">
                            {isExpense ? "Expense" : "Income"}
                        </span>

                        <div className="action-buttons">

                            <button
                                type="button"
                                className="edit-btn"
                                onClick={handleEdit}
                                aria-label={`Edit ${title}`}
                            >
                                <i className="fa-solid fa-pen-to-square"></i>
                                Edit
                            </button>

                            <button
                                type="button"
                                className="delete-btn"
                                onClick={handleDelete}
                                aria-label={`Delete ${title}`}
                            >
                                {trash}
                                Delete
                            </button>

                        </div>

                    </div>
                </>

            )}

        </IncomeItemStyled>
    );
}

const IncomeItemStyled = styled.div`
    width: 100%;
    box-sizing: border-box;
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 14px;
    padding: 1.2rem;
    color: #0F172A;
    box-shadow: 0 3px 12px rgba(15, 23, 42, 0.04);
    transition: all 0.2s ease;

    &:hover {
        border-color: #CBD5E1;
        box-shadow: 0 5px 18px rgba(15, 23, 42, 0.07);
    }

    .transaction-header {
        display: flex;
        align-items: center;
        gap: 1rem;
        flex-wrap: wrap;
    }

    .icon {
        width: 48px;
        height: 48px;
        flex-shrink: 0;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;

        background: ${props =>
            props.$isExpense ? "#FEE2E2" : "#DCFCE7"};

        color: ${props =>
            props.$isExpense ? "#DC2626" : "#059669"};

        i {
            font-size: 1.4rem;
            color: inherit;
        }
    }

    .transaction-info {
        flex: 1;
        min-width: 0;

        h3 {
            font-size: 1.05rem;
            font-weight: 700;
            color: #0F172A;
            margin-bottom: 0.35rem;
            overflow-wrap: anywhere;
        }

        .category {
            font-size: 0.8rem;
            color: #64748B;
            text-transform: capitalize;
        }
    }

    .amount {
        font-size: 1.25rem;
        font-weight: 700;
        overflow-wrap: anywhere;

        color: ${props =>
            props.$isExpense ? "#DC2626" : "#059669"};
    }

    .transaction-details {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
        margin-top: 1.2rem;
        padding-bottom: 1rem;

        .detail {
            display: flex;
            align-items: flex-start;
            gap: 0.6rem;
            color: #64748B;
            font-size: 0.85rem;

            i {
                color: #94A3B8;
                flex-shrink: 0;
            }

            span {
                min-width: 0;
                overflow-wrap: anywhere;
            }
        }
    }

    .transaction-footer {
        border-top: 1px solid #E2E8F0;
        padding-top: 1rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 0.75rem;
    }

    .transaction-type {
        padding: 0.4rem 0.75rem;
        border-radius: 6px;
        font-size: 0.75rem;
        font-weight: 600;

        background: ${props =>
            props.$isExpense ? "#FEF2F2" : "#ECFDF5"};

        color: ${props =>
            props.$isExpense ? "#DC2626" : "#047857"};
    }

    .action-buttons,
    .edit-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.6rem;
    }

    button {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        border-radius: 8px;
        padding: 0.6rem 0.9rem;
        font-family: inherit;
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;

        &:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        &:focus-visible {
            outline: 2px solid #2563EB;
            outline-offset: 2px;
        }
    }

    .edit-btn {
        border: 1px solid #BFDBFE;
        background: #EFF6FF;
        color: #2563EB;

        &:hover {
            background: #2563EB;
            border-color: #2563EB;
            color: #FFFFFF;
        }
    }

    .delete-btn {
        border: 1px solid #FECACA;
        background: #FEF2F2;
        color: #DC2626;

        &:hover {
            background: #DC2626;
            border-color: #DC2626;
            color: #FFFFFF;
        }
    }

    .edit-form {
        margin-top: 1.5rem;
        border-top: 1px solid #E2E8F0;
        padding-top: 1.2rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;

        h3 {
            font-size: 1.1rem;
            color: #0F172A;
        }
    }

    .form-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;

        label {
            font-size: 0.85rem;
            font-weight: 600;
            color: #475569;
        }

        input,
        select,
        textarea {
            box-sizing: border-box;
            width: 100%;
            padding: 0.8rem;
            border: 1px solid #CBD5E1;
            border-radius: 8px;
            background: #F8FAFC;
            color: #0F172A;
            font-family: inherit;
            font-size: 0.9rem;
            outline: none;

            &:focus {
                border-color: #10B981;
                box-shadow: 0 0 0 3px rgba(16,185,129,0.12);
            }
        }

        select {
            text-transform: capitalize;
        }

        textarea {
            resize: vertical;
        }

        small {
            color: #64748B;
            font-size: 0.75rem;
            text-align: right;
        }
    }

    .edit-actions {
        justify-content: flex-end;
        margin-top: 0.5rem;
    }

    .cancel-btn {
        border: 1px solid #CBD5E1;
        background: #F1F5F9;
        color: #475569;

        &:hover:not(:disabled) {
            background: #E2E8F0;
        }
    }

    .save-btn {
        border: 1px solid #047857;
        background: #047857;
        color: #FFFFFF;

        &:hover:not(:disabled) {
            background: #065F46;
        }
    }

    .edit-error {
        padding: 0.8rem;
        background: #FEF2F2;
        color: #DC2626;
        border-radius: 8px;
        font-size: 0.85rem;
    }

    @media (max-width: 600px) {
        .amount {
            width: 100%;
            padding-top: 0.5rem;
        }

        .transaction-header {
            gap: 0.75rem;
        }
    }
`;

export default IncomeItem;
