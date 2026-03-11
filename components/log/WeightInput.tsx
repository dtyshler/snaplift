'use client';

interface WeightInputProps {
  weight: number;
  unit: 'lbs' | 'kg';
  onWeightChange: (w: number) => void;
  onUnitChange: (u: 'lbs' | 'kg') => void;
}

export function WeightInput({ weight, unit, onWeightChange, onUnitChange }: WeightInputProps) {
  return (
    <div>
      <p className="text-[11px] text-3 uppercase tracking-wide mb-2">Weight</p>
      <div className="flex gap-2">
        <input
          type="number"
          value={weight || ''}
          onChange={e => onWeightChange(Number(e.target.value) || 0)}
          placeholder="0"
          className="flex-1 h-11 px-4 bg-surface rounded-xl border border-border text-sm font-semibold text-text placeholder:text-3 focus:border-accent transition-colors"
          style={{ outline: 'none' }}
          inputMode="decimal"
          min={0}
        />
        <div className="flex bg-surface rounded-xl border border-border overflow-hidden">
          {(['lbs', 'kg'] as const).map(u => (
            <button
              key={u}
              onClick={() => onUnitChange(u)}
              className={`px-4 h-11 text-sm font-medium transition-all press-scale ${
                unit === u
                  ? 'bg-accent text-white'
                  : 'text-2 hover:bg-surface-2'
              }`}
              style={unit === u ? { backgroundColor: 'var(--color-accent)' } : undefined}
            >
              {u}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
