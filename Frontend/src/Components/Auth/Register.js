
import React, { useState } from "react";
import { useAuth } from "../../Context/authContext";
import { AuthStyled } from "./Login";

function Register({ onSwitch }) {
    const { register, error, setError } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (name.trim().length < 2) {
            setError("Name must contain at least 2 characters.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (new TextEncoder().encode(password).length > 72) {
            setError("Password exceeds the supported length.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            await register({
                name: name.trim(),
                email: email.trim(),
                password
            });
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

                <h1>Create your account</h1>

                <p className="subtitle">
                    Start your journey towards smarter finances.
                </p>

                {error && (
                    <div className="error" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <label htmlFor="register-name">
                        Full name
                    </label>
                    <input
                        id="register-name"
                        type="text"
                        placeholder="Enter your name"
                        value={name}
                        maxLength={50}
                        autoComplete="name"
                        onChange={(e) => setName(e.target.value)}
                        required
                    />

                    <label htmlFor="register-email">
                        Email address
                    </label>
                    <input
                        id="register-email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        autoComplete="email"
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="register-password">
                        Password
                    </label>
                    <input
                        id="register-password"
                        type="password"
                        placeholder="Minimum 8 characters"
                        value={password}
                        autoComplete="new-password"
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <label htmlFor="confirm-password">
                        Confirm password
                    </label>
                    <input
                        id="confirm-password"
                        type="password"
                        placeholder="Re-enter your password"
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
                            ? "Creating account..."
                            : "Create Account"}
                    </button>
                </form>

                <p className="switch-text">
                    Already have an account?{" "}
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => {
                            setError(null);
                            onSwitch();
                        }}
                    >
                        Sign in
                    </button>
                </p>

                <div className="security">
                    <i className="fa-solid fa-lock"></i>
                    Your finances. Your privacy.
                </div>
            </div>
        </AuthStyled>
    );
}

export default Register;
