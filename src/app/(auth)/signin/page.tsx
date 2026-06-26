'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function SignInPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Friendly message for unconfirmed emails
      if (error.message.includes('Email not confirmed') || error.message.includes('email_not_confirmed')) {
        setError('check_email');
      } else {
        setError(error.message);
      }
      setLoading(false);
    } else {
      router.push('/dashboard');
      router.refresh();
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm p-8 md:p-10">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-apple-text-primary font-heading">
          Welcome back
        </h1>
        <p className="mt-2 text-apple-text-secondary">
          Sign in to your proposal dashboard
        </p>
      </div>

      <form onSubmit={handleSignIn} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-apple-text-primary mb-1.5"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-apple-divider bg-apple-surface text-apple-text-primary placeholder:text-apple-text-tertiary focus:outline-none focus:ring-2 focus:ring-apple-accent focus:border-transparent transition"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-apple-text-primary mb-1.5"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-apple-divider bg-apple-surface text-apple-text-primary placeholder:text-apple-text-tertiary focus:outline-none focus:ring-2 focus:ring-apple-accent focus:border-transparent transition"
            placeholder="••••••••"
          />
        </div>

        {error === 'check_email' && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center">
            <svg className="w-8 h-8 text-apple-accent mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <p className="text-sm font-medium text-apple-accent mb-1">Check your email</p>
            <p className="text-sm text-apple-text-secondary">
              We sent a confirmation link to <strong>{email}</strong>. Please click it to verify your account, then sign in.
            </p>
          </div>
        )}

        {error && error !== 'check_email' && (
          <p className="text-sm text-red-500 bg-red-50 px-4 py-2 rounded-lg">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 bg-apple-accent text-white font-medium rounded-xl hover:opacity-90 disabled:opacity-50 transition"
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-apple-text-secondary">
        Don&apos;t have an account?{' '}
        <Link
          href="/signup"
          className="text-apple-accent hover:underline font-medium"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
