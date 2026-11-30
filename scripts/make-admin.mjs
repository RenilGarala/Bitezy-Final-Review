// Usage: npm run make-admin -- you@gmail.com
// Promotes an existing user (who has logged in once) to the admin role.
import { createRequire } from "module";
const require = createRequire(new URL("../services/admin/", import.meta.url));
const dotenv = require("dotenv");
const { MongoClient } = require("mongodb");

dotenv.config({ path: new URL("../services/admin/.env", import.meta.url).pathname, quiet: true });

const email = process.argv[2];
if (!email) {
  console.error("Usage: npm run make-admin -- you@gmail.com");
  process.exit(1);
}

const client = new MongoClient(process.env.MONGO_URI);
await client.connect();
const users = client.db(process.env.DB_NAME || "Zomato_Clone").collection("users");
const res = await users.updateOne({ email }, { $set: { role: "admin", updatedAt: new Date() } });
console.log(
  res.matchedCount
    ? `✅ ${email} is now an admin. Reload the app to switch to the admin dashboard.`
    : `❌ No user with email ${email}. Log in with Google once first.`
);
await client.close();
