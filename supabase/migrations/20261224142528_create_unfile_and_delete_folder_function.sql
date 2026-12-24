/*
# Atomic "unfile prompts, then delete folder" operation

1. Functions
- `unfile_and_delete_folder(p_folder_id uuid)`: SECURITY DEFINER function that, in one atomic transaction:
  1. Verifies the folder exists and is owned by the calling user (`auth.uid()`); otherwise raises an error.
  2. Updates every personal prompt in that folder to `folder_id = NULL`, preserving all prompt records, content, and favorites.
  3. Deletes the folder.
  4. Returns the number of prompts that were unfiled (`unfiled_count`).

2. Security
- The function is SECURITY DEFINER so the ownership check runs with full row visibility; it explicitly refuses folders not owned by the caller, and every UPDATE/DELETE is scoped to the verified folder, so no cross-user access is possible.
- EXECUTE is revoked from `PUBLIC` and `anon`, and granted to `authenticated` only.
- RLS policies on the underlying tables are unchanged.
- Table references are schema-qualified (`public.`) because the function pins an empty search_path.
*/

CREATE OR REPLACE FUNCTION unfile_and_delete_folder(p_folder_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid;
  v_unfiled integer;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.prompt_folders
    WHERE id = p_folder_id AND user_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Folder not found';
  END IF;

  UPDATE public.personal_prompts
  SET folder_id = NULL
  WHERE folder_id = p_folder_id AND user_id = v_user_id;
  GET DIAGNOSTICS v_unfiled = ROW_COUNT;

  DELETE FROM public.prompt_folders
  WHERE id = p_folder_id AND user_id = v_user_id;

  RETURN jsonb_build_object('unfiled_count', v_unfiled);
END;
$$;

REVOKE EXECUTE ON FUNCTION unfile_and_delete_folder(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION unfile_and_delete_folder(uuid) TO authenticated;
