
import React, { useState } from "react";
import styled from "styled-components";

import { MainLayout } from "./Styles/layout";
import { useAuth } from "./Context/authContext";
import { GlobalProvider } from "./Context/globalContext";

import Login from "./Components/Auth/Login";
import Register from "./Components/Auth/Register";

import Navigation from "./Components/Navigation/navigation";
import Dashboard from "./Components/Dashboard/dashboard";
import Expenses from "./Components/Expenses/expenses";
import Incomes from "./Components/Incomes/incomes";
import Transactions from "./Components/Transactions/transactions";
import Budget from "./Components/Budget/budget";
import Analytics from "./Components/Analytics/analytics";
import ForgotPassword from "./Components/Auth/ForgotPassword";
import ResetPassword from "./Components/Auth/ResetPassword";
function FinanceApp() {
    const [active, setActive] = useState(1);

    const displayData = () => {
        switch (active) {
            case 1:
                return <Dashboard />;
            case 2:
                return <Transactions />;
            case 3:
                return <Incomes />;
            case 4:
                return <Expenses />;
            case 5:
                return <Budget />;
            case 6:
                return <Analytics />;
            default:
                return <Dashboard />;
        }
    };

    return (
        <AppStyled className="App">
            <MainLayout>
                <Navigation
                    active={active}
                    setActive={setActive}
                />

                <main>
                    {displayData()}
                </main>
            </MainLayout>
        </AppStyled>
    );
}


function App() {
    const {
        user,
        loading,
        isAuthenticated,
        logout,
        setError
    } = useAuth();

    const [authPage, setAuthPage] = useState("login");

    const [resetToken, setResetToken] = useState(() => {
        return new URLSearchParams(
            window.location.search
        ).get("resetToken");
    });

    const clearResetUrl = () => {
        const url = new URL(window.location.href);

        url.searchParams.delete("resetToken");

        window.history.replaceState(
            {},
            document.title,
            url.pathname + url.search + url.hash
        );
    };

    const backToLogin = () => {
        clearResetUrl();
        setResetToken(null);
        setAuthPage("login");
        setError(null);
        logout();
    };

    if (loading) {
        return (
            <LoadingStyled>
                <i className="fa-solid fa-wallet"></i>
                <h2>SpendWise</h2>
                <p>Loading your session...</p>
            </LoadingStyled>
        );
    }

    if (resetToken !== null) {
        return (
            <ResetPassword
                token={resetToken}
                onBack={backToLogin}
                onSuccess={() => {
                    clearResetUrl();
                    logout();
                }}
            />
        );
    }

    if (!isAuthenticated) {

        if (authPage === "forgot") {
            return (
                <ForgotPassword
                    onBack={() => setAuthPage("login")}
                />
            );
        }

        if (authPage === "register") {
            return (
                <Register
                    onSwitch={() => setAuthPage("login")}
                />
            );
        }

        return (
            <Login
                onSwitch={() => setAuthPage("register")}
                onForgotPassword={() => setAuthPage("forgot")}
            />
        );
    }

    return (
        <GlobalProvider key={user.id}>
            <FinanceApp />
        </GlobalProvider>
    );
}


const LoadingStyled = styled.div`
    min-height: 100vh;
    background: #0F172A;
    color: white;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;

    i {
        color: #10B981;
        font-size: 3rem;
    }

    p {
        color: #94A3B8;
    }
`;

const AppStyled = styled.div`
    height: 100vh;
    background: #F1F5F9;
    position: relative;
    color: #0F172A;

    main {
        flex: 1;
        min-width: 0;
        min-height: 0;
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 20px;
        box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
        overflow-x: hidden;
        overflow-y: auto;

        &::-webkit-scrollbar {
            width: 6px;
        }

        &::-webkit-scrollbar-track {
            background: transparent;
        }

        &::-webkit-scrollbar-thumb {
            background: #CBD5E1;
            border-radius: 10px;
        }
    }
`;

export default App;
