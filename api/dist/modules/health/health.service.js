import { getDb } from "../../src/config/database/db.js";
const getHealth = async () => {
    const db = await getDb();
    await db.command({ ping: 1 });
    return {
        service: "doommart-api",
        status: "ok",
        database: "connected",
        timestamp: new Date().toISOString(),
    };
};
export default { getHealth };
