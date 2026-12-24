import assert from "node:assert/strict";
import { test } from "node:test";
import { MongoClient } from "mongodb";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import { timeLimitReached } from "../../src/lib/server/db-time";
import {
  mongoGrantStore,
  type GrantRecord,
} from "../../src/lib/server/diagnostics/grant-store";

test("a grant that cannot be stored in time is refused and is not created later", async () => {
  const replSet = await MongoMemoryReplSet.create({
    binary: { downloadDir: ".cache/mongodb-binaries" },
    replSet: { count: 1, args: ["--setParameter", "enableTestCommands=1"] },
  });
  const client = await new MongoClient(replSet.getUri()).connect();
  try {
    const db = client.db("grant_time");
    await db.createCollection("control");
    await db.createCollection("diagnosticGrants");
    const now = Date.now();
    const grant: GrantRecord = {
      id: "a".repeat(22),
      issuerUid: "admin",
      authTime: 1,
      accessRevision: 0,
      capabilities: ["runtime.status"],
      issuedAt: now,
      expiresAt: now + 3_600_000,
      salt: "salt",
      verifier: "verifier",
      kdf: { N: 1, r: 1, p: 1, keylen: 1 },
      cursorKey: "key",
    };
    const store = mongoGrantStore(db, "test", {
      hit: async () => ({ count: 1, retryAfter: 1 }),
    });
    const inserts = (mode: "alwaysOn" | "off") =>
      client.db("admin").command({
        configureFailPoint: "failCommand",
        mode,
        ...(mode === "off"
          ? {}
          : {
              data: {
                failCommands: ["insert"],
                errorCode: 112,
                errorLabels: ["TransientTransactionError"],
              },
            }),
      });
    // Every try fails in a way that the driver would retry for two minutes.
    await inserts("alwaysOn");
    const started = performance.now();
    await assert.rejects(store.create(grant, 20, now), timeLimitReached);
    const took = performance.now() - started;
    assert.ok(took > 3000 && took < 8000, `took ${took} ms`);

    await inserts("off");
    await new Promise((resolve) => setTimeout(resolve, 1500));
    assert.equal(await store.get(grant.id, now), null);
    assert.equal(await store.create(grant, 20, now), "created");
    assert.equal((await store.get(grant.id, now))?.id, grant.id);
  } finally {
    await client.close();
    await replSet.stop();
  }
});
