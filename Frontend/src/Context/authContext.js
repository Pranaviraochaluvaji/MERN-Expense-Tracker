
import React, {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import axios from "axios";
import api from "../Utils/api";

const AuthContext = createContext();

const publicApi = axios.create({
    baseURL:
        process.env.REACT_APP_API_URL ||
        "http://localhost:5000/api/v1/",
    timeout: 15000
});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const logout = () => {
        sessionStorage.removeItem("spendwise_token");
        setUser(null);
        setError(null);
    };

    useEffect(() => {
        let cancelled = false;

        const handleExpiredSession = () => {
            setUser(null);
            setError("Session expired. Please log in again.");
        };

        window.addEventListener(
            "spendwise:session-expired",
            handleExpiredSession
        );

        const restoreSession = async () => {
            const token =
                sessionStorage.getItem("spendwise_token");

            try {
                if (token) {
                    const response = await api.get("auth/profile");

                    if (!cancelled) {
                        setUser(response.data.user);
                    }
                }
            } catch (err) {
                if (!cancelled) {
                    sessionStorage.removeItem("spendwise_token");
                    setUser(null);
                    setError(
                        "Unable to restore session. Please log in."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        restoreSession();

        return () => {
            cancelled = true;

            window.removeEventListener(
                "spendwise:session-expired",
                handleExpiredSession
            );
        };
    }, []);

    const authenticate = async (endpoint, credentials) => {
        setError(null);

        try {
            const response = await publicApi.post(
                endpoint,
                credentials
            );

            const { token, user } = response.data;

            sessionStorage.setItem("spendwise_token", token);
            setUser(user);

            return true;

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Authentication failed."
            );

            return false;
        }
    };

    const login = (credentials) =>
        authenticate("auth/login", credentials);

    const register = (credentials) =>
        authenticate("auth/register", credentials);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                error,
                setError,
                login,
                register,
                logout,
                isAuthenticated: Boolean(user)
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
