# CampusCare

CampusCare is an independent student innovation prototype for routing university support requests. Use fictional information only. The app simulates student and staff roles in a shared local case store.

## Run the demo

Use Node.js 20.19 or newer.

```sh
npm ci
npm run dev
```

Open [the student portal](http://127.0.0.1:5173/). The guided form is at `/request/new`, tracking is at `/requests`, and the staff workspace is at `/staff`.

Open **Sign in** for the student account or **Staff demo** for the staff account. Select **Use demo credentials**, then **Sign in**. Each account can view its profile, edit the display name and programme or job title, and sign out from **My profile**. To reset demo cases as staff, choose **Demo utilities → Reset demo data** and confirm.

For a local production preview, run `npm run build` and then `npm run preview`. Open the address printed by Vite. Serve `dist/site` over HTTP with a fallback to `index.html` for client-side routes. Keep the app on `localhost` or a secure HTTPS origin for browser UUID generation.

On Vercel, use the repository root as the project root. `vercel.json` publishes `dist/site` and serves the app for direct links such as `/staff` and `/requests`.

## Verify

```sh
npm run typecheck
npm run lint
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Package and Playwright browser installation need network access. The build, demo and tests run offline after installation. To use an installed Microsoft Edge instead of downloading Chromium, set `CAMPUSCARE_BROWSER_CHANNEL=msedge` before running the browser tests. Set `CAMPUSCARE_CAPTURE_DEMO=1` to regenerate the screenshots in `docs/demo-screenshots`.

## Demo data

The browser repository uses the `campuscare.demo` localStorage key and falls back to in-memory state if browser storage is unavailable. A case reset restores five deterministic seed cases. The active role lasts for the tab session and profile edits persist in localStorage. Reloads preserve cases, and simultaneous writes across tabs are outside the demo’s scope. The fictional sign-in and role checks run entirely in the browser.

See the [architecture notes](docs/ARCHITECTURE.md), [presentation walkthrough](docs/DEMO_SCRIPT.md), [implementation report](docs/IMPLEMENTATION_REPORT.md) and [conceptual ServiceNow mapping](docs/SERVICENOW_MAPPING.md).
