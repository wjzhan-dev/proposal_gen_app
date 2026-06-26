'use client';

import { useState, useCallback } from 'react';
import type { Proposal, ProposalContent } from '@/lib/types';

export function useProposal(initial?: Proposal | null) {
  const [proposal, setProposal] = useState<Proposal | null>(initial ?? null);
  const [saving, setSaving] = useState(false);

  const updateContent = useCallback(
    async (content: ProposalContent) => {
      if (!proposal) return;
      setSaving(true);
      setProposal((prev) => (prev ? { ...prev, content } : prev));

      await fetch(`/api/proposals/${proposal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });

      setSaving(false);
    },
    [proposal]
  );

  const publish = useCallback(async () => {
    if (!proposal) return;
    setSaving(true);

    const res = await fetch(`/api/proposals/${proposal.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'published' }),
    });

    const data = await res.json();
    setProposal(data.proposal);
    setSaving(false);
    return data.proposal as Proposal;
  }, [proposal]);

  return { proposal, setProposal, updateContent, publish, saving };
}
