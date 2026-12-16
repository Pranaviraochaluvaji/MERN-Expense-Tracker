
import React from "react";
import ReactDom from "react-dom/client";

import App from "./App";
import { GlobalStyles } from "./Styles/GloabalStyle";
import { AuthProvider } from "./Context/authContext";

const root = ReactDom.createRoot(
    document.getElementById("root")
);

root.render(
    <React.StrictMode>
        <GlobalStyles />

        <AuthProvider>
            <App />
        </AuthProvider>
    </React.StrictMode>
);
