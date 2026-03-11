'use client';

interface ChipProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

export function Chip({ label, selected, onClick, className = '' }: ChipProps) {
  return (
    <button
      onClick={onClick}
      className={`chip-hover h-9 px-4 rounded-full text-sm font-medium border transition-all ${
        selected
          ? 'bg-accent-light text-accent border-accent'
          : 'bg-surface text-text-2 border-border'
      } ${className}`}
      style={selected ? {
        backgroundColor: 'var(--color-accent-light)',
        color: 'var(--color-accent)',
        borderColor: 'var(--color-accent)',
      } : undefined}
    >
      {label}
    </button>
  );
}
