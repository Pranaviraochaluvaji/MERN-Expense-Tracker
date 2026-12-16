
import React, { useState } from "react";
import axios from "axios";
import { AuthStyled } from "./Login";

const BASE_URL =
    process.env.REACT_APP_API_URL ||
    "http://localhost:5000/api/v1/";

function ForgotPassword({ onBack }) {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setSubmitting(true);

        try {
            const response = await axios.post(
                `${BASE_URL}auth/forgot-password`,
                { email: email.trim() },
                { timeout: 30000 }
            );

            setSuccess(response.data.message);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to send reset link. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthStyled>
            <div className="auth-card">

                <div className="brand">
                    <div className="logo">
                        <i className="fa-solid fa-wallet"></i>
                    </div>
                    <h2>SpendWise</h2>
                </div>

                <h1>Forgot password?</h1>

                <p className="subtitle">
                    Enter your registered email address
                    to receive a password reset link.
                </p>

                {error && (
                    <div className="error" role="alert">
                        {error}
                    </div>
                )}

                {success && (
                    <div
                        role="status"
                        style={{
                            background: "#ECFDF5",
                            color: "#047857",
                            padding: "1rem",
                            borderRadius: "10px",
                            marginBottom: "1rem"
                        }}
                    >
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <label htmlFor="reset-email">
                        Email address
                    </label>

                    <input
                        id="reset-email"
                        type="email"
                        placeholder="Enter registered email"
                        value={email}
                        autoComplete="email"
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <button
                        type="submit"
                        className="submit-btn"
                        disabled={submitting || Boolean(success)}
                    >
                        {submitting
                            ? "Sending reset link..."
                            : "Send Reset Link"}
                    </button>
                </form>

                <p className="switch-text">
                    <button
                        type="button"
                        onClick={onBack}
                        disabled={submitting}
                    >
                        ← Back to Sign In
                    </button>
                </p>

                <div className="security">
                    <i className="fa-solid fa-lock"></i>
                    Reset links expire in 15 minutes.
                </div>

            </div>
        </AuthStyled>
    );
}

export default ForgotPassword;
