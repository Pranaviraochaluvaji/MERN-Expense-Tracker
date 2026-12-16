
import axios from "axios";

const BASE_URL =
    process.env.REACT_APP_API_URL ||
    "http://localhost:5000/api/v1/";

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 15000
});

api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem("spendwise_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    config.spendwiseToken = token;

    return config;
});

api.interceptors.response.use(
    (response) => response,

    (error) => {
        const currentToken =
            sessionStorage.getItem("spendwise_token");

        if (
            error.response?.status === 401 &&
            currentToken &&
            error.config?.spendwiseToken === currentToken
        ) {
            sessionStorage.removeItem("spendwise_token");

            window.dispatchEvent(
                new Event("spendwise:session-expired")
            );
        }

        return Promise.reject(error);
    }
);

export default api;
