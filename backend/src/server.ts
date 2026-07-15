import express from "express";
import route from "./route/menuroute.js";
import cors from "cors";
import dotenv from "dotenv";

import { connectMongodb } from "./config/mongodb.js";


const app = express();

app.use(express.json());
app.use(cors());

app.use("/api/menu", route);


dotenv.config();

async function startServer() {
    try{
    await connectMongodb();

    const PORT = process.env.port || 3001;

app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
});
}catch(error){
    console.error("The mongodb is not connected", error);

} }
startServer();