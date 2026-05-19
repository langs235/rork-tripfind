-- Groups table
CREATE TABLE IF NOT EXISTS groups (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  created_by uuid REFERENCES auth.users(id) NOT NULL,
  invite_code text UNIQUE NOT NULL DEFAULT substring(md5(random()::text), 1, 8),
  member_count integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Group members
CREATE TABLE IF NOT EXISTS group_members (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id uuid REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  role text DEFAULT 'member', -- 'owner' | 'member'
  joined_at timestamptz DEFAULT now(),
  UNIQUE(group_id, user_id)
);

-- Shared trips (trips shared into a group)
CREATE TABLE IF NOT EXISTS group_trips (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id uuid REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  reality_check_id uuid REFERENCES reality_checks(id),
  trip_request_id uuid REFERENCES trip_requests(id),
  shared_by uuid REFERENCES auth.users(id) NOT NULL,
  destination_name text NOT NULL,
  destination_country text NOT NULL,
  reality_score integer,
  category text, -- 'idea' | 'almost' | 'doable'
  estimated_min_price integer,
  estimated_max_price integer,
  photo_url text,
  vote_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Votes on shared trips
CREATE TABLE IF NOT EXISTS group_votes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  group_trip_id uuid REFERENCES group_trips(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  vote text NOT NULL, -- 'yes' | 'no' | 'maybe'
  created_at timestamptz DEFAULT now(),
  UNIQUE(group_trip_id, user_id)
);

-- Referrals
CREATE TABLE IF NOT EXISTS referrals (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  referrer_id uuid REFERENCES auth.users(id) NOT NULL,
  referred_id uuid REFERENCES auth.users(id),
  invite_code text NOT NULL UNIQUE,
  status text DEFAULT 'pending', -- 'pending' | 'completed'
  credit_awarded boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- RLS policies
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

-- Groups: members can read, owner can update/delete
CREATE POLICY "group_members_read" ON groups FOR SELECT TO authenticated
  USING (id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));

CREATE POLICY "group_owner_write" ON groups FOR ALL TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Group members: members of the group can read
CREATE POLICY "members_read" ON group_members FOR SELECT TO authenticated
  USING (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));

CREATE POLICY "members_insert" ON group_members FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Group trips: members can read and insert
CREATE POLICY "group_trips_read" ON group_trips FOR SELECT TO authenticated
  USING (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));

CREATE POLICY "group_trips_insert" ON group_trips FOR INSERT TO authenticated
  WITH CHECK (
    shared_by = auth.uid() AND
    group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid())
  );

-- Votes: members can read and write their own votes
CREATE POLICY "votes_read" ON group_votes FOR SELECT TO authenticated
  USING (group_trip_id IN (
    SELECT gt.id FROM group_trips gt
    JOIN group_members gm ON gm.group_id = gt.group_id
    WHERE gm.user_id = auth.uid()
  ));

CREATE POLICY "votes_write" ON group_votes FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Referrals: users can see their own
CREATE POLICY "referrals_own" ON referrals FOR ALL TO authenticated
  USING (referrer_id = auth.uid() OR referred_id = auth.uid());

-- Indexes
CREATE INDEX idx_group_members_user ON group_members(user_id);
CREATE INDEX idx_group_members_group ON group_members(group_id);
CREATE INDEX idx_group_trips_group ON group_trips(group_id, created_at DESC);
CREATE INDEX idx_group_votes_trip ON group_votes(group_trip_id);
