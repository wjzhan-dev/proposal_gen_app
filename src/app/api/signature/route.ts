import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  const { proposalId, slug, signatureData } = await req.json();

  if (!proposalId || !slug || !signatureData) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const supabase = await createServiceClient();

  const { data: proposal, error: fetchError } = await supabase
    .from('proposals')
    .select('id, public_slug, status')
    .eq('id', proposalId)
    .eq('public_slug', slug)
    .eq('status', 'published')
    .single();

  if (fetchError || !proposal) {
    return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
  }

  const { error } = await supabase
    .from('proposals')
    .update({
      signature_data: signatureData,
      signed_at: new Date().toISOString(),
    })
    .eq('id', proposalId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
