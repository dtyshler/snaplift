'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WorkoutSession, ExerciseEntry } from './types';
import { generateId } from './utils';
import {
  createSession,
  updateSession,
  addExercise,
  deleteExercise,
  getSession,
} from './db';

interface WorkoutStore {
  activeSession: WorkoutSession | null;
  weightUnit: 'lbs' | 'kg';
  userName: string;
  startSession: () => Promise<void>;
  endSession: () => Promise<void>;
  addExerciseToSession: (exercise: Omit<ExerciseEntry, 'id' | 'sessionId' | 'timestamp'>) => Promise<ExerciseEntry>;
  removeExerciseFromSession: (exerciseId: string) => Promise<void>;
  setWeightUnit: (unit: 'lbs' | 'kg') => void;
  setUserName: (name: string) => void;
  refreshActiveSession: () => Promise<void>;
}

export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set, get) => ({
      activeSession: null,
      weightUnit: 'lbs',
      userName: '',

      startSession: async () => {
        const session: WorkoutSession = {
          id: generateId(),
          startedAt: new Date().toISOString(),
          exercises: [],
        };
        await createSession(session);
        set({ activeSession: session });
      },

      endSession: async () => {
        const { activeSession } = get();
        if (!activeSession) return;
        const endedAt = new Date().toISOString();
        await updateSession(activeSession.id, { endedAt });
        set({ activeSession: null });
      },

      addExerciseToSession: async (exerciseData) => {
        const { activeSession } = get();
        if (!activeSession) throw new Error('No active session');

        const exercise: ExerciseEntry = {
          ...exerciseData,
          id: generateId(),
          sessionId: activeSession.id,
          timestamp: new Date().toISOString(),
        };

        await addExercise(exercise);

        const updatedSession = {
          ...activeSession,
          exercises: [...activeSession.exercises, exercise],
        };
        set({ activeSession: updatedSession });
        return exercise;
      },

      removeExerciseFromSession: async (exerciseId: string) => {
        const { activeSession } = get();
        if (!activeSession) return;

        await deleteExercise(exerciseId);

        const updatedSession = {
          ...activeSession,
          exercises: activeSession.exercises.filter(e => e.id !== exerciseId),
        };
        set({ activeSession: updatedSession });
      },

      refreshActiveSession: async () => {
        const { activeSession } = get();
        if (!activeSession) return;
        const fresh = await getSession(activeSession.id);
        if (fresh) {
          set({ activeSession: fresh });
        }
      },

      setWeightUnit: (unit) => set({ weightUnit: unit }),
      setUserName: (name) => set({ userName: name }),
    }),
    {
      name: 'snaplift-store',
      partialize: (state) => ({
        activeSession: state.activeSession,
        weightUnit: state.weightUnit,
        userName: state.userName,
      }),
    }
  )
);
