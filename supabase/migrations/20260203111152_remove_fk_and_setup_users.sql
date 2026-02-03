/*
  # Remove FK constraint to allow predefined users

  1. Changes
    - Remove foreign key constraint on user_id
    - Make user_id nullable
    - Setup is now username-based instead of user_id based
*/

ALTER TABLE user_roles DROP CONSTRAINT IF EXISTS user_roles_user_id_fkey;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_roles' AND column_name = 'user_id' AND is_nullable = 'NO'
  ) THEN
    ALTER TABLE user_roles ALTER COLUMN user_id DROP NOT NULL;
  END IF;
END $$;

DELETE FROM user_roles;

INSERT INTO user_roles (email, username, role, revealed)
VALUES
  ('j.nutbrown@wedding.local', 'J.Nutbrown', 'groomsman', false),
  ('p.butler@wedding.local', 'P.Butler', 'groomsman', false),
  ('k.sumner@wedding.local', 'K.Sumner', 'bestman', false),
  ('m.sollis@wedding.local', 'M.Sollis', 'admin', false);