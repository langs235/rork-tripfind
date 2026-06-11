-- ─────────────────────────────────────────────
-- Social Layer: user_profiles, friendships,
-- conversations, conversation_members, messages
-- ─────────────────────────────────────────────

-- ── Tables (created first; policies follow once all tables exist) ──

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username     TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url   TEXT,
  bio          TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- FKs reference user_profiles (not auth.users) so PostgREST can resolve
-- embedded joins like user_profiles!friendships_requester_id_fkey.
-- Deletion still cascades from auth.users through user_profiles.
CREATE TABLE IF NOT EXISTS public.friendships (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  addressee_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  status       TEXT NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending', 'accepted', 'declined', 'blocked')),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (requester_id, addressee_id)
);

CREATE TABLE IF NOT EXISTS public.conversations (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type       TEXT NOT NULL DEFAULT 'dm' CHECK (type IN ('dm', 'group')),
  name       TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  trip_id    TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.conversation_members (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  joined_at       TIMESTAMPTZ DEFAULT NOW(),
  last_read_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id       UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  content         TEXT NOT NULL,
  message_type    TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'trip_share', 'system')),
  trip_payload    JSONB,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  edited_at       TIMESTAMPTZ
);

-- Retarget FKs to user_profiles if the tables were previously created
-- pointing at auth.users (PostgREST embeds need FKs to user_profiles).
ALTER TABLE public.friendships
  DROP CONSTRAINT IF EXISTS friendships_requester_id_fkey,
  ADD CONSTRAINT friendships_requester_id_fkey
    FOREIGN KEY (requester_id) REFERENCES public.user_profiles(id) ON DELETE CASCADE;
ALTER TABLE public.friendships
  DROP CONSTRAINT IF EXISTS friendships_addressee_id_fkey,
  ADD CONSTRAINT friendships_addressee_id_fkey
    FOREIGN KEY (addressee_id) REFERENCES public.user_profiles(id) ON DELETE CASCADE;
ALTER TABLE public.conversation_members
  DROP CONSTRAINT IF EXISTS conversation_members_user_id_fkey,
  ADD CONSTRAINT conversation_members_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES public.user_profiles(id) ON DELETE CASCADE;
ALTER TABLE public.messages
  DROP CONSTRAINT IF EXISTS messages_sender_id_fkey,
  ADD CONSTRAINT messages_sender_id_fkey
    FOREIGN KEY (sender_id) REFERENCES public.user_profiles(id) ON DELETE CASCADE;

-- ── RLS ──────────────────────────────────────

ALTER TABLE public.user_profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages             ENABLE ROW LEVEL SECURITY;

-- user_profiles
DROP POLICY IF EXISTS "user_profiles_select_authenticated" ON public.user_profiles;
CREATE POLICY "user_profiles_select_authenticated"
  ON public.user_profiles FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "user_profiles_insert_own" ON public.user_profiles;
CREATE POLICY "user_profiles_insert_own"
  ON public.user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "user_profiles_update_own" ON public.user_profiles;
CREATE POLICY "user_profiles_update_own"
  ON public.user_profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "user_profiles_delete_own" ON public.user_profiles;
CREATE POLICY "user_profiles_delete_own"
  ON public.user_profiles FOR DELETE
  TO authenticated
  USING (id = auth.uid());

-- friendships
DROP POLICY IF EXISTS "friendships_select_parties" ON public.friendships;
CREATE POLICY "friendships_select_parties"
  ON public.friendships FOR SELECT
  TO authenticated
  USING (requester_id = auth.uid() OR addressee_id = auth.uid());

DROP POLICY IF EXISTS "friendships_insert_requester" ON public.friendships;
CREATE POLICY "friendships_insert_requester"
  ON public.friendships FOR INSERT
  TO authenticated
  WITH CHECK (requester_id = auth.uid());

DROP POLICY IF EXISTS "friendships_update_addressee" ON public.friendships;
CREATE POLICY "friendships_update_addressee"
  ON public.friendships FOR UPDATE
  TO authenticated
  USING (addressee_id = auth.uid())
  WITH CHECK (addressee_id = auth.uid());

DROP POLICY IF EXISTS "friendships_delete_parties" ON public.friendships;
CREATE POLICY "friendships_delete_parties"
  ON public.friendships FOR DELETE
  TO authenticated
  USING (requester_id = auth.uid() OR addressee_id = auth.uid());

-- conversations
DROP POLICY IF EXISTS "conversations_select_members" ON public.conversations;
CREATE POLICY "conversations_select_members"
  ON public.conversations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = conversations.id
        AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "conversations_insert_authenticated" ON public.conversations;
CREATE POLICY "conversations_insert_authenticated"
  ON public.conversations FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "conversations_update_creator" ON public.conversations;
