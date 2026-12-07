import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { Entry } from "../../components/entry";
import settings from "../../data/settings.json";

test("entry screen copy is read from gallery settings", () => {
  const original = structuredClone(settings.gallery.entry);
  try {
    settings.gallery.entry.sectionLabel = "WELCOME";
    settings.gallery.entry.title.firstLine = "A private";
    settings.gallery.entry.title.secondLine = "collection";
    settings.gallery.entry.subtitle = "A new subtitle";
    settings.gallery.entry.description.firstLine = "First description line";
    settings.gallery.entry.description.secondLine = "Second description line";
    settings.gallery.entry.artEyebrow = "TAKE YOUR TIME";
    settings.gallery.entry.artQuote.firstLine = "A new first line";
    settings.gallery.entry.artQuote.secondLine = "And an";
    settings.gallery.entry.artQuote.emphasis = "ending.";
    settings.gallery.entry.artFooter.tagline = "A NEW FOOTER";
    settings.gallery.entry.artFooter.photoCount = "12 — 34";
    settings.gallery.entry.note = "A new note";

    const markup = renderToStaticMarkup(<Entry onUnlock={() => {}} />);

    for (const text of [
      "WELCOME",
      "A private",
      "collection",
      "A new subtitle",
      "First description line",
      "Second description line",
      "TAKE YOUR TIME",
      "A new first line",
      "And an",
      "ending.",
      "A NEW FOOTER",
      "12 — 34",
      "A new note",
    ]) {
      assert.ok(markup.includes(text), `Expected entry markup to include ${text}`);
    }
    assert.match(markup, /<em>ending\.<\/em>/);
  } finally {
    settings.gallery.entry = original;
  }
});
