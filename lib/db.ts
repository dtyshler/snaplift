import Dexie, { type Table } from 'dexie';
import type { WorkoutSession, ExerciseEntry } from './types';

export class SnapLiftDatabase extends Dexie {
  sessions!: Table<WorkoutSession>;
  exercises!: Table<ExerciseEntry>;

  constructor() {
    super('SnapLiftDB');
    this.version(1).stores({
      sessions: 'id, startedAt, endedAt',
      exercises: 'id, sessionId, timestamp, exerciseName, equipmentType',
    });
  }
}

export const db = new SnapLiftDatabase();

// Session operations
export async function createSession(session: WorkoutSession): Promise<void> {
  await db.sessions.add(session);
}

export async function updateSession(id: string, updates: Partial<WorkoutSession>): Promise<void> {
  await db.sessions.update(id, updates);
}

export async function getSession(id: string): Promise<WorkoutSession | undefined> {
  const session = await db.sessions.get(id);
  if (!session) return undefined;
  const exercises = await db.exercises.where('sessionId').equals(id).sortBy('timestamp');
  return { ...session, exercises };
}

export async function getAllSessions(): Promise<WorkoutSession[]> {
  const sessions = await db.sessions.orderBy('startedAt').reverse().toArray();
  const allExercises = await db.exercises.toArray();
  return sessions.map(s => ({
    ...s,
    exercises: allExercises
      .filter(e => e.sessionId === s.id)
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
  }));
}

export async function deleteSession(id: string): Promise<void> {
  await db.sessions.delete(id);
  await db.exercises.where('sessionId').equals(id).delete();
}

// Exercise operations
export async function addExercise(exercise: ExerciseEntry): Promise<void> {
  await db.exercises.add(exercise);
}

export async function updateExercise(id: string, updates: Partial<ExerciseEntry>): Promise<void> {
  await db.exercises.update(id, updates);
}

export async function deleteExercise(id: string): Promise<void> {
  await db.exercises.delete(id);
}

export async function getSessionExercises(sessionId: string): Promise<ExerciseEntry[]> {
  return db.exercises.where('sessionId').equals(sessionId).sortBy('timestamp');
}

// Stats
export async function getWeekStats(weightUnit: 'lbs' | 'kg') {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const sessions = await db.sessions
    .where('startedAt')
    .aboveOrEqual(weekAgo.toISOString())
    .toArray();

  const completedSessions = sessions.filter(s => s.endedAt);
  const sessionIds = completedSessions.map(s => s.id);

  let totalVolume = 0;
  for (const sid of sessionIds) {
    const exercises = await getSessionExercises(sid);
    for (const ex of exercises) {
      const w = ex.weightUnit === weightUnit ? ex.weight : ex.weightUnit === 'lbs' ? ex.weight / 2.205 : ex.weight * 2.205;
      totalVolume += w * (ex.sets || 1) * (ex.reps || 1);
    }
  }

  // Calculate streak
  const allSessions = await db.sessions.orderBy('startedAt').reverse().toArray();
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    const nextDate = new Date(checkDate.getTime() + 24 * 60 * 60 * 1000);
    const hasSession = allSessions.some(s => {
      const d = new Date(s.startedAt);
      return d >= checkDate && d < nextDate && s.endedAt;
    });
    if (hasSession) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }

  return {
    workoutsCompleted: completedSessions.length,
    totalVolume: Math.round(totalVolume),
    streak,
    weightUnit,
  };
}

export async function clearAllData(): Promise<void> {
  await db.sessions.clear();
  await db.exercises.clear();
}
