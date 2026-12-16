
import React, { useState } from "react";
import styled from "styled-components";
import { useAuth } from "../../Context/authContext";

function Login({ onSwitch, onForgotPassword }) {
    const { login, error, setError } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await login({ email, password });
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

                <h1>Welcome back</h1>

                <p className="subtitle">
                    Take control of your financial future.
                </p>

                {error && (
                    <div className="error" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <label htmlFor="login-email">
                        Email address
                    </label>

                    <input
                        id="login-email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        autoComplete="email"
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="login-password">
                        Password
                    </label>

                    <div className="password-field">
                        <input
                            id="login-password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            autoComplete="current-password"
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            <i className={
                                showPassword
                                    ? "fa-solid fa-eye-slash"
                                    : "fa-solid fa-eye"
                            }></i>
                        </button>
                    </div>
                    <div
    className="switch-text"
    style={{
        textAlign: "right",
        marginTop: 0
    }}
>
    <button
        type="button"
        disabled={submitting}
        onClick={() => {
            setError(null);
            onForgotPassword();
        }}
    >
        Forgot Password?
    </button>
</div>

                    <button
                        type="submit"
                        className="submit-btn"
                        disabled={submitting}
                    >
                        {submitting ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <p className="switch-text">
                    Don't have an account?{" "}
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => {
                            setError(null);
                            onSwitch();
                        }}
                    >
                        Create account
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

export const AuthStyled = styled.div`
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem 1rem;
    background: linear-gradient(
        135deg,
        #0F172A,
        #134E4A
    );

    .auth-card {
        width: 100%;
        max-width: 460px;
        padding: 2.5rem;
        border-radius: 24px;
        background: #FFFFFF;
        color: #0F172A;
        box-shadow: 0 20px 60px rgba(0,0,0,0.2);
    }

    .brand {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        margin-bottom: 2rem;

        h2 {
            font-size: 1.6rem;
            color: #0F172A;
        }
    }

    .logo {
        width: 46px;
        height: 46px;
        border-radius: 12px;
        background: #10B981;
        color: white;
        display: grid;
        place-items: center;
        font-size: 1.3rem;
    }

    h1 {
        font-size: 1.9rem;
        color: #0F172A;
        margin-bottom: 0.5rem;
    }

    .subtitle {
        color: #64748B;
        font-size: 0.95rem;
        margin-bottom: 1.8rem;
    }

    form {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
    }

    label {
        color: #334155;
        font-size: 0.85rem;
        font-weight: 600;
    }

    input {
        width: 100%;
        min-width: 0;
        box-sizing: border-box;
        padding: 0.9rem 1rem;
        border: 1px solid #CBD5E1;
        border-radius: 10px;
        background: #F8FAFC;
        color: #0F172A;
        font: inherit;
        outline: none;
        margin-bottom: 0.4rem;

        &:focus {
            border-color: #10B981;
            box-shadow: 0 0 0 3px #D1FAE5;
        }
    }

    .password-field {
        position: relative;

        input {
            padding-right: 3rem;
        }
    }

    .password-toggle {
        position: absolute;
        right: 1rem;
        top: 0.9rem;
        border: none;
        background: transparent;
        color: #64748B;
        cursor: pointer;
    }

    .submit-btn {
        background: #047857;
        color: white;
        padding: 1rem;
        border: none;
        border-radius: 10px;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
        margin-top: 0.5rem;

        &:hover {
            background: #065F46;
        }

        &:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }
    }

    .error {
        padding: 0.9rem;
        background: #FEF2F2;
        color: #B91C1C;
        border: 1px solid #FECACA;
        border-radius: 10px;
        font-size: 0.85rem;
        margin-bottom: 1rem;
    }

    .switch-text {
        text-align: center;
        color: #64748B;
        font-size: 0.85rem;
        margin-top: 1.5rem;

        button {
            background: transparent;
            border: none;
            color: #047857;
            font: inherit;
            font-weight: 600;
            cursor: pointer;
        }
    }

    .security {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 0.5rem;
        margin-top: 1.5rem;
        padding-top: 1.5rem;
        border-top: 1px solid #E2E8F0;
        color: #64748B;
        font-size: 0.75rem;
    }

    @media (max-width: 480px) {
        .auth-card {
            padding: 1.5rem;
        }
    }
`;

export default Login;
