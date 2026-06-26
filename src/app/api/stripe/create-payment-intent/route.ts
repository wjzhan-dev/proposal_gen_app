import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import { createServiceClient } from '@/lib/supabase/server';
import { headers } from 'next/headers';

export async function POST(req: Request) {
  const { proposalId, slug } = await req.json();

  if (!proposalId || !slug) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const supabase = await createServiceClient();

  const { data: proposal, error } = await supabase
    .from('proposals')
    .select('*')
    .eq('id', proposalId)
    .eq('public_slug', slug)
    .eq('status', 'published')
    .single();

  if (error || !proposal) {
    return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
  }

  if (proposal.payment_status === 'paid') {
    return NextResponse.json({ error: 'Already paid' }, { status: 400 });
  }

  const headersList = await headers();
  const origin = headersList.get('origin') || 'http://localhost:3000';

  // Create Stripe Checkout Session
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: proposal.title || 'Event Proposal',
            description: proposal.client_company
              ? `Proposal for ${proposal.client_company}`
              : 'Event proposal payment',
          },
          unit_amount: proposal.total_amount,
        },
        quantity: 1,
      },
    ],
    metadata: {
      proposalId: proposal.id,
      slug: proposal.public_slug,
    },
    success_url: `${origin}/p/${slug}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/p/${slug}`,
  });

  // Update proposal with session ID
  await supabase
    .from('proposals')
    .update({
      stripe_payment_intent_id: session.id,
      payment_status: 'processing',
    })
    .eq('id', proposal.id);

  return NextResponse.json({ url: session.url });
}
