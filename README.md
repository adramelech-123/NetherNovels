# NetherNovels

TanStack Start, TanStack Router, React and TypeScript. The app builds in SPA mode using the original catalogue snapshot. All images, styles and fonts ship with the site. No API keys, server functions or database are needed.

## Deploy from Git

Use Node 24. Commit the extracted project including public, src, scripts, package-lock.json and netlify.toml. Connect the repository root to Netlify. The configuration runs `npm run build` and publishes `dist/client`.

## Build or run locally

Run `npm ci`, then `npm run dev` for development or `npm run build` for a production build and TypeScript check. Use `npm run preview` to serve the production output over HTTP. Opening index.html directly via a file URL will not load the modules.

For manual deployment, drag the built dist/client directory containing index.html, _redirects, assets and covers to the Netlify site’s manual deploy area. The separate Netlify deploy ZIP already contains this directory's contents. Use a domain root, without a subfolder prefix.

## Routing

The route modules live in src/routes. The build copies the generated shell into each known URL directory. public/_redirects handles remaining URLs. Keep this file when uploading. Cover paths and script imports start at the domain root. Old hash links such as /#51700 and /#covers/51700 migrate in the browser.

After deployment open /series/51700, /covers/51700, /compare/51700, /rankings/graphic and /browse?q=bleach in fresh tabs and refresh. Check several images and the series download preview. A series opened directly returns to Popular. A series opened from a list returns to that list.

## Catalogue and covers

src/data.json contains original volume metadata and Goodreads scores. src/scores.json contains the series references. src/catalog.ts applies the existing conversion. A volume tuple stores score, rating count, Goodreads book ID, year, page count, subtitle and optional historical image suffix. Image suffixes are retained for provenance only. Files are in public/covers/NN/BOOKID.webp, where NN is the last two digits of the book ID. The split keeps each directory small. The build checks that every referenced cover exists.

Cover credits follow the original Goodreads listings. Replacement images for Special A volumes 3 and 4 use Open Library ISBNs 9781421515687 and 9781421515694. Fire Force volume 5 uses Penguin Random House ISBN 9781632364326. Artwork remains the property of its respective rights holders.
