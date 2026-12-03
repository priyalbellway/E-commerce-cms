
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,

    headers: {
        Accept: "application/json",
    },
});

// Attach authentication token according to login type
api.interceptors.request.use((config) => {

    const authType = sessionStorage.getItem("authType") || "customer";

    const tokenKey = `${authType}_token`;

    const token = localStorage.getItem(tokenKey);

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    } else {
        delete config.headers.Authorization;
    }

    return config;
});

export default api;
