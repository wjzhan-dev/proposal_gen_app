'use client';

import { useState } from 'react';
import { formatCurrency } from '@/lib/utils';

interface Props {
  proposalId: string;
  slug: string;
  amount: number;
  onSuccess: () => void;
}

export function PaymentForm({ proposalId, slug, amount, onSuccess }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePay = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/stripe/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposalId, slug }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Payment setup failed');
      }

      const { url } = await res.json();

      // Redirect to Stripe Checkout
      if (url) {
        window.location.href = url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <p className="text-4xl font-semibold text-apple-text-primary mb-2">
          {formatCurrency(amount)}
        </p>
        <p className="text-sm text-apple-text-secondary">One-time payment via Stripe</p>
      </div>

      {error && (
        <p className="text-sm text-red-500 bg-red-50 px-4 py-2 rounded-lg mb-4">
          {error}
        </p>
      )}

      <button
        onClick={handlePay}
        disabled={loading}
        className="w-full py-4 bg-apple-accent text-white font-medium rounded-xl hover:opacity-90 disabled:opacity-50 transition text-lg"
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Redirecting to Stripe…
          </span>
        ) : (
          <>
            <span className="mr-2">&#128179;</span>
            Pay {formatCurrency(amount)}
          </>
        )}
      </button>

      <p className="text-xs text-apple-text-tertiary text-center mt-3">
        You&apos;ll be redirected to Stripe to complete payment securely
      </p>
    </div>
  );
}
