# STILL. - A photographic journal

A static React application with Tailwind CSS, Motion, and a quiet editorial design. Vite produces ordinary HTML, CSS, and JavaScript in `dist/`. There is no application server, API, database, or runtime environment configuration.

## Important: the password screen is a visual gate

The browser hashes the entered password using PBKDF2-SHA256 (600,000 iterations and a random 128-bit salt) and compares it with the profiles in `access.accounts` in [data/settings.json](data/settings.json). The matching profile determines which photosets are displayed. Plaintext passwords are not stored in the application source or build output.

**This is not secure access control or encryption.** Photo metadata is separated into public JSON files and is not bundled into the application JavaScript. The browser requests only the signed-in profile's photosets, but visitors can still discover other manifest filenames, fetch those files directly, or bypass client-side checks. The stored hash also permits offline password guessing. Use a strong password, but do not use this static gallery for confidential photos.

The three configured profiles display photoset 1, photoset 2, or both. The first five demonstration photos belong to `set-1`; the remaining four belong to `set-2`. Use the setup command below to replace profile passwords before publishing.

## Run locally

Requires Node.js 22.12 or newer.

```powershell
npm install
npm run dev
```

Open http://localhost:3000. No environment variables or server credentials are needed. Any old `.env.local` from the previous server-based version is ignored by the application; do not commit it. The Vite configuration only exposes explicitly prefixed `STILL_PUBLIC_` variables, and none are needed.

The gallery remembers the matching profile in the current tab using `sessionStorage`. Refresh preserves that profile, not a global all-photos unlock. Logout clears the marker and gallery state so another password can select a different view. Closing the tab clears its session storage. If browser storage is blocked, access lasts until refresh and logs a warning. Changed password hashes or removed profiles invalidate old markers on the next reload. Markers from the previous single-password configuration are also invalidated. These markers are not secure authentication tokens.

## Change a profile password

```powershell
npm run setup
```

Select the account ID when prompted, or specify it explicitly:

```powershell
npm run setup -- --account photoset-1
npm run setup -- --account photoset-2
npm run setup -- --account all-photos
```

The password prompt displays typed characters, so use a private terminal. Only the selected profile's salted hash is updated; other passwords, photoset assignments, and caption settings are preserved. Each profile must have a distinct password; ambiguous matches fail explicitly. To generate and print a strong random password:

```powershell
npm run setup -- --account photoset-1 --generate
```

Rebuild and redeploy after changing the password or any JSON configuration. There are no secure session cookies, server-side rate limits, or protected image proxies in this static version.

## Your photographs

Photo metadata lives in separate files:

- [public/photosets/set-1.json](public/photosets/set-1.json)
- [public/photosets/set-2.json](public/photosets/set-2.json)

Each file contains an array of photo objects. Its filename matches the photoset ID in the account settings. For example, an account with `"photoSets": ["set-1"]` requests only `photosets/set-1.json` after entry. The combined profile requests both files; the password screen requests neither. There is no aggregate photo manifest or eager import of all metadata.

Example entry:

```json
{
  "url": "https://images.example.com/photo.jpg",
  "title": "Golden hour",
  "description": "A quiet evening",
  "date": "2026",
  "category": "Landscapes",
  "width": 1400,
  "height": 1000
}
```

Only `url` is required. File membership determines a photo's set, so individual photos no longer need a `photoSets` property. Add an optional stable `id` to identify a shared photo across files; otherwise its resolved URL is its identity. To share a photo, include it in both files with the same ID or URL. Shared IDs display once in a combined view; metadata from the first file wins.

Array order determines order within each set. Combined views follow the account's `photoSets` order, then each file's array order. Category filters and lightbox navigation only use the loaded profile's photos.

To add another set, create `public/photosets/SET-ID.json` and list `SET-ID` in the relevant profiles in `data/settings.json`. Set IDs may contain letters, numbers, underscores, and hyphens. Missing files, invalid JSON, and invalid photo fields show an explicit error with a retry option, rather than a misleading empty gallery. Logging out aborts pending requests so a previous profile cannot replace the next profile's view.

Optional dimensions reserve layout space while loading (default: 1400 x 1000). Loaded images retain their original proportions. Categories are generated automatically.

Use an HTTPS image URL, or place files in `public/photos/` and use `"url": "photos/photo.jpg"`. Local image paths resolve beneath the site's deployment directory, including GitHub Pages repository subpaths. All images and metadata are public. External providers must permit direct image display; image-host allowlists and backend proxying no longer apply. The included demonstration photos are served by Unsplash.

The photo collection appears directly below the gallery header. Customize the gallery in [components/exhibition.tsx](components/exhibition.tsx), the entry screen in [components/entry.tsx](components/entry.tsx), and the design tokens in [styles.css](styles.css).

## Gallery settings

The same [data/settings.json](data/settings.json) contains:

