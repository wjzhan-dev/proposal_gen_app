'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Proposal, ProposalContent, ProposalSection } from '@/lib/types';
import { SECTION_DEFINITIONS } from '@/lib/constants';
import { ProposalTemplate } from './ProposalTemplate';

interface Props {
  proposal: Proposal;
}

export function ProposalEditor({ proposal: initial }: Props) {
  const router = useRouter();
  const [proposal, setProposal] = useState<Proposal>(initial);
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [activeSection, setActiveSection] = useState(0);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const content = proposal.content;

  const updateSection = useCallback(
    async (index: number, updates: Partial<ProposalSection>) => {
      const sections = [...content.sections];
      sections[index] = { ...sections[index], ...updates };
      const newContent: ProposalContent = { ...content, sections };
      setProposal((p) => ({ ...p, content: newContent }));

      // Debounced auto-save
      setSaving(true);
      await fetch(`/api/proposals/${proposal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newContent }),
      });
      setSaving(false);
    },
    [content, proposal.id]
  );

  const updateBudgetRow = useCallback(
    async (rowIndex: number, field: string, value: string | number) => {
      const budgetIdx = content.sections.findIndex((s) => s.slug === 'budget');
      if (budgetIdx === -1) return;
      const rows = [...(content.sections[budgetIdx].rows || [])];
      rows[rowIndex] = { ...rows[rowIndex], [field]: value };
      if (field === 'quantity' || field === 'unitPrice') {
        rows[rowIndex].total = rows[rowIndex].quantity * rows[rowIndex].unitPrice;
      }
      await updateSection(budgetIdx, {
        rows,
      });
    },
    [content, updateSection]
  );

  const handlePublish = async () => {
    setPublishing(true);
    const res = await fetch(`/api/proposals/${proposal.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'published' }),
    });
    const data = await res.json();
    setProposal(data.proposal);
    setPublishing(false);
    router.refresh();
  };

  const [deleting, setDeleting] = useState(false);
  const handleDelete = async () => {
    if (!confirm('Delete this proposal permanently? This cannot be undone.')) return;
    setDeleting(true);
    await fetch(`/api/proposals/${proposal.id}`, { method: 'DELETE' });
    router.push('/dashboard');
    router.refresh();
  };

  const section = content.sections[activeSection];
  const definition = SECTION_DEFINITIONS[activeSection];

  // Compute origin client-side only to avoid hydration mismatch
  const [origin, setOrigin] = useState('');
  useEffect(() => { setOrigin(window.location.origin); }, []);
  const publicUrl = proposal.public_slug
    ? `${origin}/p/${proposal.public_slug}`
    : null;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-apple-text-primary font-heading">
            {proposal.title}
          </h1>
          <p className="text-sm text-apple-text-secondary mt-1">
            Created {new Date(proposal.created_at).toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {saving && (
            <span className="text-xs text-apple-text-tertiary">Saving…</span>
          )}
          {proposal.status === 'published' && publicUrl && (
            <button
              onClick={() => {
                navigator.clipboard.writeText(publicUrl);
              }}
              className="px-4 py-2 text-sm font-medium text-apple-accent bg-apple-surface rounded-xl hover:opacity-90 transition"
            >
              Copy Public Link
            </button>
          )}
          {proposal.status === 'draft' && (
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="px-6 py-2 bg-apple-accent text-white font-medium rounded-xl hover:opacity-90 disabled:opacity-50 transition text-sm"
            >
              {publishing ? 'Publishing…' : 'Publish'}
            </button>
          )}
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl disabled:opacity-50 transition"
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>

      {/* Public link display */}
      {proposal.status === 'published' && publicUrl && (
        <div className="mb-6 p-3 bg-apple-surface rounded-xl text-sm text-apple-text-secondary">
          Public URL:{' '}
          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-apple-accent hover:underline font-medium"
          >
            {publicUrl}
          </a>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-apple-surface rounded-xl p-1 w-fit">
        <button
          onClick={() => setTab('edit')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            tab === 'edit'
              ? 'bg-white text-apple-text-primary shadow-sm'
              : 'text-apple-text-secondary hover:text-apple-text-primary'
          }`}
        >
          Edit
        </button>
        <button
          onClick={() => setTab('preview')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            tab === 'preview'
              ? 'bg-white text-apple-text-primary shadow-sm'
              : 'text-apple-text-secondary hover:text-apple-text-primary'
          }`}
        >
          Preview
        </button>
      </div>

      {tab === 'edit' ? (
        <div className="flex gap-6">
          {/* Section sidebar */}
          <div className="w-48 flex-shrink-0 space-y-1">
            {SECTION_DEFINITIONS.map((def, i) => (
              <button
                key={def.slug}
                onClick={() => setActiveSection(i)}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition ${
                  i === activeSection
                    ? 'bg-apple-accent text-white font-medium'
                    : 'text-apple-text-secondary hover:bg-apple-surface hover:text-apple-text-primary'
                }`}
              >
                {def.label}
              </button>
            ))}
          </div>

          {/* Section editor */}
          <div className="flex-1 bg-white rounded-2xl border border-apple-divider p-6">
            {definition && section ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-apple-text-tertiary mb-1 uppercase tracking-wide">
                    Section Title
                  </label>
                  <input
                    type="text"
                    value={section.title}
                    onChange={(e) =>
                      updateSection(activeSection, { title: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-apple-divider bg-apple-surface text-apple-text-primary focus:outline-none focus:ring-2 focus:ring-apple-accent"
                  />
                </div>

                {section.subtitle !== undefined && (
                  <div>
                    <label className="block text-xs text-apple-text-tertiary mb-1 uppercase tracking-wide">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={section.subtitle || ''}
                      onChange={(e) =>
                        updateSection(activeSection, { subtitle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-apple-divider bg-apple-surface text-apple-text-primary focus:outline-none focus:ring-2 focus:ring-apple-accent"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs text-apple-text-tertiary mb-1 uppercase tracking-wide">
                    Content
                  </label>
                  <textarea
                    rows={6}
                    value={section.content || ''}
                    onChange={(e) =>
                      updateSection(activeSection, { content: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-apple-divider bg-apple-surface text-apple-text-primary focus:outline-none focus:ring-2 focus:ring-apple-accent resize-y"
                  />
                </div>

                {/* Budget table editor */}
                {section.slug === 'budget' && section.rows && (
                  <div>
                    <label className="block text-xs text-apple-text-tertiary mb-2 uppercase tracking-wide">
                      Budget Line Items
                    </label>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-apple-text-tertiary text-xs">
                          <th className="text-left pb-2">Item</th>
                          <th className="text-left pb-2">Description</th>
                          <th className="text-right pb-2 w-16">Qty</th>
                          <th className="text-right pb-2 w-24">Unit Price</th>
                          <th className="text-right pb-2 w-24">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {section.rows.map((row, ri) => (
                          <tr key={ri} className="border-t border-apple-divider">
                            <td className="py-1.5 pr-2">
                              <input
                                type="text"
                                value={row.label}
                                onChange={(e) => updateBudgetRow(ri, 'label', e.target.value)}
                                className="w-full px-2 py-1 rounded border border-apple-divider bg-apple-surface text-sm"
                              />
                            </td>
                            <td className="py-1.5 pr-2">
                              <input
                                type="text"
                                value={row.description}
                                onChange={(e) => updateBudgetRow(ri, 'description', e.target.value)}
                                className="w-full px-2 py-1 rounded border border-apple-divider bg-apple-surface text-sm"
                              />
                            </td>
                            <td className="py-1.5 pr-2">
                              <input
                                type="number"
                                value={row.quantity}
                                onChange={(e) => updateBudgetRow(ri, 'quantity', Number(e.target.value))}
                                className="w-full px-2 py-1 rounded border border-apple-divider bg-apple-surface text-right text-sm"
                              />
                            </td>
                            <td className="py-1.5 pr-2">
                              <input
                                type="number"
                                value={row.unitPrice}
                                onChange={(e) => updateBudgetRow(ri, 'unitPrice', Number(e.target.value))}
                                className="w-full px-2 py-1 rounded border border-apple-divider bg-apple-surface text-right text-sm"
                              />
                            </td>
                            <td className="py-1.5 text-right font-medium">
                              ${row.total.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Details editor (key-value pairs) */}
                {section.details && (
                  <div>
                    <label className="block text-xs text-apple-text-tertiary mb-2 uppercase tracking-wide">
                      Details
                    </label>
                    {section.details.map((detail, di) => (
                      <div key={di} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={detail.label}
                          onChange={(e) => {
                            const newDetails = [...section.details!];
                            newDetails[di] = { ...newDetails[di], label: e.target.value };
                            updateSection(activeSection, { details: newDetails });
                          }}
                          className="flex-1 px-2 py-1 rounded border border-apple-divider bg-apple-surface text-sm font-medium"
                          placeholder="Label"
                        />
                        <input
                          type="text"
                          value={detail.value}
                          onChange={(e) => {
                            const newDetails = [...section.details!];
                            newDetails[di] = { ...newDetails[di], value: e.target.value };
                            updateSection(activeSection, { details: newDetails });
                          }}
                          className="flex-[2] px-2 py-1 rounded border border-apple-divider bg-apple-surface text-sm"
                          placeholder="Value"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Items editor (list items) */}
                {section.items && (
                  <div>
                    <label className="block text-xs text-apple-text-tertiary mb-2 uppercase tracking-wide">
                      Items
                    </label>
                    {section.items.map((item, ii) => (
                      <input
                        key={ii}
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const newItems = [...section.items!];
                          newItems[ii] = e.target.value;
                          updateSection(activeSection, { items: newItems });
                        }}
                        className="w-full px-3 py-1.5 mb-1.5 rounded border border-apple-divider bg-apple-surface text-sm"
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-apple-text-tertiary">Select a section to edit.</p>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-apple-divider overflow-hidden">
          <ProposalTemplate content={proposal.content} />
        </div>
      )}
    </div>
  );
}
