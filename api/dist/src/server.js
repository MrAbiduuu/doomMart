import "dotenv/config";
import app from "./app.js";
import { connectToMongoDB } from "./config/database/db.js";
const port = Number(process.env.PORT || 5000);
async function start() {
    await connectToMongoDB();
    app.listen(port, () => {
        console.log(`DoomMart API listening on port ${port}`);
    });
}
start().catch((error) => {
    console.error("Failed to start DoomMart API:", error);
    process.exit(1);
});
