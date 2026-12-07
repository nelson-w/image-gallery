import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { Exhibition } from "../../components/exhibition";
import settings from "../../data/settings.json";

test("gallery starts with the collection rather than an intro section", () => {
  const markup = renderToStaticMarkup(<Exhibition photos={[]} viewLabel="All photos" onLogout={() => {}} />);

  assert.match(markup, /<main><section id="collection" class="collection" aria-label="Photo collection">/);
  assert.doesNotMatch(markup, /<nav|The collection|#collection/);
  assert.doesNotMatch(markup, /gallery-intro|The art of|paying attention/);
  assert.match(markup, /aria-label="Filter photographs"/);
  assert.match(markup, /aria-label="Use compact gallery layout"/);
});

for (const title of ["", "   ", "  My journal & photographs  "]) {
  for (const brandingVisible of [true, false]) {
    test(`gallery header title=${JSON.stringify(title)}, branding=${brandingVisible}`, () => {
      const originalTitle = settings.gallery.title;
      const originalBranding = settings.gallery.branding.visible;
      try {
        settings.gallery.title = title;
        settings.gallery.branding.visible = brandingVisible;
        const markup = renderToStaticMarkup(<Exhibition photos={[]} viewLabel="All photos" onLogout={() => {}} />);
        const header = markup.slice(markup.indexOf("<header"), markup.indexOf("</header>"));

        assert.equal(header.includes('class="site-title"'), Boolean(title.trim()));
        assert.equal(header.includes('class="site-title-image" aria-hidden="true"'), Boolean(title.trim()));
        assert.equal(header.includes("with-title"), Boolean(title.trim()));
        assert.equal(header.includes('class="brand '), brandingVisible);
        assert.match(header, /aria-label="Leave private collection: All photos"/);
        if (title.trim()) {
          assert.match(header, /<h1 class="site-title"><span class="site-title-image" aria-hidden="true">/);
          assert.match(header, /<span class="site-title-text">My journal &amp; photographs<\/span><\/h1>/);
        }
      } finally {
        settings.gallery.title = originalTitle;
        settings.gallery.branding.visible = originalBranding;
      }
    });
  }
}

test("an omitted gallery title preserves the existing header", () => {
  const originalTitle = settings.gallery.title;
  try {
    Reflect.deleteProperty(settings.gallery, "title");
    const markup = renderToStaticMarkup(<Exhibition photos={[]} viewLabel="All photos" onLogout={() => {}} />);
    assert.doesNotMatch(markup, /site-title|with-title/);
    assert.match(markup, /aria-label="Leave private collection: All photos"/);
  } finally {
    settings.gallery.title = originalTitle;
  }
});

test("gallery title image is resolved from its setting", () => {
  const originalImage = settings.gallery.titleImage;
  try {
    settings.gallery.titleImage = "photos/profile.jpg";
    const markup = renderToStaticMarkup(<Exhibition photos={[]} viewLabel="All photos" onLogout={() => {}} />);
    assert.match(markup, /<img class="site-title-image-source" src="\.\/photos\/profile\.jpg" alt=""/);
  } finally {
    settings.gallery.titleImage = originalImage;
  }
});

test("collection ending text comes from gallery settings", () => {
  const originalText = settings.gallery.collectionEndText;
  try {
    settings.gallery.collectionEndText = "A quiet collection";
    const markup = renderToStaticMarkup(<Exhibition photos={[]} viewLabel="All photos" onLogout={() => {}} />);
    assert.match(markup, /<span class="eyebrow">A quiet collection<\/span>/);
  } finally {
    settings.gallery.collectionEndText = originalText;
  }
});

test("collection ending text defaults when omitted from settings", () => {
  const originalText = settings.gallery.collectionEndText;
  try {
    Reflect.deleteProperty(settings.gallery, "collectionEndText");
    const markup = renderToStaticMarkup(<Exhibition photos={[]} viewLabel="All photos" onLogout={() => {}} />);
    assert.match(markup, /<span class="eyebrow">A FEW MOMENTS\. AN INFINITE FEELING\.<\/span>/);
  } finally {
    settings.gallery.collectionEndText = originalText;
  }
});
