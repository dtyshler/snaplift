'use client';

import { useState, useRef } from 'react';
import { Dumbbell, Trash2 } from 'lucide-react';
import type { ExerciseEntry } from '@/lib/types';
import { formatTime, EQUIPMENT_LABELS } from '@/lib/utils';

const EQUIPMENT_ICONS: Record<string, string> = {
  barbell: '🏋️',
  dumbbell: '💪',
  cable_machine: '🔗',
  plate_loaded_machine: '⚙️',
  smith_machine: '🔩',
  bodyweight: '🤸',
  resistance_band: '🎗️',
  kettlebell: '🔔',
  other: '🏃',
};

interface ExerciseCardProps {
  exercise: ExerciseEntry;
  onDelete?: (id: string) => void;
  showImage?: boolean;
}

export function ExerciseCard({ exercise, onDelete, showImage }: ExerciseCardProps) {
  const [swiped, setSwiped] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const startX = useRef<number>(0);
  const currentX = useRef<number>(0);
  const [translateX, setTranslateX] = useState(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    currentX.current = e.touches[0].clientX;
    const diff = currentX.current - startX.current;
    if (diff < 0) {
      setTranslateX(Math.max(diff, -80));
    }
  };

  const handleTouchEnd = () => {
    if (currentX.current - startX.current < -50) {
      setSwiped(true);
      setTranslateX(-72);
    } else {
      setSwiped(false);
      setTranslateX(0);
    }
  };

  const handleDelete = () => {
    setDeleting(true);
    setTimeout(() => onDelete?.(exercise.id), 300);
  };

  if (deleting) {
    return (
      <div
        className="overflow-hidden transition-all duration-300"
        style={{ maxHeight: 0, opacity: 0, marginBottom: 0 }}
      />
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl animate-fade-in stagger-item">
      {/* Delete background */}
      <div className="absolute inset-0 flex items-center justify-end bg-[var(--color-danger)] rounded-2xl">
        <div className="pr-5 flex flex-col items-center gap-1">
          <Trash2 size={16} color="white" />
          <span className="text-white text-[10px] font-medium">Delete</span>
        </div>
      </div>

      {/* Card content */}
      <div
        className="relative bg-surface rounded-2xl p-4 shadow-card"
        style={{ transform: `translateX(${translateX}px)`, transition: translateX === 0 || translateX === -72 ? 'transform 0.25s ease' : 'none' }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex items-start gap-3">
          {/* Equipment icon */}
          <div className="w-10 h-10 rounded-xl bg-app flex items-center justify-center text-lg flex-shrink-0">
            {EQUIPMENT_ICONS[exercise.equipmentType] || '🏃'}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px] text-text truncate">{exercise.exerciseName}</p>
            <p className="text-[13px] text-3 mt-0.5">
              {EQUIPMENT_LABELS[exercise.equipmentType]} · {formatTime(exercise.timestamp)}
            </p>
          </div>

          {/* Weight */}
          <div className="text-right flex-shrink-0">
            <p className="font-semibold text-text text-base">
              {exercise.weight > 0 ? `${exercise.weight}` : '—'}
            </p>
            <p className="text-[11px] text-3">{exercise.weightUnit}</p>
          </div>
        </div>

        {/* Sets/Reps */}
        {(exercise.sets || exercise.reps) && (
          <div className="flex gap-3 mt-3 pt-3 border-t border-border">
            {exercise.sets && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-3 uppercase tracking-wide">Sets</span>
                <span className="text-sm font-semibold text-text">{exercise.sets}</span>
              </div>
            )}
            {exercise.reps && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-3 uppercase tracking-wide">Reps</span>
                <span className="text-sm font-semibold text-text">{exercise.reps}</span>
              </div>
            )}
            {exercise.sets && exercise.reps && exercise.weight > 0 && (
              <div className="ml-auto flex items-center gap-1.5">
                <span className="text-[11px] text-3">Vol</span>
                <span className="text-sm font-semibold text-text">{exercise.weight * exercise.sets * exercise.reps} {exercise.weightUnit}</span>
              </div>
            )}
          </div>
        )}

        {/* Swipe hint or delete button */}
        {swiped && (
          <button
            onClick={handleDelete}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center"
            aria-label="Delete exercise"
          />
        )}
      </div>
    </div>
  );
}
