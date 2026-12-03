# ENZO AI CREATIVE LAB — Security Hardening V1.0

Audit date: 2026-12-03. This is an internal checklist, not a penetration-test certification.

## Confirmed controls
- All eight public application tables have row-level security enabled.
- Read-only anonymous role test could not read orders (permission denied).
- Read-only authenticated role test without a user identity returned zero rows for orders, payments, memberships, and profiles.
- Admin user management validates bearer token with Supabase Auth and checks server-side role before privileged actions.
- Midtrans webhook verifies SHA-512 signature, queries Midtrans transaction status, checks transaction ID/amount, and confirms paid orders on the server.
- Browser client uses a publishable Supabase key; never place a service role or Midtrans server key in frontend files.

## Required before production
- Review checkout-lifetime and checkout-modules service-role REST RPC authorization headers and test a sandbox purchase end-to-end before deploying a change. Do not assume client-provided expected_amount is authoritative.
- Add server-side throttling / abuse protection for public checkout endpoints and enforce body size limits.
- Keep premium lesson/video/download content in a server-authorized storage/API path; hiding HTML elements is not authorization.
- Review SECURITY DEFINER RPCs and limit EXECUTE permissions; preserve functions used by RLS and authenticated workflows.
- Enable Supabase Auth leaked-password protection where available; review MFA and session policies for admins.
- Review branch protection, repository collaborators, secret scanning, and 2FA on GitHub.
- Configure and test a Content Security Policy and security headers without breaking Supabase or payment flows.
- Validate environment-specific CORS origins, callback URLs, and payment sandbox/production separation before Hostinger migration.
- Retest guest checkout, admin actions, and webhook behavior after changes.

## Security advisory links
- https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable
- https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable
- https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection

Never commit passwords, API secret keys, tokens, private customer data, or database backups.
