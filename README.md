# Work Receipts

A phone-friendly web app for tracking work receipts.

- Take a photo of a receipt, enter the amount, what it was for, and the project to bill it to
- Projects you use are remembered for 30 days for quick one-tap selection
- Weekly report named by ISO week number (e.g. `Week 48 2026 - Receipts.pdf`), grouped by project with subtotals
- Receipt photos added at the end of the PDF, 4 per page (or 1 per page, or none)
- "Email manager" opens a pre-filled email to attach the PDF to
- History tab of every report sent, with a "Reimbursement received" checkbox

## Hosting on GitHub Pages

The whole app is the single file `index.html`. To host it:

1. In this repository, go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to *Deploy from a branch*, pick the `main` branch and the `/ (root)` folder, and save.
3. After a minute the app is live at `https://jasonmeyerics.github.io/Receipt-App/`.

On your phone, open that address in Chrome, then tap **⋮ → Add to Home screen**.

## Where data is stored

- **On GitHub Pages (or any normal web host):** receipts, photos, settings and history are saved in the browser on that device only (IndexedDB). They don't sync between devices, and clearing Chrome's site data for the page deletes them, so download each week's PDF as your record.
- **On claude.ai:** the same file uses Claude's artifact storage, which syncs across your devices and supports the automatic Monday email.
