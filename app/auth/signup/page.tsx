'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/shared/Button';
import { useWorkoutStore } from '@/lib/workout-store';

export default function SignupPage() {
  const router = useRouter();
  const setUserName = useWorkoutStore(s => s.setUserName);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
        },
      });

      if (error) {
        setError(error.message);
      } else {
        if (name) setUserName(name);
        router.push('/today');
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-app flex flex-col px-6 pt-[calc(60px+env(safe-area-inset-top))]">
      {/* Logo */}
      <div className="mb-10">
        <h1 className="font-serif text-[36px] text-text leading-none">SnapLift</h1>
        <p className="text-[14px] text-3 mt-2">AI-powered workout logging</p>
      </div>

      <h2 className="text-[22px] font-semibold text-text mb-8">Create account</h2>

      <form onSubmit={handleSignup} className="space-y-4">
        {/* Name */}
        <div>
          <label className="text-[11px] text-3 uppercase tracking-wide font-semibold block mb-2">
            Your name
          </label>
          <div className="relative">
            <User size={16} color="var(--color-text-3)" className="absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Danny"
              autoComplete="name"
              className="w-full h-12 pl-11 pr-4 bg-surface rounded-xl border border-border text-sm text-text placeholder:text-3 focus:border-accent transition-colors"
              style={{ outline: 'none' }}
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="text-[11px] text-3 uppercase tracking-wide font-semibold block mb-2">
            Email
          </label>
          <div className="relative">
            <Mail size={16} color="var(--color-text-3)" className="absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="w-full h-12 pl-11 pr-4 bg-surface rounded-xl border border-border text-sm text-text placeholder:text-3 focus:border-accent transition-colors"
              style={{ outline: 'none' }}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="text-[11px] text-3 uppercase tracking-wide font-semibold block mb-2">
            Password
          </label>
          <div className="relative">
            <Lock size={16} color="var(--color-text-3)" className="absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="8+ characters"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full h-12 pl-11 pr-12 bg-surface rounded-xl border border-border text-sm text-text placeholder:text-3 focus:border-accent transition-colors"
              style={{ outline: 'none' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2"
              aria-label="Toggle password visibility"
            >
              {showPassword
                ? <EyeOff size={16} color="var(--color-text-3)" />
                : <Eye size={16} color="var(--color-text-3)" />
              }
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="p-3 bg-[#FEF2F2] rounded-xl border border-[#FECACA]">
            <p className="text-sm text-[var(--color-danger)]">{error}</p>
          </div>
        )}

        <Button type="submit" variant="primary" fullWidth size="lg" loading={loading} className="mt-2">
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-3 mt-6">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-accent font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}
