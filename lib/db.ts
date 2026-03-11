import { createClient } from './supabase';
import type { WorkoutSession, ExerciseEntry } from './types';

// ─── Sessions ────────────────────────────────────────────────────────────────

export async function createSession(session: WorkoutSession): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  await supabase.from('workout_sessions').insert({
    id: session.id,
    user_id: user.id,
    started_at: session.startedAt,
    ended_at: session.endedAt ?? null,
  });
}

export async function updateSession(id: string, updates: Partial<WorkoutSession>): Promise<void> {
  const supabase = createClient();
  await supabase.from('workout_sessions').update({
    ...(updates.endedAt !== undefined && { ended_at: updates.endedAt }),
  }).eq('id', id);
}

export async function getSession(id: string): Promise<WorkoutSession | undefined> {
  const supabase = createClient();
  const { data: session } = await supabase
    .from('workout_sessions')
    .select('*')
    .eq('id', id)
    .single();

  if (!session) return undefined;

  const { data: exercises } = await supabase
    .from('exercise_entries')
    .select('*')
    .eq('session_id', id)
    .order('timestamp', { ascending: true });

  return dbRowToSession(session, exercises ?? []);
}

export async function getAllSessions(): Promise<WorkoutSession[]> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: sessions } = await supabase
    .from('workout_sessions')
    .select('*')
    .eq('user_id', user.id)
    .order('started_at', { ascending: false });

  if (!sessions?.length) return [];

  const { data: exercises } = await supabase
    .from('exercise_entries')
    .select('*')
    .in('session_id', sessions.map(s => s.id))
    .order('timestamp', { ascending: true });

  return sessions.map(s =>
    dbRowToSession(s, (exercises ?? []).filter(e => e.session_id === s.id))
  );
}

export async function deleteSession(id: string): Promise<void> {
  const supabase = createClient();
  await supabase.from('exercise_entries').delete().eq('session_id', id);
  await supabase.from('workout_sessions').delete().eq('id', id);
}

// ─── Exercises ────────────────────────────────────────────────────────────────

export async function addExercise(exercise: ExerciseEntry): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  await supabase.from('exercise_entries').insert({
    id: exercise.id,
    session_id: exercise.sessionId,
    user_id: user.id,
    timestamp: exercise.timestamp,
    exercise_name: exercise.exerciseName,
    equipment_type: exercise.equipmentType,
    weight: exercise.weight,
    weight_unit: exercise.weightUnit,
    sets: exercise.sets ?? null,
    reps: exercise.reps ?? null,
    image_url: exercise.imageUrl ?? null,
    confidence: exercise.confidence,
    user_confirmed: exercise.userConfirmed,
    notes: exercise.notes ?? null,
  });
}

export async function updateExercise(id: string, updates: Partial<ExerciseEntry>): Promise<void> {
  const supabase = createClient();
  await supabase.from('exercise_entries').update({
    ...(updates.exerciseName && { exercise_name: updates.exerciseName }),
    ...(updates.weight !== undefined && { weight: updates.weight }),
    ...(updates.sets !== undefined && { sets: updates.sets }),
    ...(updates.reps !== undefined && { reps: updates.reps }),
    ...(updates.userConfirmed !== undefined && { user_confirmed: updates.userConfirmed }),
    ...(updates.notes !== undefined && { notes: updates.notes }),
  }).eq('id', id);
}

export async function deleteExercise(id: string): Promise<void> {
  const supabase = createClient();
  await supabase.from('exercise_entries').delete().eq('id', id);
}

export async function getSessionExercises(sessionId: string): Promise<ExerciseEntry[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('exercise_entries')
    .select('*')
    .eq('session_id', sessionId)
    .order('timestamp', { ascending: true });

  return (data ?? []).map(dbRowToExercise);
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export async function getWeekStats(weightUnit: 'lbs' | 'kg') {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { workoutsCompleted: 0, totalVolume: 0, streak: 0, weightUnit };

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data: sessions } = await supabase
    .from('workout_sessions')
    .select('id, ended_at')
    .eq('user_id', user.id)
    .gte('started_at', weekAgo)
    .not('ended_at', 'is', null);

  const completedIds = (sessions ?? []).map(s => s.id);
  let totalVolume = 0;

  if (completedIds.length > 0) {
    const { data: exercises } = await supabase
      .from('exercise_entries')
      .select('weight, weight_unit, sets, reps')
      .in('session_id', completedIds);

    for (const ex of exercises ?? []) {
      const w = ex.weight_unit === weightUnit
        ? ex.weight
        : ex.weight_unit === 'lbs' ? ex.weight / 2.205 : ex.weight * 2.205;
      totalVolume += w * (ex.sets ?? 1) * (ex.reps ?? 1);
    }
  }

  // Streak: count consecutive days with a completed session
  const { data: allSessions } = await supabase
    .from('workout_sessions')
    .select('started_at')
    .eq('user_id', user.id)
    .not('ended_at', 'is', null)
    .order('started_at', { ascending: false });

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today.getTime() - i * 86400000);
    const nextDate = new Date(checkDate.getTime() + 86400000);
    const hasSession = (allSessions ?? []).some(s => {
      const d = new Date(s.started_at);
      return d >= checkDate && d < nextDate;
    });
    if (hasSession) streak++;
    else if (i > 0) break;
  }

  return {
    workoutsCompleted: completedIds.length,
    totalVolume: Math.round(totalVolume),
    streak,
    weightUnit,
  };
}

export async function clearAllData(): Promise<void> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { data: sessions } = await supabase
    .from('workout_sessions')
    .select('id')
    .eq('user_id', user.id);

  if (sessions?.length) {
    await supabase
      .from('exercise_entries')
      .delete()
      .in('session_id', sessions.map(s => s.id));
  }

  await supabase.from('workout_sessions').delete().eq('user_id', user.id);
}

// ─── Mappers ─────────────────────────────────────────────────────────────────

function dbRowToSession(row: Record<string, unknown>, exercises: Record<string, unknown>[]): WorkoutSession {
  return {
    id: row.id as string,
    startedAt: row.started_at as string,
    endedAt: row.ended_at as string | undefined,
    exercises: exercises.map(dbRowToExercise),
  };
}

function dbRowToExercise(row: Record<string, unknown>): ExerciseEntry {
  return {
    id: row.id as string,
    sessionId: row.session_id as string,
    timestamp: row.timestamp as string,
    exerciseName: row.exercise_name as string,
    equipmentType: row.equipment_type as ExerciseEntry['equipmentType'],
    weight: row.weight as number,
    weightUnit: row.weight_unit as 'lbs' | 'kg',
    sets: row.sets as number | undefined,
    reps: row.reps as number | undefined,
    imageUrl: row.image_url as string | undefined,
    confidence: row.confidence as 'high' | 'medium' | 'low',
    userConfirmed: row.user_confirmed as boolean,
    notes: row.notes as string | undefined,
  };
}
