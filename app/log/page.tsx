'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { CameraCapture } from '@/components/log/CameraCapture';
import { ResultSheet } from '@/components/log/ResultSheet';
import { ManualEntry } from '@/components/log/ManualEntry';
import type { AIAnalysisResult } from '@/lib/types';
import { useWorkoutStore } from '@/lib/workout-store';
import Link from 'next/link';

type ViewState = 'camera' | 'result' | 'manual';

export default function LogPage() {
  const activeSession = useWorkoutStore(s => s.activeSession);
  const [view, setView] = useState<ViewState>('camera');
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [capturedImageUrl, setCapturedImageUrl] = useState<string>('');

  const handleResult = (result: AIAnalysisResult, imageUrl: string) => {
    setAnalysisResult(result);
    setCapturedImageUrl(imageUrl);
    setView('result');
  };

  const handleLogged = () => {
    setAnalysisResult(null);
    setCapturedImageUrl('');
    setView('camera');
  };

  const handleRetake = () => {
    setAnalysisResult(null);
    setCapturedImageUrl('');
    setView('camera');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col relative">
      {/* Header */}
      <div
        className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-5"
        style={{ paddingTop: 'calc(16px + env(safe-area-inset-top))' }}
      >
        <h1 className="text-white font-semibold text-base">
          {view === 'manual' ? 'Manual Entry' : view === 'result' ? 'Log Exercise' : 'SnapLift'}
        </h1>

        {!activeSession && (
          <Link
            href="/today"
            className="bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5 text-[12px] text-white/80 font-medium"
          >
            Start session
          </Link>
        )}

        {activeSession && (
          <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 dot-pulse" />
            <span className="text-[12px] text-white/80 font-medium">
              {activeSession.exercises.length} logged
            </span>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {view === 'camera' && (
          <div className="flex-1 flex flex-col pt-[calc(48px+env(safe-area-inset-top))]">
            <CameraCapture
              onResult={handleResult}
              onManualEntry={() => setView('manual')}
            />
          </div>
        )}

        {view === 'result' && analysisResult && (
          <div className="flex-1 flex flex-col">
            {/* Full-screen result on white bg */}
            <div
              className="flex-1 bg-app overflow-y-auto"
              style={{ marginTop: 'calc(48px + env(safe-area-inset-top))' }}
            >
              <ResultSheet
                result={analysisResult}
                imageUrl={capturedImageUrl}
                onLogged={handleLogged}
                onRetake={handleRetake}
              />
            </div>
          </div>
        )}

        {view === 'manual' && (
          <div
            className="flex-1 bg-app overflow-y-auto"
            style={{ marginTop: 'calc(48px + env(safe-area-inset-top))' }}
          >
            <ManualEntry
              onLogged={handleLogged}
              onCancel={() => setView('camera')}
            />
          </div>
        )}
      </div>
    </div>
  );
}
