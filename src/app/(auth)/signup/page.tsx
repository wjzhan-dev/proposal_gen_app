'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function SignUpPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="bg-white rounded-3xl shadow-sm p-8 md:p-10 text-center">
        <div className="w-16 h-16 bg-apple-surface rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-apple-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-semibold text-apple-text-primary font-heading mb-2">
          Check your email
        </h1>
        <p className="text-apple-text-secondary">
          We&apos;ve sent a confirmation link to <strong>{email}</strong>.
          Click the link to complete your registration.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm p-8 md:p-10">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-apple-text-primary font-heading">
          Create your account
        </h1>
        <p className="mt-2 text-apple-text-secondary">
          Start generating beautiful proposals
        </p>
      </div>

      <form onSubmit={handleSignUp} className="space-y-5">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-apple-text-primary mb-1.5">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-apple-divider bg-apple-surface text-apple-text-primary placeholder:text-apple-text-tertiary focus:outline-none focus:ring-2 focus:ring-apple-accent focus:border-transparent transition"
            placeholder="John Doe"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-apple-text-primary mb-1.5">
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
          <label htmlFor="password" className="block text-sm font-medium text-apple-text-primary mb-1.5">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-apple-divider bg-apple-surface text-apple-text-primary placeholder:text-apple-text-tertiary focus:outline-none focus:ring-2 focus:ring-apple-accent focus:border-transparent transition"
            placeholder="••••••••"
          />
        </div>

        {error && (
          <p className="text-sm text-red-500 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 bg-apple-accent text-white font-medium rounded-xl hover:opacity-90 disabled:opacity-50 transition"
        >
          {loading ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-apple-text-secondary">
        Already have an account?{' '}
        <Link href="/signin" className="text-apple-accent hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}
