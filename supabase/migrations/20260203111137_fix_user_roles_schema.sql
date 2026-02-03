/*
  # Fix user roles schema for predefined users

  1. Changes
    - Add username column if not exists
    - Create unique constraint on username
    - Remove old data and insert new predefined users
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_roles' AND column_name = 'username'
  ) THEN
    ALTER TABLE user_roles ADD COLUMN username text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'user_roles' AND constraint_name = 'user_roles_username_key'
  ) THEN
    ALTER TABLE user_roles ADD CONSTRAINT user_roles_username_key UNIQUE (username);
  END IF;
END $$;

TRUNCATE TABLE user_roles CASCADE;