import assert from "node:assert/strict";
import { test } from "node:test";
import { redirect } from "next/navigation";
import { UnrecognizedActionError } from "next/dist/client/components/unrecognized-action-error";
import { formSave } from "../src/lib/client/form-save";

test("a save that loses its connection becomes a form message, not a page error", async () => {
  assert.deepEqual(
    await formSave(async () => {
      throw new TypeError("Failed to fetch");
    }, "Not confirmed"),
    { message: "Not confirmed", saved: false },
  );
});

test("server answers, redirects and outdated pages pass through unchanged", async () => {
  const saved = { message: "Profile saved.", saved: true };
  assert.equal(await formSave(async () => saved, "Not confirmed"), saved);
  await assert.rejects(
    formSave(async () => redirect("/account"), "Not confirmed"),
    /NEXT_REDIRECT/,
  );
  await assert.rejects(
    formSave(async () => {
      throw new UnrecognizedActionError("old page");
    }, "Not confirmed"),
    /old page/,
  );
});
