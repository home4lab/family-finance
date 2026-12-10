# Family Platform Identity — development foundation

This branch contains the Community identity foundation, independent of the current local-only Finance application. It is not a deployed authentication system. No secrets are required in source control.

## Setup
1. Create a dedicated development Supabase project (or local Supabase stack).
2. Enable email/password authentication and email confirmation; configure allowed redirect URLs.
3. Review and apply supabase/migrations/202612100001_family_identity.sql to a fresh database.
4. Use a Supabase client initialized with the project URL and publishable/anon key, never the service-role key, then pass the authenticated client to packages/identity/client.ts.
5. Implement Hub sign-up/sign-in, session lifecycle, workspace selection and invitation UI. Invitations are email-bound UUIDs, expire after seven days and must be shared manually until a mail delivery service is implemented.

## Authorization
Owner creates the workspace atomically. Owner and admin can issue member/restricted invitations. Only owner can assign admin or change member permissions. Restricted users see only their own member record. Non-owner service access defaults to none; service tables must enforce their own RLS with family_service_access. No paid entitlement or quota is implemented. No direct authenticated table writes are granted.

## Required acceptance before deployment
- Test with at least two families and multiple confirmed email accounts: cross-family reads and RPC writes must fail.
- Test anon access, restricted access, owner escalation, invite replay/expiry/revocation, mismatched email, removed inviter role, concurrent acceptance, and direct table writes.
- Verify auth redirect allowlist, session expiry, XSS protections, email delivery and rate limits.
- Add member removal, owner transfer/account deletion workflows, audit trail, abuse protection, subscription/entitlement enforcement and module-specific RLS before real data use.
- Test migration and rollback in isolated development environment; do not apply to existing Finance data without review and backup.

This development branch does not change Finance main or Vercel production. A separate public Family Platform repository is planned; license selection remains pending.
