REVOKE ALL ON TABLE public."User" FROM anon, authenticated;
REVOKE ALL ON TABLE public."Session" FROM anon, authenticated;
REVOKE ALL ON TABLE public."AuditLog" FROM anon, authenticated;
REVOKE ALL ON TABLE public."RateLimitBucket" FROM anon, authenticated;
REVOKE ALL ON TABLE public."AccountToken" FROM anon, authenticated;
