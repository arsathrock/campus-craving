import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

async function test() {
  try {
    const client = new MongoClient(process.env.MONGODB_URL!);
    await client.connect();
    console.log(" Connected successfully!");
    await client.close();
  } catch (err) {
    console.error(err);
  }
}

test();