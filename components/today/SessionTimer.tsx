'use client';

import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { formatElapsedTime } from '@/lib/utils';

interface SessionTimerProps {
  startedAt: string;
}

export function SessionTimer({ startedAt }: SessionTimerProps) {
  const [elapsed, setElapsed] = useState(formatElapsedTime(startedAt));

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(formatElapsedTime(startedAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  return (
    <div className="flex items-center gap-2">
      <Timer size={14} color="var(--color-accent)" strokeWidth={2} />
      <span className="text-sm font-mono font-medium" style={{ color: 'var(--color-accent)' }}>
        {elapsed}
      </span>
    </div>
  );
}
