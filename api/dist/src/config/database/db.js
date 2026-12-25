import { Db, MongoClient } from "mongodb";
import "dotenv/config";
const uri = process.env.MONGODB_URI;
let client = null;
let db = null;
function getMongoUri() {
    if (uri?.trim())
        return uri.trim();
    const user = process.env.DB_USER;
    const pass = process.env.DB_PASS;
    if (user && pass) {
        // Legacy fallback kept for local/dev compatibility; prefer MONGODB_URI.
        return `mongodb://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@ac-kadysj4-shard-00-00.tl59rl3.mongodb.net:27017,ac-kadysj4-shard-00-01.tl59rl3.mongodb.net:27017,ac-kadysj4-shard-00-02.tl59rl3.mongodb.net:27017/?ssl=true&replicaSet=atlas-c696x5-shard-0&authSource=admin`;
    }
    throw new Error("MongoDB is not configured. Set MONGODB_URI (or DB_USER and DB_PASS).");
}
export async function connectToMongoDB() {
    if (db)
        return db;
    client = new MongoClient(getMongoUri());
    await client.connect();
    db = client.db(process.env.MONGODB_DB_NAME || "doommartdb");
    console.log("Connected to MongoDB");
    return db;
}
export async function getDb() {
    return db ?? connectToMongoDB();
}
export async function getMongoClient() {
    await connectToMongoDB();
    if (!client)
        throw new Error("MongoDB client is not initialized.");
    return client;
}
/** Convenience accessor for modules that import a shared db handle. */
export const collection = {
    collection: (name) => {
        if (!db)
            throw new Error("Database not connected. Call connectToMongoDB() during startup.");
        return db.collection(name);
    },
    db() {
        if (!db)
            throw new Error("Database not connected. Call connectToMongoDB() during startup.");
        return db;
    },
};
