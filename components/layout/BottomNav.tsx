'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, Camera, Clock, User } from 'lucide-react';
import { useWorkoutStore } from '@/lib/workout-store';

const tabs = [
  { href: '/today', icon: CalendarDays, label: 'Today' },
  { href: '/log', icon: Camera, label: 'Log', isPrimary: true },
  { href: '/history', icon: Clock, label: 'History' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export function BottomNav() {
  const pathname = usePathname();
  const activeSession = useWorkoutStore(s => s.activeSession);

  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-app/95 border-t border-border shadow-nav z-50"
      style={{
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom))',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
    >
      <div className="flex items-end justify-around pt-2 px-4">
        {tabs.map(({ href, icon: Icon, label, isPrimary }) => {
          const isActive = pathname === href || (href === '/today' && pathname === '/');
          const showDot = isPrimary && activeSession;

          if (isPrimary) {
            return (
              <Link
                key={href}
                href={href}
                className="relative flex flex-col items-center gap-1 -mt-4 press-scale"
                aria-label={label}
              >
                <div
                  className="relative w-14 h-14 rounded-2xl flex items-center justify-center shadow-btn"
                  style={{
                    background: isActive
                      ? 'var(--color-accent)'
                      : 'var(--color-accent)',
                    boxShadow: '0 4px 16px rgba(232, 97, 77, 0.32)',
                  }}
                >
                  <Icon size={22} color="white" strokeWidth={2} />
                  {showDot && (
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-white rounded-full border-2 border-accent dot-pulse" />
                  )}
                </div>
                <span className="text-[10px] font-medium text-accent">{label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={href}
              href={href}
              className="relative flex flex-col items-center gap-1 min-w-[56px] press-scale"
              aria-label={label}
            >
              <div className="w-10 h-10 flex items-center justify-center">
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  color={isActive ? 'var(--color-accent)' : 'var(--color-text-3)'}
                />
              </div>
              <span
                className="text-[10px] font-medium"
                style={{ color: isActive ? 'var(--color-accent)' : 'var(--color-text-3)' }}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
