import assert from "node:assert/strict";
import { test } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import { database } from "../../src/lib/server/mongo";

test("the app's database replies travel compressed", async (t) => {
  const server = await MongoMemoryServer.create({
    binary: { downloadDir: ".cache/mongodb-binaries" },
  });
  const before = { ...process.env };
  Object.assign(process.env, {
    APP_ENV: "local",
    APP_ORIGIN: "http://localhost:3000",
    AUTH_MODE: "emulator",
    MONGODB_URI: server.getUri(),
    MONGODB_DATABASE: "compression_test",
  });
  const db = database();
  t.after(async () => {
    process.env = before;
    await db.client.close();
    await server.stop();
  });
  const rows = db.collection<{ _id: string; text: string }>("rows");
  await rows.insertOne({ _id: "row", text: "The same words. ".repeat(4096) });
  assert.equal((await rows.findOne({ _id: "row" }))?.text.length, 16 * 4096);
  // The server counts what it compressed itself, so this proves the negotiated link.
  const { network } = await db.admin().serverStatus();
  const { bytesIn, bytesOut } = network.compression.zlib.compressor;
  assert.ok(Number(bytesIn) > 16 * 4096, `compressed ${bytesIn} bytes`);
  assert.ok(Number(bytesOut) * 10 < Number(bytesIn), `sent ${bytesOut} bytes`);
});
