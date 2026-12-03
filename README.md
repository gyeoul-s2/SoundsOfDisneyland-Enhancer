# Sounds of Disneyland Enhancer

Picture-in-Picture and fullscreen players, favorites, a sleep timer and more
for [soundsofdisneyland.com](https://www.soundsofdisneyland.com) — a single
script, no browser extension of its own, nothing to build.

> **Unofficial fan project.** Not affiliated with, endorsed by, or connected
> to The Walt Disney Company, the Disneyland Resort, or the author of
> soundsofdisneyland.com. The script contains no audio or images and downloads
> nothing from the site: it only adds controls around the page you already
> opened. Disney and Disneyland are trademarks of their respective owners.
> Please respect the site's own terms of use.

See **[FEATURES.md](FEATURES.md)** for everything it adds.

## Requirements

- A desktop browser. Developed and tested mainly in Chrome.
- The **Picture-in-Picture** window needs Chrome or Edge 116+ (it uses the
  Document Picture-in-Picture API). Other features don't depend on it; in
  other browsers the PiP button simply shows a message.

## Install — choose one

### A. Tampermonkey (runs automatically on every visit)

1. Install [Tampermonkey](https://www.tampermonkey.net/) for your browser.
   On recent versions of Chrome, also enable **Allow User Scripts** (or
   Developer mode) for Tampermonkey on `chrome://extensions` — Tampermonkey
   shows a notice if this is needed.
2. Tampermonkey icon → **Create a new script**.
3. Delete the template, paste the **entire** contents of `enhancer.js`
   (including the `==UserScript==` header at the top), and save (Ctrl/Cmd+S).
4. Open soundsofdisneyland.com. If nothing appears, reload the page once.

### B. Bookmarklet (one click per visit, no extension)

Create a new bookmark, give it any name, and paste this as its URL (replace
`YOUR_RAW_URL` with the raw address of `enhancer.js`):

```
javascript:(async()=>{try{const r=await fetch('YOUR_RAW_URL',{cache:'no-store'});if(!r.ok)throw new Error(r.status);(0,eval)(await r.text())}catch(e){alert('Enhancer failed to load: '+e.message)}})()
```

Open soundsofdisneyland.com, then click the bookmark. Notes:

- The bookmark runs whatever code the URL serves, every time. Only use a URL
  you trust. To freeze a version, use a URL that contains a commit hash
  instead of a branch name.
- Some browsers (notably mobile ones) block or hide `javascript:` bookmarks
  typed into the address bar; save it as a bookmark and open it from the
  bookmarks list.
- If it shows an error or does nothing, use option A or C.

### C. Browser console (nothing to install, once per page load)

1. Open soundsofdisneyland.com.
2. Open the developer tools console: **F12**, or **Ctrl+Shift+J**
   (Windows/Linux), **Cmd+Option+J** (macOS).
3. Paste the **entire** contents of `enhancer.js` and press Enter. (Chrome may
   first ask you to type `allow pasting` and press Enter — that is a built-in
   safety prompt.)

Running it again is safe: it removes its previous copy before starting.

## Using it

New buttons appear in the site's own control bar (Picture-in-Picture,
fullscreen, sleep timer, favorite heart). Favorites show up as a tile at the
top of the album grid, and **Random** / **Resume** buttons appear next to
Play All / Shuffle All / Add All. Keyboard shortcuts are listed in
[FEATURES.md](FEATURES.md).

To switch it off, reload the page (console or bookmarklet), disable the script
in Tampermonkey, or run `window.__sodPip.destroy()` in the console.

## Privacy

- Everything stays in your browser. The script makes **no network requests**
  of its own and has no analytics.
- It stores two small records in your browser's `localStorage` for
  soundsofdisneyland.com: `sodPipFavs` (your favorites: track and album names)
  and `sodPipLast` (the last track and position, for Resume). Clearing the
  site's data removes them.
- Exporting favorites saves a JSON file to your own computer; nothing is
  uploaded.

## Troubleshooting

- **Nothing appears** — wait for the site's loading screen to finish and
  reload once. In the console, check for red errors.
- **The PiP button does nothing** — you need Chrome/Edge 116 or newer.
- **Tampermonkey doesn't run it** — enable user scripts for the extension
  (see option A) and check the script is turned on.
- **Something looks wrong after the site changes** — this script depends on
  the site's current page structure and may need an update.

## License

[MIT](LICENSE) © gyeoul-s2. The license covers this script and its
documentation only, not soundsofdisneyland.com or any of its content.
