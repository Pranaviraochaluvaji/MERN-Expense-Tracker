
import React, { useState } from "react";
import axios from "axios";
import { AuthStyled } from "./Login";

const BASE_URL =
    process.env.REACT_APP_API_URL ||
    "http://localhost:5000/api/v1/";

function ResetPassword({ token, onBack, onSuccess }) {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!/^[a-f0-9]{64}$/.test(token || "")) {
            setError("Invalid password reset link.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (new TextEncoder().encode(password).length > 72) {
            setError("Password must not exceed 72 bytes.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            const response = await axios.post(
                `${BASE_URL}auth/reset-password`,
                { token, password },
                { timeout: 15000 }
            );

            setPassword("");
            setConfirmPassword("");
            setSuccess(response.data.message);
            onSuccess();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reset password. Please try again."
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

                <h1>Reset your password</h1>

                <p className="subtitle">
                    Create a new password for your account.
                </p>

                {error && (
                    <div className="error" role="alert">
                        {error}
                    </div>
                )}

                {success ? (
                    <>
                        <div
                            role="status"
                            style={{
                                background: "#ECFDF5",
                                color: "#047857",
                                padding: "1rem",
                                borderRadius: "10px"
                            }}
                        >
                            {success}
                        </div>

                        <button
                            type="button"
                            className="submit-btn"
                            style={{ width: "100%" }}
                            onClick={onBack}
                        >
                            Continue to Sign In
                        </button>
                    </>
                ) : (
                    <form onSubmit={handleSubmit}>

                        <label htmlFor="new-password">
                            New password
                        </label>

                        <input
                            id="new-password"
                            type="password"
                            placeholder="Minimum 8 characters"
                            value={password}
                            autoComplete="new-password"
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <label htmlFor="confirm-new-password">
                            Confirm new password
                        </label>

                        <input
                            id="confirm-new-password"
                            type="password"
                            placeholder="Re-enter new password"
                            value={confirmPassword}
                            autoComplete="new-password"
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />

                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Resetting password..."
                                : "Reset Password"}
                        </button>
                    </form>
                )}

                {!success && (
                    <p className="switch-text">
                        <button
                            type="button"
                            onClick={onBack}
                            disabled={submitting}
                        >
                            ← Back to Sign In
                        </button>
                    </p>
                )}

                <div className="security">
                    <i className="fa-solid fa-lock"></i>
                    Your finances. Your privacy.
                </div>

            </div>
        </AuthStyled>
    );
}

export default ResetPassword;
