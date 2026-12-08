import express from 'express';
import cors from "cors";
import { AddRota } from "./routes.js";
import dotenv from "dotenv";

dotenv.config();
const server = express();
const port = 5010;

server.use(express.json());
server.use(cors(
    process.env.frontEndUrl
));

AddRota(server);

server.get("/", (req,res) => {
    res.send({status: "ok"})
})

server.listen(port, () => console.log(`Server running on port ${port}`))