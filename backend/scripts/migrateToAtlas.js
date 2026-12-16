import "dotenv/config";
import mongoose from "mongoose";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const LOCAL_URI = "mongodb://127.0.0.1:27017/hims";
const ATLAS_URI = process.env.MONGO_URI;

async function migrate() {
  let local;
  let atlas;

  try {
    if (!ATLAS_URI?.startsWith("mongodb+srv://")) {
      throw new Error("Valid Atlas URI is required");
    }

    local = await mongoose
      .createConnection(LOCAL_URI)
      .asPromise();

    atlas = await mongoose
      .createConnection(ATLAS_URI)
      .asPromise();

    console.log("Connected to local MongoDB and Atlas");

    const collections = await local.db
      .listCollections({ type: "collection" })
      .toArray();

    for (const collection of collections) {
      const name = collection.name;

      const documents = await local.db
        .collection(name)
        .find({})
        .toArray();

      if (documents.length === 0) {
        console.log(`${name}: No records`);
        continue;
      }

      const operations = documents.map((document) => ({
        updateOne: {
          filter: { _id: document._id },
          update: { $setOnInsert: document },
          upsert: true,
        },
      }));

      const result = await atlas.db
        .collection(name)
        .bulkWrite(operations);

      console.log(
        `${name}: ${result.upsertedCount} migrated, ` +
        `${result.matchedCount} already exist`
      );
    }

    console.log("Migration completed successfully");
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (local) await local.close();
    if (atlas) await atlas.close();
  }
}

migrate();