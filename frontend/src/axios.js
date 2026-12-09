import axios from "axios"
import dotenv from "dotenv";

const api = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
})

export default api;
