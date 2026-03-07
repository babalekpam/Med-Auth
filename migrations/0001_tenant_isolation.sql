-- Migration: Add multi-tenant isolation
-- Run ONCE on existing databases. Safe to run on fresh databases too.

-- 1. Create practices table
CREATE TABLE IF NOT EXISTS practices (
  id          VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  plan        TEXT NOT NULL DEFAULT 'trial',
  owner_id    VARCHAR,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
  settings    JSONB DEFAULT '{}'::jsonb
);

-- 2. Add practiceId to users (nullable first for migration safety)
ALTER TABLE users ADD COLUMN IF NOT EXISTS practice_id VARCHAR;
ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at  TIMESTAMP NOT NULL DEFAULT NOW();

-- 3. Add practiceId to authorizations
ALTER TABLE authorizations ADD COLUMN IF NOT EXISTS practice_id VARCHAR;
ALTER TABLE authorizations ADD COLUMN IF NOT EXISTS updated_at  TIMESTAMP NOT NULL DEFAULT NOW();

-- 4. For existing users with no practiceId — create a practice per user
-- (Only runs if there are orphaned users)
DO $$
DECLARE
  u RECORD;
  pid VARCHAR;
BEGIN
  FOR u IN SELECT * FROM users WHERE practice_id IS NULL LOOP
    INSERT INTO practices (name, owner_id) 
    VALUES (COALESCE(u.practice_name, 'My Practice'), u.id)
    RETURNING id INTO pid;
    
    UPDATE users SET practice_id = pid WHERE id = u.id;
  END LOOP;
END $$;

-- 5. Back-fill authorizations with their submitter's practiceId
UPDATE authorizations a
SET practice_id = u.practice_id
FROM users u
WHERE a.user_id = u.id
AND a.practice_id IS NULL;

-- 6. Now make columns NOT NULL
ALTER TABLE users          ALTER COLUMN practice_id SET NOT NULL;
ALTER TABLE authorizations ALTER COLUMN practice_id SET NOT NULL;

-- 7. Create indexes for fast tenant scoping
CREATE INDEX IF NOT EXISTS idx_users_practice_id          ON users(practice_id);
CREATE INDEX IF NOT EXISTS idx_authorizations_practice_id ON authorizations(practice_id);
CREATE INDEX IF NOT EXISTS idx_authorizations_status      ON authorizations(status);
CREATE INDEX IF NOT EXISTS idx_authorizations_submitted   ON authorizations(submitted DESC);

COMMENT ON COLUMN users.practice_id          IS 'Tenant isolation key — every query must filter by this';
COMMENT ON COLUMN authorizations.practice_id IS 'Tenant isolation key — every query must filter by this';
