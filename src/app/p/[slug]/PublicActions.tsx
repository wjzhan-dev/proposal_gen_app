'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Proposal } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { SignaturePad } from '@/components/signature/SignaturePad';
import { PaymentForm } from '@/components/payment/PaymentForm';

interface Props {
  proposal: Proposal;
}

export function PublicActions({ proposal }: Props) {
  const router = useRouter();
  const [signed, setSigned] = useState(!!proposal.signature_data);
  const [signatureData, setSignatureData] = useState<string | null>(
    proposal.signature_data
  );
  const [paid, setPaid] = useState(proposal.payment_status === 'paid');
  const [saving, setSaving] = useState(false);

  const handleSignatureSave = async (dataUrl: string) => {
    setSaving(true);
    setSignatureData(dataUrl);

    await fetch('/api/signature', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        proposalId: proposal.id,
        slug: proposal.public_slug,
        signatureData: dataUrl,
      }),
    });

    setSigned(true);
    setSaving(false);
  };

  const handlePaymentSuccess = () => {
    setPaid(true);
    router.push(`/p/${proposal.public_slug}/success`);
  };

  // Show signature first, then payment
  if (!signed) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-apple-divider p-8">
        <div className="flex items-center gap-2 mb-6">
          <span className="w-8 h-8 bg-apple-accent text-white rounded-full flex items-center justify-center text-sm font-medium">
            1
          </span>
          <h3 className="text-lg font-medium text-apple-text-primary">Sign the Proposal</h3>
        </div>
        <SignaturePad onSave={handleSignatureSave} />
        {saving && (
          <p className="text-sm text-apple-text-tertiary mt-3">Saving signature…</p>
        )}
      </div>
    );
  }

  // Signature done, show payment
  if (!paid) {
    return (
      <div className="space-y-6">
        <div className="bg-green-50 rounded-2xl p-6 flex items-center gap-3">
          <svg className="w-6 h-6 text-apple-success flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <p className="text-sm text-green-800">Signature saved successfully</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-apple-divider p-8">
          <div className="flex items-center gap-2 mb-6">
            <span className="w-8 h-8 bg-apple-accent text-white rounded-full flex items-center justify-center text-sm font-medium">
              2
            </span>
            <h3 className="text-lg font-medium text-apple-text-primary">
              Payment — {formatCurrency(proposal.total_amount)}
            </h3>
          </div>
          <PaymentForm
            proposalId={proposal.id}
            slug={proposal.public_slug!}
            amount={proposal.total_amount}
            onSuccess={handlePaymentSuccess}
          />
        </div>
      </div>
    );
  }

  return null;
}
