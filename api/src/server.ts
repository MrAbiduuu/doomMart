import app from "./app.ts";
import { connectToMongoDB } from "./config/database/db.ts";

app.listen(5000, () => {
  connectToMongoDB();
});
