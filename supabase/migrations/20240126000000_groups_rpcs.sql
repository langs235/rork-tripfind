-- Create group and add creator as owner in one transaction
CREATE OR REPLACE FUNCTION create_group(p_user_id uuid, p_name text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_group_id uuid;
BEGIN
  INSERT INTO groups (name, created_by)
  VALUES (p_name, p_user_id)
  RETURNING id INTO v_group_id;

  INSERT INTO group_members (group_id, user_id, role)
  VALUES (v_group_id, p_user_id, 'owner');

  RETURN v_group_id;
END;
$$;

-- Join group by invite code
CREATE OR REPLACE FUNCTION join_group_by_code(p_user_id uuid, p_invite_code text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_group_id uuid;
BEGIN
  SELECT id INTO v_group_id FROM groups WHERE invite_code = p_invite_code;

  IF v_group_id IS NULL THEN
    RAISE EXCEPTION 'Invalid invite code';
  END IF;

  INSERT INTO group_members (group_id, user_id, role)
  VALUES (v_group_id, p_user_id, 'member')
  ON CONFLICT (group_id, user_id) DO NOTHING;

  UPDATE groups SET member_count = member_count + 1 WHERE id = v_group_id;

  RETURN v_group_id;
END;
$$;

-- Award referral credit
CREATE OR REPLACE FUNCTION complete_referral(p_invite_code text, p_referred_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_referrer_id uuid;
  v_month text;
BEGIN
  SELECT referrer_id INTO v_referrer_id
  FROM referrals
  WHERE invite_code = p_invite_code
    AND status = 'pending'
    AND credit_awarded = false
  LIMIT 1;

  IF v_referrer_id IS NULL THEN RETURN; END IF;

  v_month := to_char(now(), 'YYYY-MM');

  -- Award 1 reality check credit to referrer
  INSERT INTO user_monthly_usage (user_id, usage_month, reality_checks_used)
  VALUES (v_referrer_id, v_month, -1)
  ON CONFLICT (user_id, usage_month) DO UPDATE
    SET reality_checks_used = GREATEST(0, user_monthly_usage.reality_checks_used - 1);

  UPDATE referrals
  SET status = 'completed', credit_awarded = true, referred_id = p_referred_id
  WHERE invite_code = p_invite_code;
END;
$$;
