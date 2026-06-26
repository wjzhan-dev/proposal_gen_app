'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewProposalPage() {
  const router = useRouter();
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (description.trim().length < 50) {
      setError('Please provide at least 50 characters describing your event.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: description.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Generation failed');
      }

      const { proposal } = await res.json();
      router.push(`/dashboard/proposals/${proposal.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-semibold text-apple-text-primary font-heading mb-2">
        Create New Proposal
      </h1>
      <p className="text-apple-text-secondary mb-8">
        Describe your event in detail and AI will generate a complete,
        polished proposal in seconds.
      </p>

      <div className="bg-white rounded-2xl shadow-sm border border-apple-divider p-8">
        <label
          htmlFor="description"
          className="block text-lg font-medium text-apple-text-primary mb-3"
        >
          What event are you proposing?
        </label>
        <textarea
          id="description"
          rows={8}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={`Tell us about your event...\n\nExample: "We are proposing an end-of-year gala dinner for INGOUDE Company. The event will host 150 guests at the Grand Ballroom with a red-carpet entrance, live jazz band, three-course dinner, awards ceremony, and after-party. Total budget is approximately $45,000."`}
          className="w-full px-4 py-3 rounded-xl border border-apple-divider bg-apple-surface text-apple-text-primary placeholder:text-apple-text-tertiary focus:outline-none focus:ring-2 focus:ring-apple-accent focus:border-transparent transition resize-y"
        />
        <p className="text-xs text-apple-text-tertiary mt-1.5">
          {description.length} characters · Minimum 50
        </p>

        {error && (
          <p className="mt-4 text-sm text-red-500 bg-red-50 px-4 py-2 rounded-lg">
            {error}
          </p>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="mt-6 w-full py-3.5 px-4 bg-apple-accent text-white font-medium rounded-xl hover:opacity-90 disabled:opacity-50 transition text-lg"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generating with DeepSeek V4 Pro…
            </span>
          ) : (
            'Generate Proposal'
          )}
        </button>
      </div>
    </div>
  );
}
