-- Workout Tracker PWA (GymBr0) - Idempotent Supabase Schema & RLS
-- Runnable in one shot in the Supabase SQL Editor.

-- ============================================================================
-- 1. TABLES & INDEXES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  goal_text TEXT NOT NULL DEFAULT '',
  height_cm SMALLINT CHECK (height_cm IS NULL OR height_cm BETWEEN 100 AND 250),
  weight_kg NUMERIC(5, 1) CHECK (weight_kg IS NULL OR weight_kg BETWEEN 25 AND 350),
  share_history_with_group BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS height_cm SMALLINT CHECK (height_cm IS NULL OR height_cm BETWEEN 100 AND 250),
  ADD COLUMN IF NOT EXISTS weight_kg NUMERIC(5, 1) CHECK (weight_kg IS NULL OR weight_kg BETWEEN 25 AND 350),
  ADD COLUMN IF NOT EXISTS share_history_with_group BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_email_lower
  ON public.profiles (LOWER(email));

CREATE TABLE IF NOT EXISTS public.programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  program_json JSONB NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, client_id)
);

CREATE INDEX IF NOT EXISTS idx_programs_user_active
  ON public.programs (user_id, is_active DESC, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  program_id UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  program_client_id TEXT,
  client_id TEXT NOT NULL,
  workout_date DATE NOT NULL,
  day_id TEXT NOT NULL,
  day_name TEXT NOT NULL DEFAULT '',
  duration_min INTEGER,
  fatigue SMALLINT CHECK (fatigue IS NULL OR fatigue BETWEEN 1 AND 3),
  notes TEXT,
  total_sets INTEGER NOT NULL DEFAULT 0,
  total_volume_kg NUMERIC(10, 2) NOT NULL DEFAULT 0,
  sore_muscles TEXT[] NOT NULL DEFAULT '{}',
  soreness_logged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, client_id)
);

