-- ============================================================
-- Pragalbh Overseas - Coil Tracking System
-- MIGRATION SCRIPT v3 (Run this in Supabase SQL Editor)
-- Adds: returned_date column to movements table
-- Updates: status CHECK constraint on movements table
-- ============================================================

-- 1. Add returned_date column if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'movements'
      AND column_name  = 'returned_date'
  ) THEN
    ALTER TABLE public.movements
      ADD COLUMN returned_date DATE;
  END IF;
END
$$;

-- 2. Drop existing restrictive CHECK constraint on status if present
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'movements_status_check'
  ) THEN
    ALTER TABLE public.movements DROP CONSTRAINT movements_status_check;
  END IF;
END
$$;

-- 3. Add updated CHECK constraint for movement statuses
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'movements_status_check_v3'
  ) THEN
    ALTER TABLE public.movements
      ADD CONSTRAINT movements_status_check_v3
      CHECK (status IN ('Pending', 'In Process', 'Completed', 'Dispatched', 'Received', 'In Processing'));
  END IF;
END
$$;
