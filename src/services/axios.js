import axios from "axios";

const api = axios.create({
    baseURL: "https://work-sync-backend-9e8z.vercel.app/api",
    headers: {
        "Content-Type": "application/json"
    },
    withCredentials: true
});

export default api;