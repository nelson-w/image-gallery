import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { Brand } from "../../components/brand";
import settings from "../../data/settings.json";

test("gallery branding can be shown", () => {
  assert.match(renderToStaticMarkup(<Brand visible={true} />), /STILL<span>\.<\/span>/);
});

test("gallery branding can be hidden", () => {
  assert.equal(renderToStaticMarkup(<Brand visible={false} />), "");
});

for (const visible of [true, false]) {
  test(`gallery branding defaults to configured visibility=${visible}`, () => {
    const original = settings.gallery.branding.visible;
    try {
      settings.gallery.branding.visible = visible;
      const markup = renderToStaticMarkup(<Brand />);
      if (visible) {
        assert.match(markup, /STILL<span>\.<\/span>/);
        assert.equal(renderToStaticMarkup(<Brand visible={false} />), "");
      } else {
        assert.equal(markup, "");
        assert.match(renderToStaticMarkup(<Brand visible={true} />), /STILL<span>\.<\/span>/);
      }
    } finally {
      settings.gallery.branding.visible = original;
    }
  });
}
