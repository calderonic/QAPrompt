/*
# Create QAPrompt core tables: prompt_folders, personal_prompts, favorites

1. New Tables
- `prompt_folders`: user-created one-level folders for organizing personal prompts.
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users)
  - `name` (text, not null) — folder display name
  - `created_at`, `updated_at` (timestamps, auto-maintained)
- `personal_prompts`: user-owned prompt records (copied predefined prompts or user-created).
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users)
  - `title` (text, not null)
  - `description` (text, nullable) — optional summary
  - `content` (text, not null) — the full prompt text
  - `folder_id` (uuid, nullable) — references prompt_folders(id); composite foreign key (folder_id, user_id) → prompt_folders(id, user_id) guarantees a prompt can only be filed into a folder the same user owns. ON DELETE SET NULL: deleting a folder never deletes prompts, they simply become unfiled.
  - `source_predefined_id` (text, nullable) — provenance only: the stable id of the predefined prompt this was copied from, if any. Deliberately NOT a foreign key; predefined prompts live as static app content, not database rows.
  - `created_at`, `updated_at` (timestamps, auto-maintained)
- `favorites`: user's starred prompts. Each row references exactly one prompt type.
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users)
  - `predefined_prompt_id` (text, nullable) — stable id of a predefined prompt (validated by the application against the authoritative catalog; no foreign key possible to static content)
  - `personal_prompt_id` (uuid, nullable) — references personal_prompts(id) with composite foreign key (personal_prompt_id, user_id) so a favorite can only point at a personal prompt owned by the same user. ON DELETE CASCADE removes favorites when their personal prompt is deleted.
  - `created_at` (timestamp)
  - Exactly-one-reference rule enforced by CHECK constraint: exactly one of the two reference columns is non-null.
  - Duplicate favorites prevented by two partial unique indexes (one per reference type).

2. Functions & Triggers
- `set_updated_at()` (PL/pgSQL): automatically maintains `updated_at` on UPDATE. Attached as BEFORE UPDATE triggers on `prompt_folders` and `personal_prompts`.

3. Indexes
- Supporting unique indexes for the composite foreign keys, two partial unique indexes against duplicate favorites, and lookup indexes on user_id / folder_id / reference columns.

4. Security
- Row Level Security enabled on all three tables.
- Granted SELECT / INSERT / UPDATE / DELETE to `authenticated` only (the app requires sign-in; anon users have no access).
- Owner-scoped RLS policies (one per allowed CRUD verb per table), all using `auth.uid()`, so users can only read, insert, update, and delete their own rows.
- INSERT/UPDATE policies on `personal_prompts` additionally verify folder ownership; the INSERT policy on `favorites` additionally verifies the target personal prompt is owned by the same user.

Notes
- The case-insensitive per-user unique folder name index is added in the follow-up migration `prompt_folders_unique_name_per_user`.
*/

CREATE TABLE IF NOT EXISTS prompt_folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT prompt_folders_name_not_empty CHECK (length(trim(name)) > 0)
);

CREATE TABLE IF NOT EXISTS personal_prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  content text NOT NULL,
  folder_id uuid,
  source_predefined_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT personal_prompts_title_not_empty CHECK (length(trim(title)) > 0),
  CONSTRAINT personal_prompts_content_not_empty CHECK (length(trim(content)) > 0)
);

CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  predefined_prompt_id text,
  personal_prompt_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT favorites_exactly_one_reference CHECK (
    (predefined_prompt_id IS NOT NULL) <> (personal_prompt_id IS NOT NULL)
  )
);

-- Supporting unique indexes required by the composite foreign keys below.
CREATE UNIQUE INDEX IF NOT EXISTS prompt_folders_id_user_id_idx
  ON prompt_folders (id, user_id);
CREATE UNIQUE INDEX IF NOT EXISTS personal_prompts_id_user_id_idx
  ON personal_prompts (id, user_id);

-- Same-user ownership enforcement at the database level.
ALTER TABLE personal_prompts DROP CONSTRAINT IF EXISTS personal_prompts_folder_same_user;
ALTER TABLE personal_prompts
  ADD CONSTRAINT personal_prompts_folder_same_user
  FOREIGN KEY (folder_id, user_id) REFERENCES prompt_folders(id, user_id)
  ON DELETE SET NULL;

