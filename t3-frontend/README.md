# T3 frontend (contributions + limits)

Adds a GitHub-style contributions heatmap to the bottom of the T3 Code sidebar: your commits per day over the last year, across every T3 project's local repo (GitHub and Azure DevOps alike), matched on each repo's `user.email`, all branches, de-duplicated. Above it, this machine's provider usage limits (session and weekly), which replace the Usage limits block in each chat's details panel.

## How to run

1. Start the helper: `node helper.mjs` (to start it at login, put a shortcut to `wscript.exe "<this folder>\start-helper.vbs"` in the Startup folder)
2. Build the frontend (again after every T3 Code update): `node build.mjs`
3. In T3 Code: **View → Use Custom Frontend… → Browse…** → select the `frontend` folder → **Trust and Use**

To undo: **View → Restore Bundled Frontend**.

## Pieces

- `helper.mjs`: local server on `127.0.0.1:47321` (`T3_COMMITS_PORT` to change). Reads project folders from T3's `statev2.sqlite` (read-only), runs `git log`, caches 5 minutes. `GET /contributions` (`?refresh=1` to bypass cache). Rejects other websites' origins.
- `commits.js`: heatmap and limits panel loaded by the frontend.
- `limits-tap.js`: loads before the app; opens its own `subscribeServerConfig` on the app's local websocket (the same data the Limits page uses) and keeps those frames away from the app.
- `icons/`: provider logos taken from T3's bundle.
- `build.mjs`: copies the installed app's bundled frontend into `frontend/` and adds `limits-tap.js`, `commits.js` and `icons/`.
