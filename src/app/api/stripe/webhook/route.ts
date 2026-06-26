import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import { createServiceClient } from '@/lib/supabase/server';

async function markProposalPaid(proposalId?: string) {
  if (!proposalId) return;
  const supabase = await createServiceClient();
  await supabase
    .from('proposals')
    .update({
      payment_status: 'paid',
      paid_at: new Date().toISOString(),
    })
    .eq('id', proposalId);
}

export async function POST(req: Request) {
  // Webhook secret not configured (sandbox mode) — skip gracefully
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ message: 'Webhook not configured — sandbox mode' });
  }

  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  // Handle Checkout Session completed
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    await markProposalPaid(session.metadata?.proposalId);
  }

  // Handle PaymentIntent succeeded (legacy)
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    await markProposalPaid(paymentIntent.metadata?.proposalId);
  }

  // Handle PaymentIntent failed
  if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object;
    if (paymentIntent.metadata?.proposalId) {
      const supabase = await createServiceClient();
      await supabase
        .from('proposals')
        .update({ payment_status: 'failed' })
        .eq('id', paymentIntent.metadata.proposalId);
    }
  }

  return NextResponse.json({ received: true });
}
