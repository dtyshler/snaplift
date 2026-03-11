'use client';

import { useEffect, useState } from 'react';
import { Flame, Dumbbell, Calendar } from 'lucide-react';
import { getWeekStats } from '@/lib/db';
import { useWorkoutStore } from '@/lib/workout-store';
import type { WeekStats } from '@/lib/types';
import { Shimmer } from '@/components/shared/Shimmer';

export function WeekSummary() {
  const weightUnit = useWorkoutStore(s => s.weightUnit);
  const [stats, setStats] = useState<WeekStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getWeekStats(weightUnit)
      .then(setStats)
      .finally(() => setLoading(false));
  }, [weightUnit]);

  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map(i => (
          <Shimmer key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
    );
  }

  const cards = [
    {
      icon: <Calendar size={16} color="var(--color-accent)" />,
      value: stats?.workoutsCompleted ?? 0,
      label: 'Workouts',
      unit: 'this week',
    },
    {
      icon: <Dumbbell size={16} color="var(--color-accent)" />,
      value: stats ? `${(stats.totalVolume / 1000).toFixed(1)}k` : '0',
      label: 'Volume',
      unit: weightUnit,
    },
    {
      icon: <Flame size={16} color="var(--color-accent)" />,
      value: stats?.streak ?? 0,
      label: 'Day Streak',
      unit: '',
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {cards.map(({ icon, value, label, unit }, i) => (
        <div
          key={i}
          className="bg-surface rounded-2xl p-4 shadow-card animate-fade-in"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="mb-2">{icon}</div>
          <div className="text-xl font-bold text-text leading-tight">{value}</div>
          <div className="text-[11px] text-3 mt-0.5">{label}</div>
          {unit && <div className="text-[10px] text-3">{unit}</div>}
        </div>
      ))}
    </div>
  );
}
