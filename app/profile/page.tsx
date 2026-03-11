'use client';

import { useEffect, useState } from 'react';
import { User, Dumbbell, Calendar, Flame, Trash2, ChevronRight, Scale } from 'lucide-react';
import { useWorkoutStore } from '@/lib/workout-store';
import { getAllSessions, clearAllData } from '@/lib/db';
import { Button } from '@/components/shared/Button';

export default function ProfilePage() {
  const { weightUnit, setWeightUnit, userName, setUserName } = useWorkoutStore();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(userName);
  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [totalVolume, setTotalVolume] = useState(0);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    getAllSessions().then(sessions => {
      const completed = sessions.filter(s => s.endedAt);
      setTotalWorkouts(completed.length);
      const vol = completed.reduce((sum, s) =>
        sum + s.exercises.reduce((eSum, ex) =>
          eSum + ex.weight * (ex.sets || 1) * (ex.reps || 1), 0
        ), 0
      );
      setTotalVolume(Math.round(vol));
    });
  }, []);

  const handleSaveName = () => {
    setUserName(nameInput.trim());
    setEditingName(false);
  };

  const handleClearData = async () => {
    setClearing(true);
    await clearAllData();
    setTotalWorkouts(0);
    setTotalVolume(0);
    setShowClearConfirm(false);
    setClearing(false);
  };

  return (
    <div className="min-h-screen bg-app">
      {/* Header */}
      <div className="px-5 pt-[calc(20px+env(safe-area-inset-top))] pb-6 border-b border-border">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: 'var(--color-accent-light)' }}
          >
            <User size={28} color="var(--color-accent)" strokeWidth={1.5} />
          </div>
          <div>
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onBlur={handleSaveName}
                  onKeyDown={e => e.key === 'Enter' && handleSaveName()}
                  className="h-9 px-3 bg-surface rounded-xl border border-border text-sm font-semibold text-text focus:border-accent transition-colors"
                  style={{ outline: 'none', width: '160px' }}
                  autoFocus
                  placeholder="Your name"
                />
              </div>
            ) : (
              <button
                onClick={() => setEditingName(true)}
                className="text-left press-scale"
              >
                <p className="font-semibold text-[18px] text-text">
                  {userName || 'Add your name'}
                </p>
                <p className="text-[12px] text-3 mt-0.5">Tap to edit</p>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 py-6 space-y-5">
        {/* Stats */}
        <div>
          <p className="text-[11px] text-3 uppercase tracking-wider mb-3 font-semibold">Stats</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-surface rounded-2xl p-4 shadow-card">
              <Calendar size={16} color="var(--color-accent)" className="mb-2" />
              <p className="text-2xl font-bold text-text">{totalWorkouts}</p>
              <p className="text-[12px] text-3 mt-0.5">Total Workouts</p>
            </div>
            <div className="bg-surface rounded-2xl p-4 shadow-card">
              <Dumbbell size={16} color="var(--color-accent)" className="mb-2" />
              <p className="text-2xl font-bold text-text">
                {totalVolume > 0 ? `${(totalVolume / 1000).toFixed(1)}k` : '0'}
              </p>
              <p className="text-[12px] text-3 mt-0.5">Volume ({weightUnit})</p>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div>
          <p className="text-[11px] text-3 uppercase tracking-wider mb-3 font-semibold">Preferences</p>
          <div className="bg-surface rounded-2xl shadow-card overflow-hidden">
            {/* Weight unit */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <Scale size={18} color="var(--color-text-3)" strokeWidth={1.8} />
                <div>
                  <p className="text-sm font-medium text-text">Weight Unit</p>
                  <p className="text-[11px] text-3">Preferred unit for logging</p>
                </div>
              </div>
              <div className="flex bg-app rounded-xl border border-border overflow-hidden">
                {(['lbs', 'kg'] as const).map(u => (
                  <button
                    key={u}
                    onClick={() => setWeightUnit(u)}
                    className={`px-4 h-9 text-sm font-medium transition-all press-scale ${
                      weightUnit === u
                        ? 'text-white'
                        : 'text-2'
                    }`}
                    style={weightUnit === u ? { backgroundColor: 'var(--color-accent)' } : undefined}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Danger zone */}
        <div>
          <p className="text-[11px] text-3 uppercase tracking-wider mb-3 font-semibold">Data</p>
          <div className="bg-surface rounded-2xl shadow-card overflow-hidden">
            {!showClearConfirm ? (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="w-full flex items-center justify-between p-4 press-scale"
              >
                <div className="flex items-center gap-3">
                  <Trash2 size={18} color="var(--color-danger)" strokeWidth={1.8} />
                  <div className="text-left">
                    <p className="text-sm font-medium" style={{ color: 'var(--color-danger)' }}>Clear All Data</p>
                    <p className="text-[11px] text-3">Permanently delete all workouts</p>
                  </div>
                </div>
                <ChevronRight size={16} color="var(--color-text-3)" />
              </button>
            ) : (
              <div className="p-4 space-y-3">
                <p className="text-sm font-medium text-text">Are you sure?</p>
                <p className="text-[13px] text-3">This will permanently delete all your workout data. This cannot be undone.</p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowClearConfirm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={handleClearData}
                    loading={clearing}
                    className="flex-1"
                  >
                    Delete All
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* App info */}
        <div className="text-center pt-2 pb-4">
          <p className="text-[11px] text-3">SnapLift v1.0.0</p>
          <p className="text-[11px] text-3 mt-0.5">AI-powered workout logging</p>
        </div>
      </div>
    </div>
  );
}
