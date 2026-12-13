# Family Finance

Local-first personal and family finance application. This development version stores financial data in IndexedDB on the current browser profile. No login, no cloud sync, no analytics. JSON export/restore is available; backups are unencrypted and must be protected.

## Development
Node.js 24 recommended. Run npm install, npm run typecheck, npm run build, npm run dev.

## Roadmap
- Free: local ledger, wallet/budget features, offline PWA, backup and restore.
- Plus: dedicated Supabase database, OAuth, server-verified subscription and incremental synchronization.
- Android: Capacitor with SQLite adapter, release-signed APK through GitHub Releases.
- iOS: PWA first; native distribution later.

The storage adapter is separate from the UI. The manifest alone does not provide offline app loading; service worker and cross-browser install testing are pending. Native app and APK are not yet built. No private management code or secrets belong in this repository. License selection pending; public visibility alone does not grant an open-source license.

## PWA preview (v0.3)
A service worker prepares the public root shell and same-origin static assets only. Offline use requires one successful online visit and a completed preparation indicator. Never caches private routes or API responses. Browser storage remains origin-specific: preview and production data are separate. Run npm test on Node 24. Offline browser E2E and native APK are pending. Do not install the preview for real financial data until tested.

## Visual system v0.4
Premium local-first dashboard, local SVG icons, responsive navigation, six-month cash-flow chart, privacy masking of figures and charts. No new network dependencies. Visual/device acceptance and offline regression tests remain required.

## v0.5 financial modules
Monthly category budgets, manual outstanding principal tracking, asset valuations and indicative net worth. Legacy backups migrate on read; new export uses version 2. Cash is still the existing signed transaction total; debt and asset entries do not post to cash or expense automatically. Do not record the same asset as cash or a savings goal. Full linked double-entry journal, wallets, interest, transfers, market pricing, and historical net worth are pending. Keep a backup before changing versions; old clients do not preserve new module fields.

## v0.6 wallet foundation
Default wallet preserves legacy transaction history. Additional wallets, opening balances, transaction editing and atomic transfer records. Backup v3; accepts v1/v2. Transfers do not affect income, expenses or net worth. Capital classification reserved for linked journal entries. Debt and asset cash posting, recurring transactions and full double-entry accounting remain pending. Negative balances are permitted for reconciliation. Do not run older versions against upgraded data; export before changing origins.

## v0.7 linked journal
Optional wallet posting for new loans, principal payments with separate interest, asset purchases and full sales. Historical records do not post retroactively. Related entries are validated atomically. Backup v4 accepts v1–v3. Corrections/reversals, partial sales, recurring transactions and full double-entry accounting remain pending. Back up data before changing origin; older versions must not write upgraded data.

## v0.7.1 premium UI refinement
Reduced decorative headings and repetitive copy across all modules; compact mobile navigation with More menu, quieter header and offline status, consistent spacing and forms. No ledger schema or storage changes.

## v0.8 English-first localization
English by default, Indonesian selectable in the header. Locale and dark theme preferences persist locally. Shared dictionary, locale-specific dates and IDR formatting; user-entered names and categories remain unchanged. No ledger schema change. Browser-level localization and accessibility testing remain required.