```json
{
  "access": {
    "accounts": [
      {
        "id": "photoset-1",
        "label": "Photoset 1",
        "passwordHash": "generated by npm run setup",
        "photoSets": ["set-1"]
      },
      {
        "id": "photoset-2",
        "label": "Photoset 2",
        "passwordHash": "generated by npm run setup",
        "photoSets": ["set-2"]
      },
      {
        "id": "all-photos",
        "label": "Both photosets",
        "passwordHash": "generated by npm run setup",
        "photoSets": ["set-1", "set-2"]
      }
    ]
  },
  "gallery": {
    "pageTitle": "STILL. — A Private Collection",
    "title": "",
    "titleImage": "photos/profile.jpg",
    "collectionEndText": "A FEW MOMENTS. AN INFINITE FEELING.",
    "entry": {
      "sectionLabel": "YOU'RE INVITED",
      "title": {
        "firstLine": "Private",
        "secondLine": "Collection."
      },
      "subtitle": "A curated collection of moments.",
      "description": {
        "firstLine": "A personal world of places, quiet details, and",
        "secondLine": "the beauty found in between. Just for you."
      },
      "artEyebrow": "AN INVITATION TO SLOW DOWN",
      "artQuote": {
        "firstLine": "Some moments",
        "secondLine": "deserve to be",
        "emphasis": "kept."
      },
      "artFooter": {
        "tagline": "THE WORLD, A LITTLE MORE QUIETLY.",
        "photoCount": "01 — 09"
      },
      "note": "A private space. A personal perspective."
    },
    "branding": {
      "visible": true
    },
    "captions": {
      "visible": true,
      "showTitle": true,
      "showDate": true
    }
  }
}
```

Use real generated hashes, not the example placeholders. Account IDs must be unique; labels appear in the gallery header, and `photoSets` lists the sets displayed for that password. You can add profiles and photosets by extending these arrays.

Set `gallery.branding.visible` to `false` to hide the STILL. wordmark throughout the entry screen, gallery header and footer, photo viewer, and collection loading/error screen. Set it to `true` to show the wordmark.

Both branding visibility settings are supported by the deployment tests; hiding the wordmark does not require changing or skipping tests.

Set `gallery.pageTitle` to change the browser tab title. It defaults to `"STILL. — A Private Collection"`; if omitted or empty, the title in `index.html` is kept.

Set `gallery.titleImage` to an HTTPS image URL or a path beneath `public/` to show a circular image beside the gallery title. Leave it empty or omit it to show the image icon placeholder instead.

Set `gallery.title` to text such as `"My photographic journal"` to display a centered title in the gallery header. The title is independent of the branding setting. An empty, whitespace-only, or omitted title hides it and preserves the existing header layout. On narrow screens, the title occupies its own centered row below the wordmark and collection control. Rebuild and redeploy after changing this setting.

Set `gallery.collectionEndText` to change the centered text at the end of the photo collection. It defaults to `"A FEW MOMENTS. AN INFINITE FEELING."` when omitted. Set it to an empty string to leave the decorative lines without text.

Customize the entry-screen copy in `gallery.entry`: `sectionLabel`, both `title` lines, `subtitle`, both `description` lines, `artEyebrow`, the `artQuote` lines and emphasized word, both `artFooter` strings, and `note`. The layout and emphasis remain intact when you change the text. Rebuild and redeploy after editing settings.

Caption settings apply to both the grid and the lightbox:

- `visible: false` removes grid captions and their spacing, and hides the lightbox title, description, and date.
- `showTitle` controls titles in both views when captions are visible.
- `showDate` controls dates in both views when captions are visible.
- Lightbox descriptions follow `visible`; they do not have a separate switch.
- The lightbox photo counter always remains visible and right-aligned, regardless of caption settings.

Hiding both titles and dates removes the grid caption; lightbox descriptions still appear when `visible` is `true`. Accessible photo labels and image alternative text are unchanged.

## Build and preview the static files

```powershell
npm test
npm run lint
npm run build
npm run preview
```

Upload the **contents of `dist/`**, including its `assets/` and `photosets/` directories, to any static HTTPS host. Replace the previous deployment rather than accumulating old bundles or aggregate metadata files. `npm run preview` is a local testing utility, not a required production backend. Build-time Node.js is not needed to serve the generated site.

Relative asset paths support both domain-root and repository-subpath deployments. Serve via HTTPS or localhost: Web Crypto is unavailable on insecure remote HTTP origins. Opening `index.html` directly as a `file://` URL is not supported by modern module loading rules; use a static host or the local preview.

## GitHub Pages

1. Push the repository to GitHub.
2. In **Settings > Pages > Build and deployment**, select **GitHub Actions**.
3. The included [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) tests, builds, and deploys `dist/` on pushes to `main`. Adjust the branch if your default branch differs, or run the workflow manually.

No secrets, Redis, serverless functions, or paid hosting are required. The site works at both `https://USERNAME.github.io/REPOSITORY/` and a custom domain. The workflow is ready to use; deployment still requires configuring your GitHub repository.
