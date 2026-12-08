import axios from "axios"
import dotenv from "dotenv";

const api = axios.create({
    baseURL: import.meta.env.backEndUrl,
})

export default api;
