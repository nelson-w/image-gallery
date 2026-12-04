import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { PhotoCaption } from "../../components/photo-caption";
import settings from "../../data/settings.json";

const photo = { title: "Until the stars come out", date: "2025" };

for (const visible of [true, false]) {
  for (const showTitle of [true, false]) {
    for (const showDate of [true, false]) {
      test(`captions: visible=${visible}, showTitle=${showTitle}, showDate=${showDate}`, () => {
        const html = renderToStaticMarkup(<PhotoCaption photo={photo} options={{ visible, showTitle, showDate }} />);
        assert.equal(html.includes(photo.title), visible && showTitle);
        assert.equal(html.includes(photo.date), visible && showDate);
        assert.equal(html.includes("<figcaption>"), visible && (showTitle || showDate));
        assert.equal(html.includes('class="photo-caption-date"'), visible && showDate);
      });
    }
  }
}

test("caption defaults are loaded from settings JSON", () => {
  assert.equal(
    renderToStaticMarkup(<PhotoCaption photo={photo} />),
    renderToStaticMarkup(<PhotoCaption photo={photo} options={settings.gallery.captions} />),
  );
});

test("missing titles use Untitled and missing dates leave no empty caption", () => {
  assert.equal(
    renderToStaticMarkup(<PhotoCaption photo={{}} options={{ visible: true, showTitle: true, showDate: true }} />),
    "<figcaption><span>Untitled</span></figcaption>",
  );
  assert.equal(
    renderToStaticMarkup(<PhotoCaption photo={{}} options={{ visible: true, showTitle: false, showDate: true }} />),
    "",
  );
});
