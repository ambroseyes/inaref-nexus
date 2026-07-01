-- ─────────────────────────────────────────────────────────────────────────────
-- therapist_services junction table
-- Run this in Supabase SQL Editor
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS therapist_services (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id  uuid NOT NULL REFERENCES therapists(id) ON DELETE CASCADE,
  service_id    uuid NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  is_primary    boolean NOT NULL DEFAULT false,
  status        text NOT NULL DEFAULT 'a_confirmer'
                  CHECK (status IN ('confirme', 'a_confirmer')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (therapist_id, service_id)
);

-- Enable RLS
ALTER TABLE therapist_services ENABLE ROW LEVEL SECURITY;

-- Public: read-only
CREATE POLICY "public_read_therapist_services"
  ON therapist_services FOR SELECT
  USING (true);

-- Service role: full access (our backend proxy uses service role)
-- No INSERT/UPDATE/DELETE policy needed for anon — all writes go via service_role key.

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_ts_service  ON therapist_services (service_id);
CREATE INDEX IF NOT EXISTS idx_ts_therapist ON therapist_services (therapist_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- SEED DATA — run AFTER inserting all therapists and services rows
-- Replace UUIDs with actual IDs from your database.
-- Status 'a_confirmer' is intentional per INAREF Phase 1 policy.
-- ─────────────────────────────────────────────────────────────────────────────

-- Example seed (update UUIDs to match your actual rows):
/*
INSERT INTO therapist_services (therapist_id, service_id, is_primary, status)
SELECT t.id, s.id, true, 'a_confirmer'
FROM therapists t, services s
WHERE t.full_name ILIKE '%Temgoua%' AND s.slug = 'neurologie-adulte-consultation'
ON CONFLICT (therapist_id, service_id) DO NOTHING;
*/