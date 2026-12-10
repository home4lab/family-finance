# Family Hub v0.2 alpha

Development application; production remains v0.1. Install with npm install, copy .env.example to .env.local, set the development Supabase URL and publishable key (never a service-role key), then run npm run dev or npm run build. Apply the identity migration to a dedicated development database before testing. Configure email verification and allowed redirect origins. Invitations are shared manually and bound to verified email addresses. No cloud finance synchronization, shared service sessions, billing, or automated invitation email is implemented.

The identity screens are English-only in this alpha; the existing portal retains its EN/ID and light/dark controls. The development app is intentionally not linked to production until cross-family RLS, invitation abuse, session lifecycle, permission reads/writes and browser acceptance are tested. Existing Finance data remains local and origin-specific. See ../../docs/family-identity.md.
