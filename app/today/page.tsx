'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, ChevronRight, Camera, Dumbbell } from 'lucide-react';
import { useWorkoutStore } from '@/lib/workout-store';
import { SessionTimer } from '@/components/today/SessionTimer';
import { ExerciseCard } from '@/components/today/ExerciseCard';
import { WeekSummary } from '@/components/today/WeekSummary';
import { Button } from '@/components/shared/Button';
import { getAllSessions } from '@/lib/db';
import { formatDuration, formatDate, getGreeting, formatTodayDate, EQUIPMENT_LABELS } from '@/lib/utils';
import type { WorkoutSession } from '@/lib/types';

export default function TodayPage() {
  const { activeSession, startSession, endSession, removeExerciseFromSession } = useWorkoutStore();
  const [recentSessions, setRecentSessions] = useState<WorkoutSession[]>([]);
  const [endingSession, setEndingSession] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    getAllSessions().then(sessions => {
      const completed = sessions.filter(s => s.endedAt).slice(0, 3);
      setRecentSessions(completed);
    });
  }, [activeSession]);

  const handleStartSession = async () => {
    setStarting(true);
    await startSession();
    setStarting(false);
  };

  const handleEndSession = async () => {
    setEndingSession(true);
    await endSession();
    setEndingSession(false);
  };

  return (
    <div className="min-h-screen bg-app">
      {/* Header */}
      <div className="px-5 pt-[calc(20px+env(safe-area-inset-top))] pb-4">
        <p className="text-[13px] text-3 font-medium tracking-wide uppercase mb-1">
          {formatTodayDate()}
        </p>
        <h1 className="font-serif text-[28px] leading-tight text-text">
          {getGreeting()}
        </h1>
      </div>

      <div className="px-5 space-y-5 pb-6">
        {/* Active Session */}
        {activeSession ? (
          <div className="animate-scale-in">
            {/* Session Header */}
            <div className="bg-surface rounded-2xl p-4 shadow-card mb-3">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-accent dot-pulse" />
                  <span className="text-sm font-semibold text-text">Active Session</span>
                </div>
                <SessionTimer startedAt={activeSession.startedAt} />
              </div>
              <p className="text-[13px] text-3">
                {activeSession.exercises.length} exercise{activeSession.exercises.length !== 1 ? 's' : ''} logged
              </p>
            </div>

            {/* Exercises */}
            {activeSession.exercises.length === 0 ? (
              <Link href="/log" className="block">
                <div className="bg-surface rounded-2xl p-6 shadow-card text-center border-2 border-dashed border-border">
                  <Camera size={28} color="var(--color-text-3)" className="mx-auto mb-2" />
                  <p className="text-sm font-medium text-2">Snap your first exercise</p>
                  <p className="text-[12px] text-3 mt-0.5">Tap the Log tab to start capturing</p>
                </div>
              </Link>
            ) : (
              <div className="space-y-2">
                {[...activeSession.exercises].reverse().map(exercise => (
                  <ExerciseCard
                    key={exercise.id}
                    exercise={exercise}
                    onDelete={removeExerciseFromSession}
                  />
                ))}
              </div>
            )}

            {/* End workout */}
            <div className="mt-4">
              <Button
                variant="secondary"
                fullWidth
                onClick={handleEndSession}
                loading={endingSession}
                className="border border-border"
              >
                End Workout
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Start Workout CTA */}
            <div className="animate-fade-in">
              <Button
                variant="primary"
                fullWidth
                size="lg"
                onClick={handleStartSession}
                loading={starting}
                className="font-semibold text-[16px]"
              >
                <Dumbbell size={18} strokeWidth={2} />
                Start Workout
              </Button>
            </div>

            {/* Week Summary */}
            <WeekSummary />

            {/* Recent Sessions */}
            {recentSessions.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[15px] font-semibold text-text">Recent</h2>
                  <Link href="/history" className="text-[13px] text-accent font-medium flex items-center gap-0.5">
                    View all <ChevronRight size={14} />
                  </Link>
                </div>
                <div className="space-y-2">
                  {recentSessions.map(session => (
                    <RecentSessionCard key={session.id} session={session} />
                  ))}
                </div>
              </div>
            )}

            {recentSessions.length === 0 && (
              <div className="text-center py-10 animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center mx-auto mb-4">
                  <Dumbbell size={28} color="var(--color-text-3)" strokeWidth={1.5} />
                </div>
                <p className="text-sm font-medium text-2 mb-1">No workouts yet</p>
                <p className="text-[13px] text-3">Start your first workout to begin tracking your progress</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function RecentSessionCard({ session }: { session: WorkoutSession }) {
  const totalVolume = session.exercises.reduce((sum, ex) => {
    return sum + ex.weight * (ex.sets || 1) * (ex.reps || 1);
  }, 0);

  return (
    <div className="bg-surface rounded-2xl p-4 shadow-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-semibold text-text">{formatDate(session.startedAt)}</p>
          <p className="text-[12px] text-3 mt-0.5">
            {formatDuration(session.startedAt, session.endedAt)} · {session.exercises.length} exercises
          </p>
        </div>
        {totalVolume > 0 && (
          <div className="text-right">
            <p className="text-[13px] font-semibold text-text">{totalVolume.toLocaleString()}</p>
            <p className="text-[11px] text-3">{session.exercises[0]?.weightUnit || 'lbs'} vol</p>
          </div>
        )}
      </div>

      {session.exercises.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {session.exercises.slice(0, 4).map(ex => (
            <span key={ex.id} className="text-[11px] bg-surface-2 text-2 px-2 py-0.5 rounded-full">
              {ex.exerciseName}
            </span>
          ))}
          {session.exercises.length > 4 && (
            <span className="text-[11px] text-3 px-2 py-0.5">+{session.exercises.length - 4} more</span>
          )}
        </div>
      )}
    </div>
  );
}
