'use client';

import { useRef, useState, useCallback } from 'react';
import { Camera, Image, X, Zap, ZapOff, Type } from 'lucide-react';
import { compressImage, dataUrlToBase64 } from '@/lib/utils';
import type { AIAnalysisResult } from '@/lib/types';
import { ResultSheetShimmer } from '@/components/shared/Shimmer';

interface CameraCaptureProps {
  onResult: (result: AIAnalysisResult, imageUrl: string) => void;
  onManualEntry: () => void;
}

export function CameraCapture({ onResult, onManualEntry }: CameraCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showContext, setShowContext] = useState(false);
  const [context, setContext] = useState('');
  const [flash, setFlash] = useState(false);

  const handleCapture = useCallback(async (file: File) => {
    setError(null);
    try {
      const compressed = await compressImage(file);
      setCapturedImage(compressed);

      // Flash effect
      setFlash(true);
      setTimeout(() => setFlash(false), 150);

      // Auto-analyze
      await analyzeImage(compressed);
    } catch {
      setError('Failed to process image. Please try again.');
    }
  }, [context]);

  const analyzeImage = async (imageUrl: string) => {
    setAnalyzing(true);
    setError(null);
    try {
      const base64 = dataUrlToBase64(imageUrl);
      const res = await fetch('/api/analyze-exercise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageData: base64,
          mediaType: 'image/jpeg',
          userContext: context || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Analysis failed');
      }

      const result: AIAnalysisResult = await res.json();
      onResult(result, imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed. Please try again.');
      setAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleCapture(file);
    e.target.value = '';
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setAnalyzing(false);
    setError(null);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Flash overlay */}
      {flash && (
        <div className="fixed inset-0 bg-white z-50 animate-flash pointer-events-none" />
      )}

      {/* Viewfinder area */}
      <div className="relative flex-1 bg-[#0A0A0A] flex items-center justify-center overflow-hidden"
        style={{ minHeight: '55vh' }}>

        {capturedImage ? (
          <>
            <img
              src={capturedImage}
              alt="Captured"
              className="w-full h-full object-contain"
            />
            {!analyzing && (
              <button
                onClick={handleRetake}
                className="absolute top-5 right-5 w-9 h-9 bg-black/50 rounded-full flex items-center justify-center press-scale"
                aria-label="Retake"
              >
                <X size={16} color="white" />
              </button>
            )}
          </>
        ) : (
          <>
            {/* Viewfinder guide */}
            <div className="relative w-full max-w-[280px] aspect-[3/4]">
              {/* Corner guides */}
              {['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'].map((pos, i) => (
                <div key={i} className={`absolute ${pos} w-8 h-8`}>
                  <div
                    className="absolute inset-0 border-white/40"
                    style={{
                      borderTopWidth: i < 2 ? '2px' : '0',
                      borderBottomWidth: i >= 2 ? '2px' : '0',
                      borderLeftWidth: i % 2 === 0 ? '2px' : '0',
                      borderRightWidth: i % 2 === 1 ? '2px' : '0',
                      borderRadius: i === 0 ? '4px 0 0 0' : i === 1 ? '0 4px 0 0' : i === 2 ? '0 0 0 4px' : '0 0 4px 0',
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Instruction */}
            <div className="absolute top-8 inset-x-0 flex justify-center">
              <div className="bg-black/40 backdrop-blur-sm rounded-full px-4 py-2">
                <p className="text-white/80 text-[13px] font-medium">Point at weight & equipment</p>
              </div>
            </div>
          </>
        )}

        {/* Analysis overlay */}
        {analyzing && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center">
                <Camera size={28} color="white" strokeWidth={1.5} />
              </div>
              <div className="absolute inset-0 rounded-2xl border-2 border-white/30 animate-ping" />
            </div>
            <p className="text-white/80 text-sm font-medium">Analyzing your workout...</p>
          </div>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="mx-5 mt-4 p-4 bg-[#FEF2F2] rounded-2xl border border-[#FECACA]">
          <p className="text-sm text-[var(--color-danger)] font-medium">{error}</p>
          {capturedImage && (
            <button
              onClick={() => analyzeImage(capturedImage)}
              className="text-sm text-[var(--color-danger)] underline mt-1"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {/* Analyzing shimmer */}
      {analyzing && (
        <div className="mx-5 mt-4 bg-surface rounded-2xl overflow-hidden">
          <ResultSheetShimmer />
        </div>
      )}

      {/* Bottom controls */}
      {!analyzing && (
        <div className="px-5 pb-6 pt-4 space-y-4">
          {/* Context input */}
          {showContext && (
            <div className="animate-fade-in">
              <input
                type="text"
                value={context}
                onChange={e => setContext(e.target.value)}
                placeholder="e.g. 'incline bench', 'left arm only'..."
                className="w-full h-11 px-4 bg-surface rounded-xl border border-border text-sm text-text placeholder:text-3 focus:border-accent transition-colors"
                style={{ outline: 'none' }}
                autoFocus
              />
            </div>
          )}

          {/* Capture row */}
          <div className="flex items-center justify-center gap-8">
            {/* Gallery picker */}
            <button
              onClick={() => {
                const inp = document.createElement('input');
                inp.type = 'file';
                inp.accept = 'image/*';
                inp.onchange = (e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (file) handleCapture(file);
                };
                inp.click();
              }}
              className="w-12 h-12 rounded-2xl bg-surface flex items-center justify-center press-scale shadow-card"
              aria-label="Choose from gallery"
            >
              <Image size={20} color="var(--color-text-2)" strokeWidth={1.8} />
            </button>

            {/* Main capture button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={analyzing}
              className="relative w-20 h-20 rounded-full press-scale disabled:opacity-50"
              aria-label="Capture photo"
            >
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'var(--color-accent)',
                  boxShadow: '0 6px 24px rgba(232, 97, 77, 0.4)',
                }}
              />
              <div className="absolute inset-[3px] rounded-full bg-white/20" />
              <Camera size={28} color="white" strokeWidth={2} className="absolute inset-0 m-auto" />
            </button>

            {/* Context toggle */}
            <button
              onClick={() => setShowContext(!showContext)}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center press-scale shadow-card ${
                showContext ? 'bg-accent-light' : 'bg-surface'
              }`}
              aria-label="Add context"
            >
              <Type
                size={20}
                color={showContext ? 'var(--color-accent)' : 'var(--color-text-2)'}
                strokeWidth={1.8}
              />
            </button>
          </div>

          {/* Manual entry link */}
          <div className="text-center">
            <button
              onClick={onManualEntry}
              className="text-[13px] text-3 underline underline-offset-2 press-scale"
            >
              Manual entry
            </button>
          </div>
        </div>
      )}

      {/* Hidden file input for camera */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden
      />
    </div>
  );
}
