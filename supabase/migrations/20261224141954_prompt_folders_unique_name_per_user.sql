/*
# Enforce case-insensitive unique folder names per user

1. Modified Tables
- `prompt_folders`: adds a unique index on (user_id, lower(name)) so one user cannot create two folders whose names differ only by case (e.g. "Smoke Tests" and "smoke tests"). Different users may still use the same folder name.

2. Security
- No policy changes; ownership rules unchanged.
*/

CREATE UNIQUE INDEX IF NOT EXISTS prompt_folders_user_name_unique
  ON prompt_folders (user_id, lower(name));
