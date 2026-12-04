import { test } from "node:test";
import assert from "node:assert/strict";
import { pbkdf2Sync } from "node:crypto";
import { createPasswordHash, verifyPassword } from "../lib/password";

test("browser hashes use unique salts and match standard PBKDF2-SHA256", async () => {
  const password = "test-only-gallery-password";
  const first = await createPasswordHash(password);
  const second = await createPasswordHash(password);
  assert.notEqual(first, second);
  const [, iterations, salt, hash] = first.split(":");
  assert.equal(hash, pbkdf2Sync(password, Buffer.from(salt, "hex"), Number(iterations), 32, "sha256").toString("hex"));
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword("incorrect", first), false);
});

test("short passwords work and malformed hashes fail explicitly", async () => {
  const hash = await createPasswordHash("test");
  assert.equal(await verifyPassword("test", hash), true);
  await assert.rejects(verifyPassword("test", "invalid"), /hash is invalid/);
  await assert.rejects(verifyPassword("test", hash.replace(":600000:", ":1:")), /hash is invalid/);
  await assert.rejects(createPasswordHash(""), /between 1 and 256/);
  await assert.rejects(createPasswordHash("x".repeat(257)), /between 1 and 256/);
  await assert.rejects(verifyPassword("x".repeat(257), hash), /exceed 256/);
});
