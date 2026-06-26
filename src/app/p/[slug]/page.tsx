import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Proposal } from '@/lib/types';
import { ProposalTemplate } from '@/components/proposal/ProposalTemplate';
import { PublicActions } from './PublicActions';

export default async function PublicProposalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: proposal } = await supabase
    .from('proposals')
    .select('*')
    .eq('public_slug', slug)
    .eq('status', 'published')
    .single<Proposal>();

  if (!proposal) notFound();

  const isComplete =
    !!proposal.signature_data && proposal.payment_status === 'paid';

  if (isComplete) {
    redirect(`/p/${slug}/success`);
  }

  return (
    <div>
      {/* Proposal content */}
      <ProposalTemplate content={proposal.content} />

      {/* Signature & Payment section */}
      <div id="actions" className="max-w-2xl mx-auto px-6 py-16 border-t border-apple-divider no-print">
        <h2 className="text-2xl font-semibold text-apple-text-primary font-heading mb-8 text-center">
          Accept This Proposal
        </h2>

        <PublicActions proposal={proposal} />
      </div>
    </div>
  );
}
