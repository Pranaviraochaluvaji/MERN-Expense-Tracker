
import React, { useState } from "react";
import styled from "styled-components";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useGlobalContext } from "../../Context/globalContext";

function Form() {
    const { addIncome, error, setError } = useGlobalContext();

    const [inputState, setInputState] = useState({
        title: "",
        amount: "",
        date: null,
        category: "",
        description: "",
    });

    const [formError, setFormError] = useState("");

    const { title, amount, date, category, description } = inputState;

    const handleInput = name => e => {
        setInputState(prev => ({
            ...prev,
            [name]: e.target.value
        }));

        setError("");
        setFormError("");
    };

    const handleSubmit = async e => {
        e.preventDefault();

        // Input validation
        if (!title.trim()) {
            setFormError("Please enter an income title.");
            return;
        }

        if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            setFormError("Please enter an amount greater than zero.");
            return;
        }

        if (!date || isNaN(date.getTime())) {
            setFormError("Please select a valid date.");
            return;
        }

        if (!category) {
            setFormError("Please select an income category.");
            return;
        }

        if (!description.trim()) {
            setFormError("Please enter a description.");
            return;
        }

        setFormError("");

                const success = await addIncome({
            ...inputState,
            title: title.trim(),
            amount: Number(amount),
            description: description.trim()
        });

        if (success) {
            setInputState({
                title: "",
                amount: "",
                date: null,
                category: "",
                description: "",
            });
        }
    };

    return (
        <FormStyled onSubmit={handleSubmit} noValidate>

            {(formError || error) && (
                <div className="error-message" role="alert">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    {formError || error}
                </div>
            )}

            {/* Income Title */}
            <div className="input-control">
                <label htmlFor="title">
                    Income Title <span>*</span>
                </label>

                <input
                    id="title"
                    type="text"
                    name="title"
                    value={title}
                    placeholder="e.g. Monthly Salary"
                    onChange={handleInput("title")}
                    required
                />
            </div>

            {/* Amount */}
            <div className="input-control">
                <label htmlFor="amount">
                    Amount (₹) <span>*</span>
                </label>

                <div className="amount-input">
                    <span className="currency-symbol">₹</span>

                    <input
                        id="amount"
                        type="number"
                        name="amount"
                        value={amount}
                        placeholder="Enter amount"
                        min="0.01"
                        step="0.01"
                        onChange={handleInput("amount")}
                        required
                    />
                </div>
            </div>

            {/* Transaction Date */}
            <div className="input-control">
                <label htmlFor="date">
                    Transaction Date <span>*</span>
                </label>

                <DatePicker
                    id="date"
                    selected={date}
                    placeholderText="DD/MM/YYYY"
                    dateFormat="dd/MM/yyyy"
                    onChange={selectedDate => {
                        setInputState(prev => ({
                            ...prev,
                            date: selectedDate
                        }));

                        setFormError("");
                        setError("");
                    }}
                    required
                />
            </div>

            {/* Category */}
            <div className="input-control">
                <label htmlFor="category">
                    Category <span>*</span>
                </label>

                <select
                    id="category"
                    name="category"
                    value={category}
                    onChange={handleInput("category")}
                    required
                >
                    <option value="" disabled>
                        Select income category
                    </option>

                    <option value="salary">Salary</option>
                    <option value="freelancing">Freelancing</option>
                    <option value="investments">Investments</option>
                    <option value="stocks">Stocks</option>
                    <option value="bitcoin">Bitcoin</option>
                    <option value="bank">Bank Transfer</option>
                    <option value="youtube">YouTube</option>
                    <option value="other">Other</option>
                </select>
            </div>

            {/* Description */}
            <div className="input-control">
                <label htmlFor="description">
                    Description <span>*</span>
                </label>

                <textarea
                    id="description"
                    name="description"
                    value={description}
                    placeholder="Enter income description..."
                    rows="4"
                    onChange={handleInput("description")}
                    required
                />
            </div>

            {/* Submit Button */}
            <button type="submit" className="submit-btn">
                <i className="fa-solid fa-plus"></i>
                Add Income
            </button>

        </FormStyled>
    );
}

const FormStyled = styled.form`
    display: flex;
    flex-direction: column;
    gap: 1.3rem;

    .input-control {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        min-width: 0;
    }

    label {
        font-size: 0.85rem;
        font-weight: 600;
        color: #334155;

        span {
            color: #DC2626;
        }
    }

    input,
    textarea,
    select {
        width: 100%;
        box-sizing: border-box;
        font-family: inherit;
        font-size: 0.9rem;
        padding: 0.85rem 1rem;
        border: 1px solid #CBD5E1;
        border-radius: 10px;
        background: #F8FAFC;
        color: #0F172A;
        outline: none;
        transition: all 0.2s ease;

        &::placeholder {
            color: #94A3B8;
        }

        &:focus {
            background: #FFFFFF;
            border-color: #10B981;
            box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.12);
        }
    }

    textarea {
        resize: vertical;
        min-height: 100px;
    }

    select {
        cursor: pointer;
    }

    .amount-input {
        position: relative;

        .currency-symbol {
            position: absolute;
            left: 1rem;
            top: 50%;
            transform: translateY(-50%);
            color: #64748B;
            font-weight: 600;
        }

        input {
            padding-left: 2rem;
        }
    }

    .react-datepicker-wrapper,
    .react-datepicker__input-container {
        width: 100%;
    }

    .react-datepicker-popper {
        z-index: 100;
    }

    .submit-btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.7rem;
        background: #047857;
        color: #FFFFFF;
        border: none;
        border-radius: 10px;
        padding: 0.95rem;
        font-family: inherit;
        font-size: 0.95rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
            background: #065F46;
        }

        &:active {
            transform: scale(0.98);
        }

        &:focus-visible {
            outline: 2px solid #10B981;
            outline-offset: 3px;
        }
    }

    .error-message {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        background: #FEF2F2;
        color: #DC2626;
        border: 1px solid #FECACA;
        border-radius: 8px;
        padding: 0.9rem;
        font-size: 0.85rem;
    }
`;

export default Form;
