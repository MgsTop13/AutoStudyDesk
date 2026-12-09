import axios from "axios"
import dotenv from "dotenv";

const api = axios.create({
    baseURL: "http://localhost:5010/",
})

export default api;