ALTER TABLE favorites DROP CONSTRAINT IF EXISTS favorites_personal_prompt_same_user;
ALTER TABLE favorites
  ADD CONSTRAINT favorites_personal_prompt_same_user
  FOREIGN KEY (personal_prompt_id, user_id) REFERENCES personal_prompts(id, user_id)
  ON DELETE CASCADE;

-- Prevent duplicate favorites (one partial unique index per reference type).
CREATE UNIQUE INDEX IF NOT EXISTS favorites_user_predefined_unique
  ON favorites (user_id, predefined_prompt_id)
  WHERE predefined_prompt_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS favorites_user_personal_unique
  ON favorites (user_id, personal_prompt_id)
  WHERE personal_prompt_id IS NOT NULL;

-- Lookup indexes.
CREATE INDEX IF NOT EXISTS prompt_folders_user_id_idx ON prompt_folders (user_id);
CREATE INDEX IF NOT EXISTS personal_prompts_user_id_idx ON personal_prompts (user_id);
CREATE INDEX IF NOT EXISTS personal_prompts_folder_id_idx ON personal_prompts (folder_id);
CREATE INDEX IF NOT EXISTS favorites_user_id_idx ON favorites (user_id);
CREATE INDEX IF NOT EXISTS favorites_predefined_prompt_id_idx ON favorites (predefined_prompt_id);
CREATE INDEX IF NOT EXISTS favorites_personal_prompt_id_idx ON favorites (personal_prompt_id);

-- Keep updated_at current on every UPDATE.
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS prompt_folders_set_updated_at ON prompt_folders;
CREATE TRIGGER prompt_folders_set_updated_at
BEFORE UPDATE ON prompt_folders
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS personal_prompts_set_updated_at ON personal_prompts;
CREATE TRIGGER personal_prompts_set_updated_at
BEFORE UPDATE ON personal_prompts
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Row Level Security.
ALTER TABLE prompt_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON prompt_folders TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON personal_prompts TO authenticated;
GRANT SELECT, INSERT, DELETE ON favorites TO authenticated;

-- prompt_folders policies.
DROP POLICY IF EXISTS "select_own_folders" ON prompt_folders;
CREATE POLICY "select_own_folders" ON prompt_folders
FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_folders" ON prompt_folders;
CREATE POLICY "insert_own_folders" ON prompt_folders
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_folders" ON prompt_folders;
CREATE POLICY "update_own_folders" ON prompt_folders
FOR UPDATE TO authenticated
USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_folders" ON prompt_folders;
CREATE POLICY "delete_own_folders" ON prompt_folders
FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- personal_prompts policies.
DROP POLICY IF EXISTS "select_own_prompts" ON personal_prompts;
CREATE POLICY "select_own_prompts" ON personal_prompts
FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_prompts" ON personal_prompts;
CREATE POLICY "insert_own_prompts" ON personal_prompts
FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND (
    folder_id IS NULL
    OR EXISTS (
      SELECT 1 FROM prompt_folders
      WHERE prompt_folders.id = personal_prompts.folder_id
        AND prompt_folders.user_id = auth.uid()
    )
  )
);

DROP POLICY IF EXISTS "update_own_prompts" ON personal_prompts;
CREATE POLICY "update_own_prompts" ON personal_prompts
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id
  AND (
    folder_id IS NULL
    OR EXISTS (
      SELECT 1 FROM prompt_folders
      WHERE prompt_folders.id = personal_prompts.folder_id
        AND prompt_folders.user_id = auth.uid()
    )
  )
);

DROP POLICY IF EXISTS "delete_own_prompts" ON personal_prompts;
CREATE POLICY "delete_own_prompts" ON personal_prompts
FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- favorites policies.
DROP POLICY IF EXISTS "select_own_favorites" ON favorites;
CREATE POLICY "select_own_favorites" ON favorites
FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_favorites" ON favorites;
CREATE POLICY "insert_own_favorites" ON favorites
FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND (
    predefined_prompt_id IS NOT NULL
    OR (
      personal_prompt_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM personal_prompts
        WHERE personal_prompts.id = favorites.personal_prompt_id
          AND personal_prompts.user_id = auth.uid()
      )
    )
  )
);

DROP POLICY IF EXISTS "delete_own_favorites" ON favorites;
CREATE POLICY "delete_own_favorites" ON favorites
FOR DELETE TO authenticated USING (auth.uid() = user_id);
