# My Expense Tracker — Android-installable offline web app

## Included
- Add, edit, delete income and expense transactions
- Monthly dashboard, category breakdown and recent activity
- Category budgets with actual-vs-budget tracking
- Monthly and yearly reports
- CSV export for Excel
- JSON backup and restore
- Offline app shell using a service worker
- Local browser storage; no account, server, or cloud sync

## Important installation note
An installable Progressive Web App must be served from an HTTPS website (or localhost for development). Opening `index.html` directly from the phone's file manager will let you test some functions, but Android Chrome will not offer a proper PWA installation and offline service worker in `file://` mode.

### Easiest deployment: GitHub Pages
1. Create/sign in to a GitHub account.
2. Create a new public repository, for example `my-expense-tracker`.
3. Upload all files in this folder to the repository root.
4. In repository Settings → Pages, select Deploy from a branch, choose `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish the HTTPS URL.
6. Open that URL in Chrome on Android. Use the browser menu → **Install app** or **Add to Home screen**.

You can also host the folder on any HTTPS static hosting provider.

## Data and privacy
All transaction and budget data is stored in localStorage in the browser profile on the device. It is not synced between devices and may be lost if browser site data is cleared or the app's website data is removed. Use **Backup** regularly and store the JSON backup securely. Anyone who can unlock the phone and open this browser profile may access the data.

## Updating the app
When replacing app files, update the cache name in `sw.js` (for example `expense-tracker-v2`) so installed copies fetch the new app shell.

## Current limitations
- No PIN/biometric lock.
- No automatic bank, UPI, SMS or email transaction import.
- No cloud sync or multi-device sharing.
- Budgets are category-based per month.
