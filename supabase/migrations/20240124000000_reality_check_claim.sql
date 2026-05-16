-- C2: Atomic credit claim — prevents concurrent double-spend.
-- Returns TRUE if credit was claimed, FALSE if limit already reached.
CREATE OR REPLACE FUNCTION claim_reality_check_credit(
  p_user_id uuid,
  p_month   text,
  p_limit   int
) RETURNS boolean LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO user_monthly_usage (user_id, usage_month, reality_checks_used)
  VALUES (p_user_id, p_month, 1)
  ON CONFLICT (user_id, usage_month) DO UPDATE
    SET reality_checks_used = user_monthly_usage.reality_checks_used + 1
    WHERE user_monthly_usage.reality_checks_used < p_limit;
  RETURN FOUND;
END;
$$;

-- H5: Fix created_at column to use timestamptz (was plain timestamp).
-- All other tables in the schema use timestamptz.
ALTER TABLE reality_checks
  ALTER COLUMN created_at TYPE timestamptz USING created_at AT TIME ZONE 'UTC',
  ALTER COLUMN created_at SET NOT NULL,
  ALTER COLUMN created_at SET DEFAULT now();
