
import React, { useState } from "react";
import styled from "styled-components";

import { MainLayout } from "./Styles/layout";
import Navigation from "./Components/Navigation/navigation";
import Dashboard from "./Components/Dashboard/dashboard";
import Expenses from "./Components/Expenses/expenses";
import Incomes from "./Components/Incomes/incomes";
import Transactions from "./Components/Transactions/transactions";
import Budget from "./Components/Budget/budget";
import Analytics from "./Components/Analytics/analytics";

function App() {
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
