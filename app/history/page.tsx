'use client';

import { useEffect, useState } from 'react';
import { Clock, X } from 'lucide-react';
import { getAllSessions } from '@/lib/db';
import { formatDate } from '@/lib/utils';
import { SessionCard } from '@/components/history/SessionCard';
import type { WorkoutSession } from '@/lib/types';
import { Shimmer } from '@/components/shared/Shimmer';
import { useWorkoutStore } from '@/lib/workout-store';

interface GroupedSessions {
  date: string;
  sessions: WorkoutSession[];
}

export default function HistoryPage() {
  const activeSession = useWorkoutStore(s => s.activeSession);
  const [grouped, setGrouped] = useState<GroupedSessions[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; name: string } | null>(null);

  useEffect(() => {
    getAllSessions()
      .then(sessions => {
        const completed = sessions.filter(s => s.endedAt);
        const groups: Record<string, WorkoutSession[]> = {};
        for (const session of completed) {
          const dateKey = formatDate(session.startedAt);
          if (!groups[dateKey]) groups[dateKey] = [];
          groups[dateKey].push(session);
        }
        setGrouped(
          Object.entries(groups).map(([date, sessions]) => ({ date, sessions }))
        );
      })
      .finally(() => setLoading(false));
  }, [activeSession]);

  return (
    <div className="min-h-screen bg-app">
      {/* Header */}
      <div className="px-5 pt-[calc(20px+env(safe-area-inset-top))] pb-4 border-b border-border">
        <h1 className="font-serif text-[26px] text-text">History</h1>
        <p className="text-[13px] text-3 mt-1">Your completed workouts</p>
      </div>

      <div className="px-5 py-5">
        {loading ? (
          <div className="space-y-4">
            {[0, 1, 2].map(i => (
              <div key={i} className="space-y-2">
                <Shimmer className="h-4 w-24 mb-3" rounded="rounded-full" />
                <Shimmer className="h-28 rounded-2xl" />
              </div>
            ))}
          </div>
        ) : grouped.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center mx-auto mb-4">
              <Clock size={28} color="var(--color-text-3)" strokeWidth={1.5} />
            </div>
            <p className="text-base font-semibold text-text mb-2">No workouts yet</p>
            <p className="text-[13px] text-3 max-w-[220px]">
              Your workout history will appear here. Start logging!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {grouped.map(({ date, sessions }) => (
              <div key={date}>
                <p className="text-[11px] font-semibold text-3 uppercase tracking-wider mb-3">{date}</p>
                <div className="space-y-2">
                  {sessions.map(session => (
                    <SessionCard
                      key={session.id}
                      session={session}
                      onExercisePhotoClick={(url, name) => setLightboxImage({ url, name })}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-5"
          style={{ maxWidth: '430px', left: '50%', transform: 'translateX(-50%)' }}
          onClick={() => setLightboxImage(null)}
        >
          <button
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
            style={{ top: 'calc(20px + env(safe-area-inset-top))' }}
            onClick={() => setLightboxImage(null)}
            aria-label="Close"
          >
            <X size={20} color="white" />
          </button>
          <img
            src={lightboxImage.url}
            alt={lightboxImage.name}
            className="max-w-full max-h-[70vh] rounded-2xl object-contain animate-scale-in"
            onClick={e => e.stopPropagation()}
          />
          <p className="text-white/80 text-sm font-medium mt-4">{lightboxImage.name}</p>
        </div>
      )}
    </div>
  );
}
