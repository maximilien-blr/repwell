# Repwell

A local workout log for iPhone and desktop browsers. No account, server, remote assets or telemetry. The app starts on Home. Workout offers an empty log, eight starter routines and custom routines.

## Run locally

Use Node.js 24 or newer and npm. In Windows PowerShell use npm.cmd if script execution is restricted.

```sh
npm ci
npm run icons
npm run dev
```

For production checks and preview run these commands from the project root.

```sh
npm run check
npm test
npm run build
npm run browser
npm run preview
```

Open the local address printed by Vite. The preview serves dist and supports service workers on localhost. Development mode does not install the production worker. The browser test uses Playwright with installed Microsoft Edge, a temporary loopback static server and an isolated browser context. Set BROWSER_CHANNEL to chrome to use installed Chrome instead.

## Using the log

Select one or more exercises, enter kg and repetitions, then check each completed set. Use zero kg for unweighted work. Tap Previous to copy a set. Tap the set number for warm-up, drop or failure. Exercise menus handle ordering, replacement and removal. Rest is in seconds and zero turns it off. Finish reviews the session and Save workout keeps checked sets only. Duplicating a session starts a new unchecked log.

All checked sets contribute to totals including warm-ups. Records exclude warm-ups. The first positive working volume for an exercise establishes a baseline. Later sessions must exceed the earlier maximum for weight, Epley estimated 1RM, set volume or exercise session volume. Records are derived from persisted sets after edits, deletions and restore. Weeks start Monday in local time. An uninterrupted run ending last week remains current until this week ends.

## Data and backups

Version 1 uses localStorage keys repwell.local and repwell.demo. The initial personal history is empty. Profile → Settings opens separate demo data. Active edits are saved synchronously. An interrupted session resumes from the bar above the tabs. Routine and historical edits take effect on explicit save. The active workout and history change together in one storage write. If a write fails, the previous saved state remains and the app displays a warning. Keep one editing window open.

Use Profile → Settings → Export JSON backup regularly. Files contain personal information in plain text. Import validates the version, fields, ranges, references and identifiers before asking to replace the current dataset. It does not merge histories. Unknown versions are rejected. Add migrations to decode in storage.ts before introducing new schemas. Clearing site data, storage eviction or losing the device can erase local history. Browser profiles, origins and standalone installations can have separate storage. Use an export to transfer data. Paths on the same origin share localStorage.

## Architecture and file map

- src/main.tsx and App.tsx mount React and manage the in-memory navigation stack, session transitions and save flow.
- src/config/brand.ts, src/index.css, scripts/generate-icons.mjs and public hold identity, Tailwind styles and local icons.
- src/types.ts contains strict domain types, Zod schemas and session factories. src/storage.ts, useStore.ts and demo.ts handle persistence and isolation.
- src/library.ts and LibraryView.tsx contain the exercise catalog, starter templates and exercise picker.
- src/Workout.tsx, Logger.tsx and common.tsx handle routine management, review, logging and timestamp-based timers.
- src/math.ts and stats.ts calculate totals, records and weekly trends. History.tsx renders Home and session details.
- src/Profile.tsx, Body.tsx, Chart.tsx and Settings.tsx provide the profile, calendar, measurements, diagrams, Recharts and backups.
- tests contains Node tests. scripts/browser.mjs exercises production files under /hevy-pwa/ online and offline.
- vite.config.ts generates the manifest, registration script and Workbox service worker. Relative assets, scope and start URL support repository subpaths. App navigation leaves the URL unchanged. Asset updates do not clear localStorage.

## GitHub Pages

After publication is approved, create or connect a repository and push the source and lockfile to main. Exclude node_modules, dist, personal backups and unrelated local files. Choose Settings → Pages → Build and deployment → GitHub Actions. Run Deploy to GitHub Pages manually or push to main. The workflow installs locked dependencies, tests, generates icons, checks TypeScript, builds and deploys dist. Open the deployment URL with its trailing slash, typically https://OWNER.github.io/REPOSITORY/. Check that the manifest and sw.js load from the same directory.

## Install on iPhone

Open the HTTPS deployment URL in Safari. Tap Share → Add to Home Screen, enable Open as Web App if offered, then tap Add. Launch Repwell from the icon while online and let the first load finish. Check a second launch in airplane mode before going to the gym. Import a backup in the installed app if needed.

Rest uses an absolute deadline or a saved paused remainder. Returning to the app recalculates time. No background alarm or notification is promised. Before relying on a new iOS version, check the numeric keyboard, safe areas, lock and resume, offline launch and backup download on the actual device.

