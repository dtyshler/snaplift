'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Dumbbell } from 'lucide-react';
import type { WorkoutSession, ExerciseEntry } from '@/lib/types';
import { formatDuration, formatTime, EQUIPMENT_LABELS } from '@/lib/utils';

const EQUIPMENT_ICONS: Record<string, string> = {
  barbell: '🏋️', dumbbell: '💪', cable_machine: '🔗',
  plate_loaded_machine: '⚙️', smith_machine: '🔩', bodyweight: '🤸',
  resistance_band: '🎗️', kettlebell: '🔔', other: '🏃',
};

interface SessionCardProps {
  session: WorkoutSession;
  onExercisePhotoClick?: (imageUrl: string, exerciseName: string) => void;
}

export function SessionCard({ session, onExercisePhotoClick }: SessionCardProps) {
  const [expanded, setExpanded] = useState(false);

  const totalVolume = session.exercises.reduce((sum, ex) => {
    return sum + ex.weight * (ex.sets || 1) * (ex.reps || 1);
  }, 0);

  const unit = session.exercises[0]?.weightUnit || 'lbs';

  return (
    <div className="bg-surface rounded-2xl shadow-card overflow-hidden stagger-item">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 text-left press-scale"
        aria-expanded={expanded}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Clock size={13} color="var(--color-text-3)" strokeWidth={2} />
              <span className="text-[12px] text-3">{formatDuration(session.startedAt, session.endedAt)}</span>
              <span className="text-[12px] text-3">·</span>
              <span className="text-[12px] text-3">{session.exercises.length} exercises</span>
            </div>
            {totalVolume > 0 && (
              <div className="flex items-center gap-2">
                <Dumbbell size={13} color="var(--color-text-3)" strokeWidth={2} />
                <span className="text-[12px] text-3">{totalVolume.toLocaleString()} {unit} total volume</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {expanded ? (
              <ChevronUp size={16} color="var(--color-text-3)" />
            ) : (
              <ChevronDown size={16} color="var(--color-text-3)" />
            )}
          </div>
        </div>

        {/* Exercise chips preview */}
        {!expanded && session.exercises.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {session.exercises.slice(0, 4).map(ex => (
              <span key={ex.id} className="text-[11px] bg-app text-2 px-2 py-0.5 rounded-full">
                {ex.exerciseName}
              </span>
            ))}
            {session.exercises.length > 4 && (
              <span className="text-[11px] text-3">+{session.exercises.length - 4}</span>
            )}
          </div>
        )}
      </button>

      {/* Expanded exercise list */}
      {expanded && (
        <div className="border-t border-border">
          {session.exercises.map((exercise, i) => (
            <ExerciseRow
              key={exercise.id}
              exercise={exercise}
              isLast={i === session.exercises.length - 1}
              onPhotoClick={onExercisePhotoClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ExerciseRow({
  exercise,
  isLast,
  onPhotoClick,
}: {
  exercise: ExerciseEntry;
  isLast: boolean;
  onPhotoClick?: (url: string, name: string) => void;
}) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 ${!isLast ? 'border-b border-border' : ''}`}>
      {/* Equipment icon */}
      <div className="w-8 h-8 rounded-lg bg-app flex items-center justify-center text-sm flex-shrink-0">
        {EQUIPMENT_ICONS[exercise.equipmentType] || '🏃'}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-text truncate">{exercise.exerciseName}</p>
        <p className="text-[11px] text-3 mt-0.5">
          {formatTime(exercise.timestamp)}
          {exercise.sets && exercise.reps ? ` · ${exercise.sets}×${exercise.reps}` : ''}
        </p>
      </div>

      {/* Weight + photo */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {exercise.weight > 0 && (
          <span className="text-sm font-semibold text-text">
            {exercise.weight} <span className="text-[11px] font-normal text-3">{exercise.weightUnit}</span>
          </span>
        )}
        {exercise.imageUrl && (
          <button
            onClick={() => onPhotoClick?.(exercise.imageUrl!, exercise.exerciseName)}
            className="w-8 h-8 rounded-lg overflow-hidden border border-border press-scale flex-shrink-0"
            aria-label="View exercise photo"
          >
            <img src={exercise.imageUrl} alt={exercise.exerciseName} className="w-full h-full object-cover" />
          </button>
        )}
      </div>
    </div>
  );
}
