-- Remove google_id and facebook_id columns from users table
DROP INDEX IF EXISTS idx_users_google_id;
DROP INDEX IF EXISTS idx_users_facebook_id;
ALTER TABLE users DROP COLUMN IF EXISTS google_id;
ALTER TABLE users DROP COLUMN IF EXISTS facebook_id;
