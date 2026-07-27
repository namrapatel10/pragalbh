-- ============================================================
-- Pragalbh Overseas - Coil Tracking System
-- MIGRATION SCRIPT (Run this if you already executed schema v1)
-- Safely adds: output_diameter, audit_logs table, new RLS
-- ============================================================

-- 1. Add output_diameter to purchases (safe: IF NOT EXISTS via exception-free approach)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'purchases'
      AND column_name  = 'output_diameter'
  ) THEN
    ALTER TABLE public.purchases
      ADD COLUMN output_diameter NUMERIC(6,2) CHECK (output_diameter > 0);
  END IF;
END
$$;

-- 2. Add output_diameter to movements
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'movements'
      AND column_name  = 'output_diameter'
  ) THEN
    ALTER TABLE public.movements
      ADD COLUMN output_diameter NUMERIC(6,2);
  END IF;
END
$$;

-- 3. Create audit_logs table
CREATE TABLE IF NOT EXISTS public.audit_logs (
    log_id       UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    actor        TEXT        NOT NULL DEFAULT 'Staff Member',
    action       TEXT        NOT NULL,
    table_name   TEXT        NOT NULL,
    record_id    UUID,
    old_value    JSONB,
    new_value    JSONB,
    created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Indexes for audit_logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_table  ON public.audit_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_record ON public.audit_logs(record_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);

-- 5. Enable RLS on audit_logs
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies for audit_logs
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'audit_logs' AND policyname = 'Allow public read audit_logs'
  ) THEN
    CREATE POLICY "Allow public read audit_logs"
      ON public.audit_logs FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'audit_logs' AND policyname = 'Allow public insert audit_logs'
  ) THEN
    CREATE POLICY "Allow public insert audit_logs"
      ON public.audit_logs FOR INSERT WITH CHECK (true);
  END IF;
END
$$;

-- 7. Add DELETE policies to companies / purchases / movements
--    (only if they don't already exist)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'companies' AND policyname = 'Allow public delete companies'
  ) THEN
    CREATE POLICY "Allow public delete companies"
      ON public.companies FOR DELETE USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'purchases' AND policyname = 'Allow public delete purchases'
  ) THEN
    CREATE POLICY "Allow public delete purchases"
      ON public.purchases FOR DELETE USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'movements' AND policyname = 'Allow public delete movements'
  ) THEN
    CREATE POLICY "Allow public delete movements"
      ON public.movements FOR DELETE USING (true);
  END IF;
END
$$;
