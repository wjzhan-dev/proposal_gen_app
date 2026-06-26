import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateProposalContent } from '@/lib/deepseek';

export async function POST(req: Request) {
  try {
    const { description } = await req.json();

    if (!description || description.trim().length < 50) {
      return NextResponse.json(
        { error: 'Description must be at least 50 characters.' },
        { status: 400 }
      );
    }

    // Authenticate
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Generate with DeepSeek V4 Pro
    const generated = await generateProposalContent(description.trim());

    // Calculate total amount in cents
    const budgetSection = generated.sections.find((s) => s.slug === 'budget');
    const totalAmount = budgetSection?.rows
      ? Math.round(
          budgetSection.rows.reduce((sum, row) => sum + row.total, 0) * 100
        )
      : 0;

    // Create proposal in database
    const { data: proposal, error } = await supabase
      .from('proposals')
      .insert({
        user_id: user.id,
        title: generated.proposalTitle || 'Untitled Proposal',
        user_description: description.trim(),
        content: {
          title: generated.proposalTitle,
          sections: generated.sections,
          totalAmount: totalAmount / 100,
        },
        total_amount: totalAmount,
      })
      .select()
      .single();

    if (error) {
      console.error('DB insert error:', error);
      return NextResponse.json(
        { error: 'Failed to save proposal' },
        { status: 500 }
      );
    }

    return NextResponse.json({ proposal });
  } catch (err) {
    console.error('Generation error:', err);
    return NextResponse.json(
      { error: 'Failed to generate proposal. Please try again.' },
      { status: 500 }
    );
  }
}
