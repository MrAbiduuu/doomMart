require("dotenv").config({ path: __dirname + "/.env" });
const { MongoClient } = require("mongodb");
async function main() {
  const uri = `mongodb://${encodeURIComponent(process.env.DB_USER)}:${encodeURIComponent(process.env.DB_PASS)}@ac-kadysj4-shard-00-00.tl59rl3.mongodb.net:27017,ac-kadysj4-shard-00-01.tl59rl3.mongodb.net:27017,ac-kadysj4-shard-00-02.tl59rl3.mongodb.net:27017/?ssl=true&replicaSet=atlas-c696x5-shard-0&authSource=admin`;
  const client = new MongoClient(uri);
  await client.connect();
  const dbs = await client.db().admin().listDatabases();
  for (const d of dbs.databases) {
    try {
      const cols = await client.db(d.name).listCollections().toArray();
      console.log(d.name + ": " + cols.map(c=>c.name).join(","));
    } catch (e) { console.log(d.name + " ERR " + e.message); }
  }
  await client.close();
}
main().catch((e) => { console.error("ERR:", e.message); process.exit(1); });
