import {MongoClient} from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGODB_URL;

if (!uri) {
    throw new Error("MONGODB_URI is missing in .env file");
}


const client = new MongoClient(uri);

export async function connectMongodb() {
    await client.connect();
    console.log("Mongodb is connected");

    
}

export const db = client.db("campus_cravings");

