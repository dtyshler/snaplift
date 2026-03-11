'use client';

interface StepperProps {
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  min?: number;
  max?: number;
  label: string;
}

function Stepper({ value, onChange, min = 1, max = 99, label }: StepperProps) {
  const handleDecrement = () => {
    if (value === undefined || value <= min) {
      onChange(undefined);
    } else {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (value === undefined) {
      onChange(min);
    } else if (value < max) {
      onChange(value + 1);
    }
  };

  return (
    <div className="flex-1">
      <p className="text-[11px] text-3 uppercase tracking-wide mb-2 text-center">{label}</p>
      <div className="flex items-center gap-2 bg-surface rounded-xl p-1">
        <button
          onClick={handleDecrement}
          className="w-9 h-9 rounded-lg bg-app flex items-center justify-center press-scale text-lg font-medium text-2"
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <span className="flex-1 text-center text-base font-semibold text-text">
          {value ?? '—'}
        </span>
        <button
          onClick={handleIncrement}
          className="w-9 h-9 rounded-lg bg-app flex items-center justify-center press-scale text-lg font-medium text-2"
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

interface SetsRepsInputProps {
  sets: number | undefined;
  reps: number | undefined;
  onSetsChange: (v: number | undefined) => void;
  onRepsChange: (v: number | undefined) => void;
}

export function SetsRepsInput({ sets, reps, onSetsChange, onRepsChange }: SetsRepsInputProps) {
  return (
    <div className="flex gap-3">
      <Stepper value={sets} onChange={onSetsChange} label="Sets" />
      <Stepper value={reps} onChange={onRepsChange} label="Reps" />
    </div>
  );
}