CREATE POLICY "conversations_update_creator"
  ON public.conversations FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- conversation_members
DROP POLICY IF EXISTS "conv_members_select_self" ON public.conversation_members;
CREATE POLICY "conv_members_select_self"
  ON public.conversation_members FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "conv_members_insert_authenticated" ON public.conversation_members;
CREATE POLICY "conv_members_insert_authenticated"
  ON public.conversation_members FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "conv_members_update_self" ON public.conversation_members;
CREATE POLICY "conv_members_update_self"
  ON public.conversation_members FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "conv_members_delete_self" ON public.conversation_members;
CREATE POLICY "conv_members_delete_self"
  ON public.conversation_members FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- messages
DROP POLICY IF EXISTS "messages_select_members" ON public.messages;
CREATE POLICY "messages_select_members"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = messages.conversation_id
        AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "messages_insert_members" ON public.messages;
CREATE POLICY "messages_insert_members"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = messages.conversation_id
        AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "messages_update_sender" ON public.messages;
CREATE POLICY "messages_update_sender"
  ON public.messages FOR UPDATE
  TO authenticated
  USING (sender_id = auth.uid())
  WITH CHECK (sender_id = auth.uid());

-- ── Enable realtime on messages & conversations ──
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
EXCEPTION WHEN duplicate_object THEN NULL;
END;
$$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
EXCEPTION WHEN duplicate_object THEN NULL;
END;
$$;
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_members;
EXCEPTION WHEN duplicate_object THEN NULL;
END;
$$;

-- ── Indexes ──────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_friendships_requester ON public.friendships (requester_id);
CREATE INDEX IF NOT EXISTS idx_friendships_addressee ON public.friendships (addressee_id);
CREATE INDEX IF NOT EXISTS idx_conv_members_user    ON public.conversation_members (user_id);
CREATE INDEX IF NOT EXISTS idx_conv_members_conv    ON public.conversation_members (conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_conv        ON public.messages (conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON public.user_profiles (username);

-- ── user_profiles auto-creation trigger ──────
CREATE OR REPLACE FUNCTION public.create_user_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  suffix_num INT := 0;
BEGIN
  base_username := LOWER(
    REGEXP_REPLACE(
      COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        SPLIT_PART(NEW.email, '@', 1),
        'user'
      ),
      '[^a-z0-9_]', '', 'g'
    )
  );

  IF LENGTH(base_username) < 3 THEN
    base_username := 'user' || base_username;
  END IF;
  IF LENGTH(base_username) > 24 THEN
    base_username := SUBSTRING(base_username, 1, 24);
  END IF;

  final_username := base_username;
  LOOP
    EXIT WHEN NOT EXISTS (
      SELECT 1 FROM public.user_profiles WHERE username = final_username
    );
    suffix_num := suffix_num + 1;
    final_username := SUBSTRING(base_username, 1, 20) || suffix_num::TEXT;
  END LOOP;

  INSERT INTO public.user_profiles (id, username, display_name)
  VALUES (
    NEW.id,
    final_username,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      SPLIT_PART(NEW.email, '@', 1)
    )
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.create_user_profile();

-- Backfill profiles for existing users who don't have one
DO $$
DECLARE
  u RECORD;
  base_username TEXT;
  final_username TEXT;
  suffix_num INT;
BEGIN
  FOR u IN
    SELECT au.id, au.email, au.raw_user_meta_data
    FROM auth.users au
    WHERE NOT EXISTS (SELECT 1 FROM public.user_profiles p WHERE p.id = au.id)
  LOOP
    base_username := LOWER(
      REGEXP_REPLACE(
        COALESCE(
          u.raw_user_meta_data->>'full_name',
          SPLIT_PART(u.email, '@', 1),
          'user'
        ),
        '[^a-z0-9_]', '', 'g'
      )
    );
    IF LENGTH(base_username) < 3 THEN
      base_username := 'user' || base_username;
    END IF;
    IF LENGTH(base_username) > 24 THEN
      base_username := SUBSTRING(base_username, 1, 24);
    END IF;

    suffix_num := 0;
    final_username := base_username;
    LOOP
      EXIT WHEN NOT EXISTS (
        SELECT 1 FROM public.user_profiles WHERE username = final_username
      );
      suffix_num := suffix_num + 1;
      final_username := SUBSTRING(base_username, 1, 20) || suffix_num::TEXT;
    END LOOP;

    INSERT INTO public.user_profiles (id, username, display_name)
    VALUES (
      u.id,
      final_username,
      COALESCE(
        u.raw_user_meta_data->>'full_name',
        SPLIT_PART(u.email, '@', 1)
      )
    )
    ON CONFLICT (id) DO NOTHING;
  END LOOP;
END;
$$;
