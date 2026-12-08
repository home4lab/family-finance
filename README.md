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
