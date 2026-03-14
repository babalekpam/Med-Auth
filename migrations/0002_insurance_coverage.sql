ALTER TABLE authorizations ADD COLUMN IF NOT EXISTS member_id TEXT;
ALTER TABLE authorizations ADD COLUMN IF NOT EXISTS group_number TEXT;
ALTER TABLE authorizations ADD COLUMN IF NOT EXISTS subscriber_name TEXT;
ALTER TABLE authorizations ADD COLUMN IF NOT EXISTS subscriber_dob TEXT;
ALTER TABLE authorizations ADD COLUMN IF NOT EXISTS plan_type TEXT;
