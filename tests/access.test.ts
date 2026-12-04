import { test } from "node:test";
import assert from "node:assert/strict";
import { authenticate, createAccessMarker, restoreAccess, selectPhotos, type AccessAccount } from "../lib/access";
import { createPasswordHash } from "../lib/password";
import type { Photo } from "../lib/photos";

function account(id: string, photoSets: string[], passwordHash = "test-marker"): AccessAccount {
  return { id, label: id, photoSets, passwordHash };
}

const first = account("first", ["set-1"]);
const second = account("second", ["set-2"]);
const both = account("both", ["set-1", "set-2"]);

function photo(id: string, photoSets: string[]): Photo {
  return { id, url: `./photos/${id}.jpg`, photoSets, width: 1000, height: 1000 };
}

test("each profile selects only its sets; combined views preserve order without duplicating shared photos", () => {
  const photos = [
    photo("one", ["set-1"]),
    photo("shared", ["set-1", "set-2"]),
    photo("two", ["set-2"]),
    photo("other", ["unrelated"]),
  ];
  assert.deepEqual(selectPhotos(photos, first).map(item => item.id), ["one", "shared"]);
  assert.deepEqual(selectPhotos(photos, second).map(item => item.id), ["shared", "two"]);
  assert.deepEqual(selectPhotos(photos, both).map(item => item.id), ["one", "shared", "two"]);
  assert.deepEqual(selectPhotos([], both), []);
});

test("saved access restores the exact account and invalidates changed or removed credentials", () => {
  const configured = [first, second, both];
  for (const profile of configured) {
    assert.equal(restoreAccess(createAccessMarker(profile), configured), profile);
  }
  assert.equal(restoreAccess(null, configured), null);
  assert.equal(restoreAccess("legacy-single-password-marker", configured), null);
  assert.equal(restoreAccess(createAccessMarker({ ...first, passwordHash: "old-hash" }), configured), null);
  assert.equal(restoreAccess(createAccessMarker(account("removed", ["set-1"])), configured), null);
});

test("password matching resolves all three profiles and rejects wrong or ambiguous passwords", async () => {
  const hashes = await Promise.all(["first-password", "second-password", "combined-password"].map(createPasswordHash));
  const configured = [
    { ...first, passwordHash: hashes[0] },
    { ...second, passwordHash: hashes[1] },
    { ...both, passwordHash: hashes[2] },
  ];
  for (const [index, password] of ["first-password", "second-password", "combined-password"].entries()) {
    assert.equal((await authenticate(password, configured))?.id, configured[index].id);
  }
  assert.equal(await authenticate("incorrect", configured), null);
  await assert.rejects(authenticate("first-password", [
    configured[0], { ...configured[1], passwordHash: hashes[0] },
  ]), /unique password/);
});

test("invalid account configuration fails explicitly", async () => {
  assert.throws(() => restoreAccess(null, []), /at least one/);
  assert.throws(() => restoreAccess(null, [first, first]), /unique nonempty IDs/);
  assert.throws(() => restoreAccess(null, [account("empty", [])]), /named photoset/);
  await assert.rejects(authenticate("password", [account("", ["set-1"])]), /unique nonempty IDs/);
});
