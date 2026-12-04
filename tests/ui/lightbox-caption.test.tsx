import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { LightboxCaption } from "../../components/lightbox-caption";
import settings from "../../data/settings.json";

const photo = {
  title: "Until the stars come out",
  description: "Somewhere between the mountain and the sky.",
  date: "2025",
};

for (const visible of [true, false]) {
  for (const showTitle of [true, false]) {
    for (const showDate of [true, false]) {
      test(`lightbox captions: visible=${visible}, showTitle=${showTitle}, showDate=${showDate}`, () => {
        const html = renderToStaticMarkup(
          <LightboxCaption photo={photo} index={1} total={3} options={{ visible, showTitle, showDate }} />,
        );
        assert.equal(html.includes(photo.title), visible && showTitle);
        assert.equal(html.includes(photo.description), visible);
        assert.equal(html.includes(photo.date), visible && showDate);
        assert.ok(html.includes('class="lightbox-position"'));
        assert.ok(html.includes("02 "));
        assert.ok(html.includes("/ 03"));
        assert.ok(html.includes('aria-live="polite"'));
      });
    }
  }
}

test("lightbox captions use the existing gallery settings by default", () => {
  assert.equal(
    renderToStaticMarkup(<LightboxCaption photo={photo} index={0} total={1} />),
    renderToStaticMarkup(<LightboxCaption photo={photo} index={0} total={1} options={settings.gallery.captions} />),
  );
});

test("missing photo details do not render empty elements and the counter remains", () => {
  const html = renderToStaticMarkup(
    <LightboxCaption photo={{}} index={0} total={1} options={{ visible: true, showTitle: true, showDate: true }} />,
  );
  assert.doesNotMatch(html, /<(h2|p|small)>/);
  assert.ok(html.includes("01 "));
  assert.ok(html.includes("/ 01"));
});
