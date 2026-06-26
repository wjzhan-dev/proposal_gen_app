import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Proposal } from '@/lib/types';
import { ProposalEditor } from '@/components/proposal/ProposalEditor';

export default async function EditProposalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: proposal } = await supabase
    .from('proposals')
    .select('*')
    .eq('id', id)
    .eq('user_id', user!.id)
    .single<Proposal>();

  if (!proposal) notFound();

  return <ProposalEditor proposal={proposal} />;
}