ALTER TABLE public.workout_sessions
  ADD COLUMN IF NOT EXISTS sore_muscles TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS soreness_logged_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_date
  ON public.workout_sessions (user_id, workout_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_workout_sessions_program_id
  ON public.workout_sessions (program_id);

CREATE TABLE IF NOT EXISTS public.workout_sets (
  id BIGSERIAL PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.workout_sessions(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL DEFAULT '',
  set_index INTEGER NOT NULL,
  weight_kg NUMERIC(7, 2),
  reps INTEGER NOT NULL CHECK (reps > 0),
  UNIQUE (session_id, exercise_id, set_index)
);

-- The UNIQUE constraint above already indexes the same columns.

CREATE TABLE IF NOT EXISTS public.walks (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  walk_date DATE NOT NULL,
  distance_km NUMERIC(5, 2) CHECK (distance_km IS NULL OR (distance_km >= 0 AND distance_km <= 999.99)),
  feeling TEXT CHECK (feeling IS NULL OR feeling IN ('energized', 'normal', 'tired')),
  tempo TEXT CHECK (tempo IS NULL OR (tempo = ANY (ARRAY['light'::text, 'moderate'::text, 'high'::text]))),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, walk_date)
);

ALTER TABLE public.walks
  ADD COLUMN IF NOT EXISTS distance_km NUMERIC(5, 2) CHECK (distance_km IS NULL OR (distance_km >= 0 AND distance_km <= 999.99)),
  ADD COLUMN IF NOT EXISTS feeling TEXT CHECK (feeling IS NULL OR feeling IN ('energized', 'normal', 'tired')),
  ADD COLUMN IF NOT EXISTS tempo TEXT CHECK (tempo IS NULL OR (tempo = ANY (ARRAY['light'::text, 'moderate'::text, 'high'::text])));

CREATE INDEX IF NOT EXISTS idx_walks_user_date
  ON public.walks (user_id, walk_date DESC);

CREATE TABLE IF NOT EXISTS public.ai_analyses (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  analysis_text TEXT NOT NULL,
  session_count INTEGER NOT NULL DEFAULT 0,
  model TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_groups_created_by
  ON public.groups (created_by);

CREATE TABLE IF NOT EXISTS public.group_members (
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (group_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_group_members_user
  ON public.group_members (user_id);

CREATE TABLE IF NOT EXISTS public.group_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  invited_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (group_id, email)
);

CREATE INDEX IF NOT EXISTS idx_group_invites_email_lower
  ON public.group_invites (LOWER(email));

CREATE INDEX IF NOT EXISTS idx_group_invites_invited_by
  ON public.group_invites (invited_by);

CREATE TABLE IF NOT EXISTS public.group_feed_items (
  id BIGSERIAL PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL DEFAULT '',
  item_type TEXT NOT NULL CHECK (item_type IN ('message', 'workout_summary', 'system', 'gif', 'program_share', 'walk_summary')),
  body TEXT,
  session_id UUID REFERENCES public.workout_sessions(id) ON DELETE SET NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.group_feed_items
  DROP CONSTRAINT IF EXISTS group_feed_items_item_type_check;
ALTER TABLE public.group_feed_items
  ADD CONSTRAINT group_feed_items_item_type_check
  CHECK (item_type IN ('message', 'workout_summary', 'system', 'gif', 'program_share', 'walk_summary'));

CREATE INDEX IF NOT EXISTS idx_group_feed_group_id
  ON public.group_feed_items (group_id, id DESC);

CREATE INDEX IF NOT EXISTS idx_group_feed_user_id
  ON public.group_feed_items (user_id);

CREATE INDEX IF NOT EXISTS idx_group_feed_session_id
  ON public.group_feed_items (session_id)
  WHERE session_id IS NOT NULL;

-- ============================================================================
-- 2. RLS HELPERS (SECURITY DEFINER TO PREVENT INFINITE RECURSION)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_group_member(p_group_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.group_members gm
    WHERE gm.group_id = p_group_id
      AND gm.user_id = (SELECT auth.uid())
  );
$$;

CREATE OR REPLACE FUNCTION public.shares_group_with(p_other_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.group_members a
    JOIN public.group_members b ON a.group_id = b.group_id
    WHERE a.user_id = (SELECT auth.uid())
      AND b.user_id = p_other_user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.can_view_member_history(p_target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT (p_target_user_id = (SELECT auth.uid()))
    OR (
      public.shares_group_with(p_target_user_id)
      AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = p_target_user_id
          AND p.share_history_with_group = TRUE
      )
    );
$$;

REVOKE ALL ON FUNCTION public.is_group_member(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_group_member(UUID) TO authenticated;
REVOKE ALL ON FUNCTION public.shares_group_with(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.shares_group_with(UUID) TO authenticated;
REVOKE ALL ON FUNCTION public.can_view_member_history(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_view_member_history(UUID) TO authenticated;

-- ============================================================================
-- 3. ROW LEVEL SECURITY, DATA API GRANTS & POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.walks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_feed_items ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.programs,
  public.workout_sessions,
  public.workout_sets,
  public.walks,
  public.ai_analyses,
  public.groups,
  public.group_members,
  public.group_invites,
  public.group_feed_items
TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE
  public.workout_sets_id_seq,
  public.walks_id_seq,
  public.group_feed_items_id_seq
TO authenticated;

-- profiles
DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT
  TO authenticated
  USING (id = (SELECT auth.uid()) OR public.shares_group_with(id));

DROP POLICY IF EXISTS "profiles_insert" ON public.profiles;
CREATE POLICY "profiles_insert" ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "profiles_update" ON public.profiles;
CREATE POLICY "profiles_update" ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

-- programs
DROP POLICY IF EXISTS "programs_all_own" ON public.programs;
DROP POLICY IF EXISTS "programs_select" ON public.programs;
CREATE POLICY "programs_select" ON public.programs
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (is_active = TRUE AND public.shares_group_with(user_id))
  );

DROP POLICY IF EXISTS "programs_insert" ON public.programs;
CREATE POLICY "programs_insert" ON public.programs
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "programs_update" ON public.programs;
CREATE POLICY "programs_update" ON public.programs
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "programs_delete" ON public.programs;
CREATE POLICY "programs_delete" ON public.programs
  FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- workout_sessions
DROP POLICY IF EXISTS "workout_sessions_all_own" ON public.workout_sessions;
DROP POLICY IF EXISTS "workout_sessions_select" ON public.workout_sessions;
CREATE POLICY "workout_sessions_select" ON public.workout_sessions
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.can_view_member_history(user_id));

DROP POLICY IF EXISTS "workout_sessions_insert" ON public.workout_sessions;
CREATE POLICY "workout_sessions_insert" ON public.workout_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "workout_sessions_update" ON public.workout_sessions;
CREATE POLICY "workout_sessions_update" ON public.workout_sessions
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "workout_sessions_delete" ON public.workout_sessions;
CREATE POLICY "workout_sessions_delete" ON public.workout_sessions
  FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- workout_sets
DROP POLICY IF EXISTS "workout_sets_all_own" ON public.workout_sets;
DROP POLICY IF EXISTS "workout_sets_select" ON public.workout_sets;
CREATE POLICY "workout_sets_select" ON public.workout_sets
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.workout_sessions s
      WHERE s.id = session_id
        AND (
          s.user_id = (SELECT auth.uid())
          OR public.can_view_member_history(s.user_id)
        )
    )
  );

DROP POLICY IF EXISTS "workout_sets_insert" ON public.workout_sets;
CREATE POLICY "workout_sets_insert" ON public.workout_sets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.workout_sessions s
      WHERE s.id = session_id
        AND s.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "workout_sets_update" ON public.workout_sets;
CREATE POLICY "workout_sets_update" ON public.workout_sets
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.workout_sessions s
      WHERE s.id = session_id
        AND s.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.workout_sessions s
      WHERE s.id = session_id
        AND s.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "workout_sets_delete" ON public.workout_sets;
CREATE POLICY "workout_sets_delete" ON public.workout_sets
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.workout_sessions s
      WHERE s.id = session_id
        AND s.user_id = (SELECT auth.uid())
    )
  );

-- walks
DROP POLICY IF EXISTS "walks_all_own" ON public.walks;
CREATE POLICY "walks_all_own" ON public.walks
  FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- ai_analyses
DROP POLICY IF EXISTS "ai_analyses_all_own" ON public.ai_analyses;
CREATE POLICY "ai_analyses_all_own" ON public.ai_analyses
  FOR ALL
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- groups
DROP POLICY IF EXISTS "groups_select" ON public.groups;
CREATE POLICY "groups_select" ON public.groups
  FOR SELECT
  TO authenticated
  USING (public.is_group_member(id));

DROP POLICY IF EXISTS "groups_update" ON public.groups;
CREATE POLICY "groups_update" ON public.groups
  FOR UPDATE
  TO authenticated
  USING (created_by = (SELECT auth.uid()))
  WITH CHECK (created_by = (SELECT auth.uid()));

-- group_members
DROP POLICY IF EXISTS "group_members_select" ON public.group_members;
CREATE POLICY "group_members_select" ON public.group_members
  FOR SELECT
  TO authenticated
  USING (public.is_group_member(group_id));

-- group_invites
DROP POLICY IF EXISTS "group_invites_select" ON public.group_invites;
CREATE POLICY "group_invites_select" ON public.group_invites
  FOR SELECT
  TO authenticated
  USING (public.is_group_member(group_id));

DROP POLICY IF EXISTS "group_invites_delete" ON public.group_invites;
CREATE POLICY "group_invites_delete" ON public.group_invites
  FOR DELETE
  TO authenticated
  USING (public.is_group_member(group_id));

-- group_feed_items
DROP POLICY IF EXISTS "group_feed_items_select" ON public.group_feed_items;
CREATE POLICY "group_feed_items_select" ON public.group_feed_items
  FOR SELECT
  TO authenticated
  USING (public.is_group_member(group_id));

DROP POLICY IF EXISTS "group_feed_items_insert" ON public.group_feed_items;
CREATE POLICY "group_feed_items_insert" ON public.group_feed_items
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_group_member(group_id) AND user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "group_feed_items_delete" ON public.group_feed_items;
CREATE POLICY "group_feed_items_delete" ON public.group_feed_items
  FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ============================================================================
-- 4. AUTH TRIGGER: AUTO-CREATE PROFILE & ACCEPT PENDING GROUP INVITES
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT;
  v_name TEXT;
  inv RECORD;
BEGIN
  v_email := LOWER(COALESCE(NEW.email, ''));
  v_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    NULLIF(split_part(v_email, '@', 1), ''),
    'Sporcu'
  );

  INSERT INTO public.profiles (id, email, display_name)
  VALUES (NEW.id, v_email, v_name)
  ON CONFLICT (id) DO NOTHING;

  FOR inv IN
    SELECT id, group_id
    FROM public.group_invites
    WHERE LOWER(email) = v_email
  LOOP
    INSERT INTO public.group_members (group_id, user_id, role)
    VALUES (inv.group_id, NEW.id, 'member')
    ON CONFLICT (group_id, user_id) DO NOTHING;

    INSERT INTO public.group_feed_items (group_id, user_id, sender_name, item_type, body, payload)
    VALUES (
      inv.group_id,
      NEW.id,
      v_name,
      'system',
      v_name || ' gruba katıldı',
      jsonb_build_object('event', 'joined', 'name', v_name)
    );

    DELETE FROM public.group_invites WHERE id = inv.id;
  END LOOP;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 5. RPC FUNCTIONS (GROUP MANAGEMENT)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.create_group_with_members(
  p_name TEXT,
  p_emails TEXT[] DEFAULT '{}'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_name TEXT;
  v_caller_email TEXT;
  v_caller_name TEXT;
  v_group public.groups%ROWTYPE;
  v_raw_email TEXT;
  v_target_id UUID;
  v_target_name TEXT;
  v_member_name TEXT;
  v_added TEXT[] := ARRAY[]::TEXT[];
  v_invited TEXT[] := ARRAY[]::TEXT[];
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  v_name := TRIM(COALESCE(p_name, ''));
  IF char_length(v_name) < 2 OR char_length(v_name) > 60 THEN
    RAISE EXCEPTION 'INVALID_GROUP_NAME';
  END IF;

  SELECT LOWER(COALESCE(email, '')), display_name
    INTO v_caller_email, v_caller_name
  FROM public.profiles
  WHERE id = v_uid;

  IF NOT FOUND THEN
    SELECT
      LOWER(COALESCE(email, '')),
      COALESCE(
        NULLIF(TRIM(raw_user_meta_data->>'full_name'), ''),
        NULLIF(split_part(LOWER(COALESCE(email, '')), '@', 1), ''),
        'Sporcu'
      )
      INTO v_caller_email, v_caller_name
    FROM auth.users
    WHERE id = v_uid;

    v_caller_email := COALESCE(v_caller_email, '');
    v_caller_name := COALESCE(NULLIF(v_caller_name, ''), 'Sporcu');

    INSERT INTO public.profiles (id, email, display_name)
    VALUES (v_uid, v_caller_email, v_caller_name)
    ON CONFLICT (id) DO NOTHING;
  ELSE
    v_caller_email := COALESCE(v_caller_email, '');
    v_caller_name := COALESCE(
      NULLIF(TRIM(v_caller_name), ''),
      NULLIF(split_part(v_caller_email, '@', 1), ''),
      'Sporcu'
    );
  END IF;

  INSERT INTO public.groups (name, created_by)
  VALUES (v_name, v_uid)
  RETURNING * INTO v_group;

  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (v_group.id, v_uid, 'owner');

  INSERT INTO public.group_feed_items (group_id, user_id, sender_name, item_type, body, payload)
  VALUES (
    v_group.id,
    v_uid,
    v_caller_name,
    'system',
    v_caller_name || ' grubu oluşturdu',
    jsonb_build_object('event', 'created', 'name', v_caller_name)
  );

  IF p_emails IS NOT NULL THEN
    FOR v_raw_email IN
      SELECT DISTINCT LOWER(TRIM(e))
      FROM unnest(p_emails) AS e
      WHERE TRIM(COALESCE(e, '')) <> ''
    LOOP
      IF v_raw_email = v_caller_email THEN
        CONTINUE;
      END IF;

      IF v_raw_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
        CONTINUE;
      END IF;

      SELECT id, display_name
        INTO v_target_id, v_target_name
      FROM public.profiles
      WHERE LOWER(email) = v_raw_email
      LIMIT 1;

      IF FOUND THEN
        INSERT INTO public.group_members (group_id, user_id, role)
        VALUES (v_group.id, v_target_id, 'member')
        ON CONFLICT (group_id, user_id) DO NOTHING;

        IF FOUND THEN
          v_member_name := COALESCE(
            NULLIF(TRIM(v_target_name), ''),
            NULLIF(split_part(v_raw_email, '@', 1), ''),
            'Sporcu'
          );

          INSERT INTO public.group_feed_items (group_id, user_id, sender_name, item_type, body, payload)
          VALUES (
            v_group.id,
            v_target_id,
            v_member_name,
            'system',
            v_member_name || ' gruba eklendi',
            jsonb_build_object('event', 'added', 'name', v_member_name)
          );

          v_added := array_append(v_added, v_raw_email);
        END IF;
      ELSE
        INSERT INTO public.group_invites (group_id, email, invited_by)
        VALUES (v_group.id, v_raw_email, v_uid)
        ON CONFLICT (group_id, email) DO NOTHING;

        IF FOUND THEN
          v_invited := array_append(v_invited, v_raw_email);
        END IF;
      END IF;
    END LOOP;
  END IF;

  RETURN jsonb_build_object(
    'group', to_jsonb(v_group),
    'addedEmails', to_jsonb(v_added),
    'invitedEmails', to_jsonb(v_invited)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.add_group_member_by_email(
  p_group_id UUID,
  p_email TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_email TEXT;
  v_target_id UUID;
  v_target_name TEXT;
  v_member_name TEXT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL OR NOT public.is_group_member(p_group_id) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  v_email := LOWER(TRIM(COALESCE(p_email, '')));
  IF v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'INVALID_EMAIL';
  END IF;

  SELECT id, display_name
    INTO v_target_id, v_target_name
  FROM public.profiles
  WHERE LOWER(email) = v_email
  LIMIT 1;

  IF FOUND THEN
    IF EXISTS (
      SELECT 1
      FROM public.group_members
      WHERE group_id = p_group_id
        AND user_id = v_target_id
    ) THEN
      RETURN jsonb_build_object(
        'status', 'already_member',
        'email', v_email
      );
    END IF;

    INSERT INTO public.group_members (group_id, user_id, role)
    VALUES (p_group_id, v_target_id, 'member')
    ON CONFLICT (group_id, user_id) DO NOTHING;

    v_member_name := COALESCE(
      NULLIF(TRIM(v_target_name), ''),
      NULLIF(split_part(v_email, '@', 1), ''),
      'Sporcu'
    );

    INSERT INTO public.group_feed_items (group_id, user_id, sender_name, item_type, body, payload)
    VALUES (
      p_group_id,
      v_target_id,
      v_member_name,
      'system',
      v_member_name || ' gruba eklendi',
      jsonb_build_object('event', 'added', 'name', v_member_name)
    );

    RETURN jsonb_build_object(
      'status', 'added',
      'email', v_email,
      'displayName', v_member_name
    );
  ELSE
    INSERT INTO public.group_invites (group_id, email, invited_by)
    VALUES (p_group_id, v_email, v_uid)
    ON CONFLICT (group_id, email) DO NOTHING;

    RETURN jsonb_build_object(
      'status', 'invited',
      'email', v_email
    );
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.leave_group(p_group_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_caller_name TEXT;
  v_remaining INTEGER;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL OR NOT public.is_group_member(p_group_id) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  SELECT COALESCE(
    NULLIF(TRIM(display_name), ''),
    NULLIF(split_part(LOWER(COALESCE(email, '')), '@', 1), ''),
    'Sporcu'
  )
    INTO v_caller_name
  FROM public.profiles
  WHERE id = v_uid;

  v_caller_name := COALESCE(v_caller_name, 'Sporcu');

  PERFORM 1 FROM public.groups WHERE id=p_group_id FOR UPDATE;
  DELETE FROM public.group_members
  WHERE group_id = p_group_id
    AND user_id = v_uid;

  SELECT COUNT(*)
    INTO v_remaining
  FROM public.group_members
  WHERE group_id = p_group_id;

  IF v_remaining = 0 THEN
    DELETE FROM public.groups WHERE id = p_group_id;
  ELSE
    INSERT INTO public.group_feed_items (group_id, user_id, sender_name, item_type, body, payload)
    VALUES (
      p_group_id,
      v_uid,
      v_caller_name,
      'system',
      v_caller_name || ' gruptan ayrıldı',
      jsonb_build_object('event', 'left', 'name', v_caller_name)
    );

    IF NOT EXISTS (
      SELECT 1
      FROM public.group_members
      WHERE group_id = p_group_id
        AND role = 'owner'
    ) THEN
      UPDATE public.group_members
      SET role = 'owner'
      WHERE group_id = p_group_id
        AND user_id = (
          SELECT user_id
          FROM public.group_members
          WHERE group_id = p_group_id
          ORDER BY joined_at ASC, user_id ASC
          LIMIT 1
        );
    END IF;
    UPDATE public.groups SET created_by=(
      SELECT user_id FROM public.group_members
      WHERE group_id=p_group_id AND role='owner' ORDER BY joined_at,user_id LIMIT 1
    ) WHERE id=p_group_id AND created_by=v_uid;
  END IF;

  RETURN jsonb_build_object('ok', true);
END;
$$;

REVOKE ALL ON FUNCTION public.create_group_with_members(TEXT, TEXT[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_group_with_members(TEXT, TEXT[]) TO authenticated;

REVOKE ALL ON FUNCTION public.add_group_member_by_email(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.add_group_member_by_email(UUID, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.leave_group(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.leave_group(UUID) TO authenticated;

-- ============================================================================
-- 6. REALTIME PUBLICATION
-- ============================================================================

ALTER TABLE public.group_feed_items REPLICA IDENTITY FULL;
ALTER TABLE public.group_members REPLICA IDENTITY FULL;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.group_feed_items;
EXCEPTION
  WHEN duplicate_object OR undefined_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.group_members;
EXCEPTION
  WHEN duplicate_object OR undefined_object THEN NULL;
END $$;

-- ============================================================================
-- 7. LIME RANK SYSTEM
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_ranks (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT '',
  rank_points INTEGER NOT NULL DEFAULT 0 CHECK (rank_points >= 0),
  rank_tier SMALLINT NOT NULL DEFAULT 1 CHECK (rank_tier >= 1 AND rank_tier <= 6),
  scored_workouts INTEGER NOT NULL DEFAULT 0 CHECK (scored_workouts >= 0),
  pr_count INTEGER NOT NULL DEFAULT 0 CHECK (pr_count >= 0),
  weekly_bonuses INTEGER NOT NULL DEFAULT 0 CHECK (weekly_bonuses >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_ranks_leaderboard
  ON public.user_ranks (rank_points DESC, scored_workouts DESC, display_name ASC, updated_at ASC, user_id ASC);

ALTER TABLE public.user_ranks ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.user_ranks TO authenticated;

DROP POLICY IF EXISTS "user_ranks_select_authenticated" ON public.user_ranks;
CREATE POLICY "user_ranks_select_authenticated" ON public.user_ranks
  FOR SELECT
  TO authenticated
  USING (true);

DO $compat$
BEGIN
 IF NOT EXISTS (
   SELECT 1 FROM pg_proc WHERE oid=to_regprocedure('public.recalculate_user_rank(uuid)') AND prorettype <> 'void'::regtype
 ) THEN
 CREATE OR REPLACE FUNCTION public.recalculate_user_rank(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_display_name TEXT;
  v_weight NUMERIC;
  v_sess RECORD;
  v_ex RECORD;
  v_best_map JSONB := '{}'::jsonb;
  v_week_map JSONB := '{}'::jsonb;
  v_prev_1rm NUMERIC;
  v_sess_prs INTEGER;
  v_week_key TEXT;
  v_week_cnt INTEGER;
  v_total_pts NUMERIC := 0;
  v_scored_workouts INTEGER := 0;
  v_pr_count INTEGER := 0;
  v_weekly_bonuses INTEGER := 0;
  v_rank_points INTEGER := 0;
  v_rank_tier SMALLINT := 1;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  SELECT
    COALESCE(
      NULLIF(TRIM(display_name), ''),
      NULLIF(split_part(LOWER(COALESCE(email, '')), '@', 1), ''),
      'Sporcu'
    ),
    CASE
      WHEN weight_kg IS NOT NULL AND weight_kg >= 25 THEN weight_kg::NUMERIC
      ELSE 80::NUMERIC
    END
  INTO v_display_name, v_weight
  FROM public.profiles
  WHERE id = p_user_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  FOR v_sess IN
    WITH session_stats AS (
      SELECT
        s.id,
        s.workout_date,
        s.created_at,
        COUNT(ws.id) FILTER (WHERE ws.reps > 0)::INTEGER AS valid_sets,
        COALESCE(SUM(GREATEST(COALESCE(ws.weight_kg, 0), 0) * ws.reps) FILTER (WHERE ws.reps > 0), 0)::NUMERIC AS volume_kg
      FROM public.workout_sessions s
      LEFT JOIN public.workout_sets ws ON ws.session_id = s.id
      WHERE s.user_id = p_user_id
      GROUP BY s.id, s.workout_date, s.created_at
    ),
    eligible AS (
      SELECT
        id,
        workout_date,
        created_at,
        (
          20.0
          + LEAST(35, valid_sets)::NUMERIC * 1.5
          + LEAST(45.0, (volume_kg / v_weight) * 0.25)
        )::NUMERIC AS base_pts
      FROM session_stats
      WHERE valid_sets >= 6
    ),
    daily_best AS (
      SELECT
        id,
        workout_date,
        created_at,
        base_pts,
        ROW_NUMBER() OVER (
          PARTITION BY workout_date
          ORDER BY base_pts DESC, created_at ASC, id ASC
        ) AS rn
      FROM eligible
    )
    SELECT id, workout_date, created_at, base_pts
    FROM daily_best
    WHERE rn = 1
    ORDER BY workout_date ASC, created_at ASC, id ASC
  LOOP
    v_scored_workouts := v_scored_workouts + 1;
    v_sess_prs := 0;

    FOR v_ex IN
      SELECT
        COALESCE(
          NULLIF(LOWER(TRIM(COALESCE(NULLIF(TRIM(ws.exercise_name), ''), ws.exercise_id))), ''),
          'ex'
        ) AS ex_key,
        MAX(ws.weight_kg * (1.0 + LEAST(ws.reps, 30)::NUMERIC / 30.0))::NUMERIC AS max_1rm
      FROM public.workout_sets ws
      WHERE ws.session_id = v_sess.id
        AND ws.weight_kg > 0
        AND ws.reps > 0
      GROUP BY 1
    LOOP
      IF v_best_map ? v_ex.ex_key THEN
        v_prev_1rm := (v_best_map ->> v_ex.ex_key)::NUMERIC;
        IF v_ex.max_1rm > v_prev_1rm + 0.01 THEN
          v_sess_prs := v_sess_prs + 1;
          v_best_map := jsonb_set(v_best_map, ARRAY[v_ex.ex_key], to_jsonb(v_ex.max_1rm), true);
        END IF;
      ELSE
        v_best_map := jsonb_set(v_best_map, ARRAY[v_ex.ex_key], to_jsonb(v_ex.max_1rm), true);
      END IF;
    END LOOP;

    v_sess_prs := LEAST(3, v_sess_prs);
    v_pr_count := v_pr_count + v_sess_prs;
    v_total_pts := v_total_pts + v_sess.base_pts + (v_sess_prs * 15);

    v_week_key := TO_CHAR(v_sess.workout_date, 'IYYY-IW');
    v_week_cnt := COALESCE((v_week_map ->> v_week_key)::INTEGER, 0) + 1;
    v_week_map := jsonb_set(v_week_map, ARRAY[v_week_key], to_jsonb(v_week_cnt), true);

    IF v_week_cnt = 3 THEN
      v_weekly_bonuses := v_weekly_bonuses + 1;
      v_total_pts := v_total_pts + 30;
    END IF;
  END LOOP;

  v_rank_points := GREATEST(0, ROUND(v_total_pts)::INTEGER);
  v_rank_tier := CASE
    WHEN v_rank_points >= 18000 THEN 6
    WHEN v_rank_points >= 8000 THEN 5
    WHEN v_rank_points >= 3500 THEN 4
    WHEN v_rank_points >= 1200 THEN 3
    WHEN v_rank_points >= 300 THEN 2
    ELSE 1
  END;

  INSERT INTO public.user_ranks (
    user_id,
    display_name,
    rank_points,
    rank_tier,
    scored_workouts,
    pr_count,
    weekly_bonuses,
    updated_at
  )
  VALUES (
    p_user_id,
    v_display_name,
    v_rank_points,
    v_rank_tier,
    v_scored_workouts,
    v_pr_count,
    v_weekly_bonuses,
    NOW()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    rank_points = EXCLUDED.rank_points,
    rank_tier = EXCLUDED.rank_tier,
    scored_workouts = EXCLUDED.scored_workouts,
    pr_count = EXCLUDED.pr_count,
    weekly_bonuses = EXCLUDED.weekly_bonuses,
    updated_at = NOW();
END;
$$;
 END IF;
END $compat$;

CREATE OR REPLACE FUNCTION public.sync_my_rank()
RETURNS public.user_ranks
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  PERFORM public.recalculate_user_rank(v_uid);
  RETURN (SELECT r FROM public.user_ranks r WHERE r.user_id=v_uid);
END;
$$;

DO $compat$
BEGIN
 IF NOT EXISTS (
   SELECT 1 FROM pg_proc WHERE oid=to_regprocedure('public.recalculate_all_user_ranks()') AND prorettype <> 'void'::regtype
 ) THEN
 CREATE OR REPLACE FUNCTION public.recalculate_all_user_ranks()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prof RECORD;
BEGIN
  FOR v_prof IN SELECT id FROM public.profiles LOOP
    PERFORM public.recalculate_user_rank(v_prof.id);
  END LOOP;
END;
$$;
 END IF;
END $compat$;

CREATE OR REPLACE FUNCTION public.trg_sync_rank_from_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.weight_kg IS NOT DISTINCT FROM NEW.weight_kg THEN
    UPDATE public.user_ranks
    SET
      display_name = COALESCE(NULLIF(BTRIM(NEW.display_name), ''), display_name),
      updated_at = NOW()
    WHERE user_id = NEW.id;

    IF NOT FOUND THEN
      PERFORM public.recalculate_user_rank(NEW.id);
    END IF;
    RETURN NEW;
  END IF;

  PERFORM public.recalculate_user_rank(NEW.id);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_sync_rank_on_session_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.recalculate_user_rank(d.user_id)
    FROM (SELECT DISTINCT user_id FROM removed_workouts) d;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.recalculate_user_rank(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.recalculate_all_user_ranks() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.trg_sync_rank_from_profile() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.trg_sync_rank_on_session_delete() FROM PUBLIC;

REVOKE ALL ON FUNCTION public.sync_my_rank() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sync_my_rank() TO authenticated;

DROP TRIGGER IF EXISTS trg_profiles_sync_rank ON public.profiles;
CREATE TRIGGER trg_profiles_sync_rank
  AFTER INSERT OR UPDATE OF display_name, weight_kg
  ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_sync_rank_from_profile();

DROP TRIGGER IF EXISTS trg_workout_sessions_delete_sync_rank ON public.workout_sessions;
CREATE TRIGGER trg_workout_sessions_delete_sync_rank
  AFTER DELETE
  ON public.workout_sessions
  REFERENCING OLD TABLE AS removed_workouts
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.trg_sync_rank_on_session_delete();


-- GymBr0 v1.0.17: the caller supplies client ids, never a profile id.
-- Existing accounts with conflicting active programs need a decision before applying.
DO $check$
BEGIN
  IF EXISTS (SELECT 1 FROM public.programs WHERE is_active GROUP BY user_id HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'MULTIPLE_ACTIVE_PROGRAMS';
  END IF;
END $check$;

CREATE UNIQUE INDEX IF NOT EXISTS programs_one_active_per_user
 ON public.programs (user_id) WHERE is_active;

CREATE OR REPLACE FUNCTION public.save_programs_v2(
  p_programs jsonb, p_active text, p_remove text[] DEFAULT '{}'
) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  rec jsonb;
  result jsonb;
BEGIN
  IF v_uid IS NULL OR jsonb_typeof(p_programs) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'INVALID_PROGRAM_BATCH';
  END IF;
  -- Serialize switches, including the first program for this profile.
  PERFORM 1 FROM public.profiles WHERE id=v_uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'MISSING_PROFILE'; END IF;
  IF p_active IS NOT NULL THEN
    UPDATE public.programs SET is_active=false
      WHERE user_id=v_uid AND is_active AND client_id<>p_active;
  END IF;
  FOR rec IN SELECT value FROM jsonb_array_elements(p_programs) LOOP
    IF nullif(rec->>'client_id','') IS NULL OR
       jsonb_typeof(rec->'program_json'->'days') IS DISTINCT FROM 'array' OR
       jsonb_array_length(rec->'program_json'->'days')=0 THEN
      RAISE EXCEPTION 'INVALID_PROGRAM';
    END IF;
    INSERT INTO public.programs(user_id,client_id,name,description,program_json,is_active,updated_at)
    VALUES(v_uid,rec->>'client_id',rec->>'name',coalesce(rec->>'description',''),rec->'program_json',
           coalesce(rec->>'client_id'=p_active,false), now())
    ON CONFLICT(user_id,client_id) DO UPDATE SET
      name=excluded.name, description=excluded.description, program_json=excluded.program_json,
      updated_at=now(), is_active=CASE WHEN p_active IS NULL THEN programs.is_active ELSE excluded.is_active END;
  END LOOP;
  IF p_active IS NOT NULL THEN
    UPDATE public.programs SET is_active=true, updated_at=CASE WHEN is_active THEN updated_at ELSE now() END
      WHERE user_id=v_uid AND client_id=p_active;
    IF NOT FOUND THEN RAISE EXCEPTION 'ACTIVE_PROGRAM_NOT_FOUND'; END IF;
  END IF;
  DELETE FROM public.programs WHERE user_id=v_uid AND client_id=ANY(p_remove) AND NOT is_active;
  IF EXISTS (SELECT 1 FROM public.programs WHERE user_id=v_uid AND client_id=ANY(p_remove)) THEN
    RAISE EXCEPTION 'CANNOT_DELETE_ACTIVE_PROGRAM';
  END IF;
  SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'client_id',client_id,'is_active',is_active)),'[]'::jsonb)
    INTO result FROM public.programs WHERE user_id=v_uid;
  RETURN result;
END $$;

CREATE OR REPLACE FUNCTION public.save_workouts_v2(p_sessions jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  rec jsonb;
  v_session uuid;
  v_program uuid;
  v_n int;
  v_volume numeric;
  result jsonb := '{}'::jsonb;
BEGIN
  IF v_uid IS NULL OR jsonb_typeof(p_sessions) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'INVALID_WORKOUT_BATCH';
  END IF;
  FOR rec IN SELECT value FROM jsonb_array_elements(p_sessions) ORDER BY value->>'client_id' LOOP
    IF nullif(rec->>'client_id','') IS NULL OR
       jsonb_typeof(rec->'sets') IS DISTINCT FROM 'array' OR jsonb_array_length(rec->'sets')=0 THEN
      RAISE EXCEPTION 'EMPTY_WORKOUT';
    END IF;
    SELECT id INTO v_program FROM public.programs
      WHERE user_id=v_uid AND client_id=rec->>'program_client_id';
    INSERT INTO public.workout_sessions (
      user_id,program_id,program_client_id,client_id,workout_date,day_id,day_name,duration_min,
      fatigue,notes,sore_muscles,soreness_logged_at
    ) VALUES (
      v_uid,v_program,rec->>'program_client_id',rec->>'client_id',(rec->>'workout_date')::date,
      rec->>'day_id',coalesce(rec->>'day_name',''),(rec->>'duration_min')::int,
      (rec->>'fatigue')::smallint,rec->>'notes',
      ARRAY(SELECT jsonb_array_elements_text(coalesce(rec->'sore_muscles','[]'::jsonb))),
      (rec->>'soreness_logged_at')::timestamptz
    ) ON CONFLICT(user_id,client_id) DO UPDATE SET
      program_id=excluded.program_id,program_client_id=excluded.program_client_id,
      workout_date=excluded.workout_date,day_id=excluded.day_id,day_name=excluded.day_name,
      duration_min=excluded.duration_min,fatigue=excluded.fatigue,notes=excluded.notes,
      sore_muscles=excluded.sore_muscles,soreness_logged_at=excluded.soreness_logged_at
    RETURNING id INTO v_session;
    DELETE FROM public.workout_sets WHERE session_id=v_session;
    INSERT INTO public.workout_sets(session_id,exercise_id,exercise_name,set_index,weight_kg,reps)
      SELECT v_session,nullif(x.exercise_id,''),coalesce(x.exercise_name,x.exercise_id),
             x.set_index,x.weight_kg,x.reps
        FROM jsonb_to_recordset(rec->'sets') AS x(exercise_id text,exercise_name text,
                                                  set_index int,weight_kg numeric,reps int)
        WHERE x.set_index>=0 AND (x.weight_kg IS NULL OR x.weight_kg>=0) AND x.reps>0;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n<>jsonb_array_length(rec->'sets') THEN RAISE EXCEPTION 'INVALID_SET'; END IF;
    SELECT coalesce(sum(weight_kg*reps),0) INTO v_volume FROM public.workout_sets WHERE session_id=v_session;
    UPDATE public.workout_sessions SET total_sets=v_n,total_volume_kg=v_volume WHERE id=v_session;
    result := result || jsonb_build_object(rec->>'client_id',v_session);
  END LOOP;
  RETURN result;
END $$;

CREATE OR REPLACE FUNCTION public.my_rank_position_v2()
RETURNS bigint LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
 SELECT position FROM (
   SELECT user_id, row_number() OVER (ORDER BY rank_points DESC,scored_workouts DESC,
           display_name ASC,updated_at ASC,user_id ASC) AS position
   FROM public.user_ranks
 ) ranked WHERE user_id=auth.uid();
$$;
REVOKE ALL ON FUNCTION public.save_workouts_v2(jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.save_programs_v2(jsonb,text,text[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.my_rank_position_v2() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_workouts_v2(jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.save_programs_v2(jsonb,text,text[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.my_rank_position_v2() TO authenticated;
