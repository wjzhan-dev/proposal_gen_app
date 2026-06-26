import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatDate, formatCurrency, truncate } from '@/lib/utils';
import type { Proposal } from '@/lib/types';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: proposals } = await supabase
    .from('proposals')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })
    .returns<Proposal[]>();

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-apple-text-primary font-heading">
            Proposals
          </h1>
          <p className="mt-1 text-apple-text-secondary">
            {proposals?.length ?? 0} proposal{(proposals?.length ?? 0) !== 1 ? 's' : ''}
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="px-6 py-3 bg-apple-accent text-white font-medium rounded-xl hover:opacity-90 transition inline-flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
          </svg>
          Create New
        </Link>
      </div>

      {!proposals || proposals.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-apple-surface rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-apple-text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-apple-text-primary mb-2">No proposals yet</h2>
          <p className="text-apple-text-secondary mb-8">
            Create your first proposal with AI in under a minute.
          </p>
          <Link
            href="/dashboard/new"
            className="px-6 py-3 bg-apple-accent text-white font-medium rounded-xl hover:opacity-90 transition"
          >
            Create Your First Proposal
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {proposals.map((proposal) => (
            <Link
              key={proposal.id}
              href={`/dashboard/proposals/${proposal.id}`}
              className="block bg-white rounded-2xl shadow-sm border border-apple-divider p-6 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-semibold text-apple-text-primary truncate">
                      {proposal.title}
                    </h3>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        proposal.status === 'published'
                          ? 'bg-green-50 text-green-700'
                          : 'bg-gray-100 text-apple-text-secondary'
                      }`}
                    >
                      {proposal.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="text-sm text-apple-text-secondary">
                    {proposal.client_name && `${proposal.client_name}`}
                    {proposal.client_company && ` · ${proposal.client_company}`}
                  </p>
                  <p className="text-xs text-apple-text-tertiary mt-1">
                    {truncate(proposal.user_description || 'No description', 120)}
                  </p>
                </div>
                <div className="text-right ml-6 flex-shrink-0">
                  <p className="text-lg font-semibold text-apple-text-primary">
                    {formatCurrency(proposal.total_amount)}
                  </p>
                  <p className="text-xs text-apple-text-tertiary mt-1">
                    {formatDate(proposal.created_at)}
                  </p>
                  {proposal.payment_status === 'paid' && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 mt-1">
                      Paid
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
