'use client';

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ maxWidth: '430px', left: '50%', transform: 'translateX(-50%)' }}
    >
      <div
        className="absolute inset-0 bg-black/40 sheet-backdrop"
        onClick={onClose}
      />
      <div className="relative w-full bg-app rounded-t-3xl shadow-sheet animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-app/95 z-10" style={{ backdropFilter: 'blur(8px)' }}>
          {title && <h2 className="text-base font-semibold text-text">{title}</h2>}
          <button
            onClick={onClose}
            className="ml-auto w-8 h-8 flex items-center justify-center rounded-full bg-surface press-scale"
            aria-label="Close"
          >
            <X size={16} strokeWidth={2} color="var(--color-text-3)" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
