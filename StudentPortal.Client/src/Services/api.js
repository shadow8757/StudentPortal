
import axios from "axios";

const API = axios.create({
    baseURL: "https://localhost:7108/api",
});

// Automatically attach JWT token to every request
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle expired or invalid JWT token
API.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        const isAuthRequest =
            error.config?.url?.includes("/Auth/login") ||
            error.config?.url?.includes("/Auth/register");

        if (error.response?.status === 401 && !isAuthRequest) {
            localStorage.removeItem("token");
            localStorage.removeItem("admin");

            window.dispatchEvent(new Event("auth:logout"));
        }

        return Promise.reject(error);
    }
);

export default API;
