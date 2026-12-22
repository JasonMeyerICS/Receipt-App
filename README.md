# Work Receipts

A phone-friendly web app for tracking work receipts.

- Take a photo of a receipt (or choose one already on the phone), enter the amount, what it was for (Parking, Tolls, Tools or Other) and the project to bill it to
- Projects you use are remembered for 30 days for quick one-tap selection
- Weekly report named by ISO week number (e.g. `Week 48 2026 - Receipts.pdf`), grouped by project with subtotals
- Receipt photos added at the end of the PDF, 4 per page (or 1 per page, or none)
- "Email manager" opens a pre-filled email to attach the PDF to, with an option to CC yourself
- Optional Monday-morning notification when last week's receipts haven't been sent (installed app on Android)
- Optional automatic sending: last week's PDF is emailed from your Gmail the first time you open the app each week. See [AUTO-SEND-SETUP.md](AUTO-SEND-SETUP.md)
- History tab of every report sent, with a "Reimbursement received" checkbox

## Hosting on GitHub Pages

The whole app is the single file `index.html`. To host it:

1. In this repository, go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to *Deploy from a branch*, pick the `main` branch and the `/ (root)` folder, and save.
3. After a minute the app is live at `https://jasonmeyerics.github.io/Receipt-App/`.

## Installing on Android

The app is an installable web app (PWA): it gets its own icon, opens full-screen without the browser bar, and works offline.

1. On your phone, open `https://jasonmeyerics.github.io/Receipt-App/` in **Chrome**.
2. Tap the blue **Install app** button at the top of the page, or Chrome's **⋮ → Install app** (some phones say **Add to Home screen**).
3. Open **Receipts** from your home screen or app drawer. Long-press the icon for a **History** shortcut.

Files: `manifest.webmanifest` (name, icons, colours), `sw.js` (offline support — bump `VERSION` in it when you change files), `icons/`.

## Where data is stored

- **On GitHub Pages (or any normal web host):** receipts, photos, settings and history are saved in the browser on that device only (IndexedDB). They don't sync between devices, and clearing Chrome's site data for the page deletes them, so download each week's PDF as your record.
- **On claude.ai:** the same file uses Claude's artifact storage, which syncs across your devices and supports the automatic Monday email.
