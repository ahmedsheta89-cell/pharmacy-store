# Product photographs

Every verified product photograph is published from `public/media/`, which Vite copies to
`dist/media/` and Firebase Hosting serves at `/media/<hash>.jpg`. The catalogue rows
(`catalogue.json`) already carry that exact URL in `imageUrl`, so no catalogue or database
write is needed for these to appear.

- Files: 1,275 (1,283 catalogue rows share them; eight pairs of duplicate rows point at the
  same photograph).
- Naming: `<hash>.jpg`, taken from the row's own `imageUrl`. The hash is the catalogue's
  identifier for the photograph, not a hash recomputed from these bytes.
- Provenance and per-product verification notes live in the images manifest held outside this
  repo (product id, source listing, source image URL, bytes, dimensions, and what was read on
  the pack).
- A product with no verified photograph has no `imageUrl`, and the storefront paints its
  category drawing instead. A wrong photograph is worse than no photograph, so nothing is
  substituted.
