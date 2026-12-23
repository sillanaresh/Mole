# Eagle's website

The page at [eagle.nareshsilla.com](https://eagle.nareshsilla.com). It is plain HTML, CSS and JavaScript with no build step.

```bash
python3 -m http.server 4173 -d site
```

- `land.js` draws the example Mac as fields seen from above, and flies the eagle over them. The list `MAC` at the top holds everything on that example Mac. `job` says which of the app's four cleanups would take it, and `safe` marks what Eagle never touches.
- `page.js` runs the plan beside it. The four cleanups, and which of them are ticked at first, are the ones in the app (`guidedCleanupTools` in `app/Eagle/Sources/Eagle/AppModel.swift`). When they change in the app, change them here and in `index.html`.
- `downloads/Eagle-preview.dmg` is the app. Replace it to publish a new version.

Vercel serves this folder. The root `vercel.json` points to it. To count downloads, link the buttons to `/api/download` and set the address of the file in Vercel, as `VERCEL_DEPLOY.md` describes.
