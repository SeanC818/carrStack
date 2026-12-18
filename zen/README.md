# Zen Browser (Obsidian Liquid Glass)

Synced automatically by `sync.mjs` on any machine with Zen Browser installed:

- `chrome/userChrome.css` — Obsidian Liquid Glass chrome, smoked frosted sidebar (layout untouched), frosted URL bar, liquid-glass Essentials & tab pills, empty main pane backdrop, and pinned/folder tab close-button lock.
- `chrome/userContent.css` — Matching Obsidian Liquid Glass backdrop for `about:newtab` / `about:blank`.
- `user.js` — Enables `userChrome.css`, Windows Mica/acrylic flags, and locks unloaded pinned tabs against middle-click deletion.

## How syncing works

`sync.mjs` locates Zen's active default profile via `installs.ini` (on Windows `%APPDATA%\zen` or macOS `~/Library/Application Support/zen`), links `<profile>/chrome` to `zen/chrome`, and keeps `<profile>/user.js` in sync with `zen/user.js`. Restart Zen after pulling CSS or `user.js` changes to apply them.
