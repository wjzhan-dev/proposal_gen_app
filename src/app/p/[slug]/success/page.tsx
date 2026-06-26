import { redirect } from 'next/navigation';
import { stripe } from '@/lib/stripe/client';
import { createServiceClient } from '@/lib/supabase/server';
import { SuccessAnimation } from '@/components/animations/SuccessAnimation';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ session_id?: string }>;
}

export default async function SuccessPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { session_id } = await searchParams;

  // Verify payment via Stripe session if session_id present
  if (session_id) {
    try {
      const session = await stripe.checkout.sessions.retrieve(session_id);

      if (session.payment_status === 'paid' && session.metadata?.proposalId) {
        const supabase = await createServiceClient();

        // Only update if not already paid
        const { data: proposal } = await supabase
          .from('proposals')
          .select('payment_status')
          .eq('id', session.metadata.proposalId)
          .single();

        if (proposal && proposal.payment_status !== 'paid') {
          await supabase
            .from('proposals')
            .update({
              payment_status: 'paid',
              paid_at: new Date().toISOString(),
            })
            .eq('id', session.metadata.proposalId);
        }
      }
    } catch {
      // If session verification fails, still show success page
      // (payment may have been handled by webhook)
    }
  }

  return <SuccessAnimation />;
}
