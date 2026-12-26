import "server-only";
import { MongoClient } from "mongodb";
import { getDatabaseConfig } from "./database-config";

const globalMongo = globalThis as typeof globalThis & {
  unibaseMongo?: { uri: string; client: MongoClient };
};
export function database() {
  const { mongoUri, database: name } = getDatabaseConfig();
  if (!globalMongo.unibaseMongo || globalMongo.unibaseMongo.uri !== mongoUri) {
    globalMongo.unibaseMongo = {
      uri: mongoUri,
      client: new MongoClient(mongoUri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        // Records are repetitive JSON-like data: fewer bytes per reply on a hosted database.
        // A server without zlib keeps the plain protocol.
        compressors: ["zlib"],
      }),
    };
  }
  return globalMongo.unibaseMongo.client.db(name);
}
