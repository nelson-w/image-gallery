import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadPhotoSets, resolvePhotoUrl } from "../lib/photos";
import settings from "../data/settings.json";

test("photo URLs work without an API and respect static subpath deployment", () => {
  assert.equal(resolvePhotoUrl("https://images.example.com/photo.jpg"), "https://images.example.com/photo.jpg");
  for (const input of ["photos/test.jpg", "./photos/test.jpg", "/photos/test.jpg"]) {
    assert.equal(new URL(resolvePhotoUrl(input), "https://example.com/my-gallery/").href, "https://example.com/my-gallery/photos/test.jpg");
  }
  for (const input of ["", "http://example.com/photo.jpg", "javascript:alert(1)", "//example.com/photo.jpg"]) {
    assert.throws(() => resolvePhotoUrl(input), /must use HTTPS/);
  }
});

test("a single-set view requests only its own manifest", async context => {
  const requested: string[] = [];
  context.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    requested.push(String(input));
    if (input !== "./photosets/set-1.json") throw new Error("An unrelated photoset was requested.");
    return Response.json([{ url: "photos/one.jpg", title: "First" }]);
  });
  const photos = await loadPhotoSets(["set-1"]);
  assert.deepEqual(requested, ["./photosets/set-1.json"]);
  assert.equal(photos.length, 1);
  assert.equal(photos[0].url, "./photos/one.jpg");
  assert.equal(photos[0].id, "./photos/one.jpg");
  assert.deepEqual(photos[0].photoSets, ["set-1"]);
  assert.equal(photos[0].width, 1400);
  assert.equal(photos[0].height, 1000);
});

test("combined manifests preserve set and array order while merging shared photo IDs", async context => {
  const requested: string[] = [];
  context.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    requested.push(String(input));
    return Response.json(input === "./photosets/set-1.json"
      ? [{ id: "one", url: "photos/one.jpg" }, { id: "shared", url: "photos/shared.jpg", title: "First copy" }]
      : [{ id: "shared", url: "photos/shared.jpg", title: "Second copy" }, { id: "two", url: "photos/two.jpg" }]);
  });
  const photos = await loadPhotoSets(["set-1", "set-2", "set-1"]);
  assert.deepEqual(requested, ["./photosets/set-1.json", "./photosets/set-2.json"]);
  assert.deepEqual(photos.map(photo => photo.id), ["one", "shared", "two"]);
  assert.deepEqual(photos[1].photoSets, ["set-1", "set-2"]);
  assert.equal(photos[1].title, "First copy");
});

test("manifest failures are explicit rather than returning an empty gallery", async context => {
  const fetchMock = context.mock.method(globalThis, "fetch", async () => new Response("Not found", { status: 404 }));
  await assert.rejects(loadPhotoSets(["missing"]), /HTTP 404/);
  fetchMock.mock.mockImplementation(async () => new Response("<html>Not JSON</html>"));
  await assert.rejects(loadPhotoSets(["set-1"]), /not valid JSON/);
  fetchMock.mock.mockImplementation(async () => Response.json({ photos: [] }));
  await assert.rejects(loadPhotoSets(["set-1"]), /JSON array/);
  for (const invalid of [{}, { url: "photos/test.jpg", width: 0 }, { url: "photos/test.jpg", date: 2026 }, { url: "photos/test.jpg", id: "" }]) {
    fetchMock.mock.mockImplementation(async () => Response.json([invalid]));
    await assert.rejects(loadPhotoSets(["set-1"]), /image URL|dimensions|date must be a string|id cannot be empty/);
  }
});

test("unsafe set IDs do not trigger requests and cancellation reaches fetch", async context => {
  const controller = new AbortController();
  const fetchMock = context.mock.method(globalThis, "fetch", async (_input: RequestInfo | URL, init?: RequestInit) => {
    assert.equal(init?.signal, controller.signal);
    init?.signal?.throwIfAborted();
    return Response.json([]);
  });
  for (const ids of [[], ["../private"], ["set-1/other"], ["https://example.com"]]) {
    await assert.rejects(loadPhotoSets(ids), /filename-safe ID/);
  }
  assert.equal(fetchMock.mock.callCount(), 0);
  controller.abort();
  await assert.rejects(loadPhotoSets(["set-1"], controller.signal), { name: "AbortError" });
});

test("each configured photoset has a valid independent public manifest", async context => {
  context.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    const path = new URL(`../public/${String(input).replace(/^\.\//, "")}`, import.meta.url);
    return new Response(readFileSync(path, "utf8"));
  });
  const ids = [...new Set(settings.access.accounts.flatMap(account => account.photoSets))];
  const photos = await loadPhotoSets(ids);
  assert.ok(photos.length > 0);
  assert.ok(photos.every(photo => photo.photoSets.length > 0));
});
