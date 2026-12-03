## Features

A single browser console script / bookmarklet that adds a Spotify-style
listening experience on top of soundsofdisneyland.com — no browser
extension, no build step, nothing installed. Paste it into DevTools
console (or run it as a bookmarklet) and it's live.

- **Picture-in-Picture mini player** — a small always-on-top window
  (Chrome/Edge 116+, via the Document Picture-in-Picture API) with full
  playback controls, seek bar, volume, shuffle, repeat, and a favorite
  button, so you can keep listening while browsing other tabs.
- **Fullscreen player** — a distraction-free, in-page fullscreen view with
  large cover art, responsive to both phone and desktop layouts.
- **3-state repeat** — off → repeat all → repeat one, everywhere (the
  site itself only supports off/all).
- **Favorites** — heart any track from the main controls, PiP, or
  fullscreen. Favorites live only in your browser (localStorage — nothing
  is sent anywhere) and show up as their own tile at the top of the album
  grid, with:
  - a detail view styled to match the site's own album pages
  - drag-and-drop reordering
  - Play / Shuffle / Add-all-to-queue for the whole favorites list
  - per-track Play / Add to queue / Remove
  - the track that is currently loaded is highlighted in the list
  - **Search** — a search box filters the favorites by track or album name
    (several words must all match). Play / Shuffle / Add then act on just
    the matches, which makes "play all my favorites from one album" a
    two-step action.
  - **Export / Import** — back up your favorites to a local JSON file and
    restore them later (or move them to another browser). Import merges
    into your current list and skips duplicates. Nothing is uploaded.
    Imports are checked before anything is changed: a file that isn't
    valid JSON, comes from another app, or isn't a favorites backup is
    rejected with a message; in a partly-wrong file the good entries are
    imported and the rest (invalid, unknown album, duplicates) are skipped
    and counted in the message. A successful import can be undone.
- **Sleep timer** — pause playback after 15/30/45/60 minutes, or at the
  end of the current track. Shows a live countdown and highlights the
  active choice. Minute-based timers fade the volume out over the last
  8 seconds, then pause and restore your volume (touching the volume
  during the fade cancels the timer). A minute before a minute-based timer
  ends, a toast with a **+15 min** button lets you extend it if you're
  still awake.
- **Resume** — remembers the last track you were listening to and where
  you were in it (one small record in your browser, not a history). When
  you run the script again, a toast offers "Resume", and a **Resume**
  button appears next to Random while that track isn't the one loaded.
  It plays the track and jumps back to the saved position. Nothing is
  uploaded.
- **Random track** — a "Random" button next to Play All / Shuffle All /
  Add All that clears the queue and plays one random track from the
  entire library.
- **Toast notifications** — a small on-screen confirmation whenever a
  favorite is added/removed, a sleep timer is set, or tracks are added to
  the queue (whether through this script or the site's own buttons).
  Removing a favorite and importing favorites show an **Undo** button for
  a few seconds.
- **Volume HUD** — a brief on-screen readout when changing volume with
  the keyboard.
- **Keyboard shortcuts** — Space (play/pause), Left/Right (±5s seek),
  Up/Down (±5% volume), **F** (favorite / unfavorite the current track),
  **M** (mute), **N** (next track), **P** (previous track), and the number
  keys **0–9** (jump to 0%–90% of the current track). They work on
  the main page, in fullscreen and in the PiP window, are ignored while
  Ctrl/Cmd/Alt is held (so browser shortcuts like Ctrl+F still work), and
  are automatically disabled while typing anywhere on the page.
- **Lock-screen / OS media controls** (MediaSession API) — see the track
  title, artist, album, and cover art, and use play/pause/skip/seek from
  your phone's lock screen or a laptop's media keys.
- **Tab title & favicon** — shows the currently playing track's title and
  cover art in the browser tab while something is actually playing, and
  reverts to the site's own name/icon the moment playback stops — so
  bookmarking the page always saves it under its real name.
- **Cleaner native controls** — the site's own play/skip/shuffle/repeat/
  volume buttons get consistent, evenly-spaced hover feedback (fixing
  some off-center hover animations in the original site), and the native
  volume flyout no longer gets clipped on narrow layouts.
