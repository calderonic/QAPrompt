/*
# Pin search_path on set_updated_at trigger function

1. Functions
- `set_updated_at`: re-created with `SET search_path = ''` so it cannot be affected by role-mutable search_path settings (Supabase security linter recommendation). Behavior is unchanged: it stamps `updated_at = now()` on UPDATE.

2. Security
- Hardening only; no policy or grant changes.
*/

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
