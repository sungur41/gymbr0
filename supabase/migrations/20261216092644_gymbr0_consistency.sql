-- Upgrade for an existing GymBr0 database. For new databases use schema.sql.
-- Execute as a single transaction. No user data is removed during this upgrade.
BEGIN;
SET LOCAL lock_timeout = '5s';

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

DROP TRIGGER IF EXISTS trg_workout_sessions_delete_sync_rank ON public.workout_sessions;
CREATE TRIGGER trg_workout_sessions_delete_sync_rank
  AFTER DELETE
  ON public.workout_sessions
  REFERENCING OLD TABLE AS removed_workouts
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.trg_sync_rank_on_session_delete();

-- Only replace the redundant non-unique index when its UNIQUE counterpart exists.
DO $indexes$
BEGIN
  IF EXISTS (
     SELECT 1 FROM pg_constraint WHERE conrelid='public.workout_sets'::regclass
     AND contype='u' AND pg_get_constraintdef(oid)='UNIQUE (session_id, exercise_id, set_index)'
  ) THEN
     DROP INDEX IF EXISTS public.idx_workout_sets_session;
  END IF;
END $indexes$;
DROP INDEX IF EXISTS public.idx_user_ranks_leaderboard;
CREATE INDEX idx_user_ranks_leaderboard ON public.user_ranks
 (rank_points DESC,scored_workouts DESC,display_name,updated_at,user_id);
COMMIT;
