import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { Brand } from "../../components/brand";

test("gallery branding is present in the default configuration", () => {
  assert.match(renderToStaticMarkup(<Brand />), /STILL<span>\.<\/span>/);
});

test("gallery branding can be hidden", () => {
  assert.equal(renderToStaticMarkup(<Brand visible={false} />), "");
});
