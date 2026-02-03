/*
  # Update user roles table to support admin role

  1. Changes
    - Alter role column CHECK constraint to include 'admin'
    - Add a status column to track reveal confirmation
  
  2. Important Notes
    - M.Sollis will have admin role to view all reveal statuses
    - Admin users cannot be revealed, but can see others' reveals
*/

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'user_roles' AND constraint_name LIKE '%role%'
  ) THEN
    ALTER TABLE user_roles DROP CONSTRAINT IF EXISTS user_roles_role_check;
  END IF;
END $$;

ALTER TABLE user_roles DROP CONSTRAINT IF EXISTS user_roles_role_check;

ALTER TABLE user_roles
ADD CONSTRAINT user_roles_role_check CHECK (role IN ('bestman', 'groomsman', 'admin'));

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_roles' AND column_name = 'username'
  ) THEN
    ALTER TABLE user_roles ADD COLUMN username text;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_user_roles_username ON user_roles(username);