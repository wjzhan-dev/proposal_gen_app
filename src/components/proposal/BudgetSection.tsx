import type { ProposalSection } from '@/lib/types';

export function BudgetSection({ section }: { section: ProposalSection }) {
  const rows = section.rows || [];
  const grandTotal = rows.reduce((sum, row) => sum + row.total, 0);

  return (
    <div className="bg-apple-surface px-6 py-24">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-semibold text-apple-text-primary font-heading mb-10">
          {section.title}
        </h2>
        <p className="text-lg leading-relaxed text-apple-text-secondary mb-10 max-w-2xl">
          {section.content}
        </p>
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-apple-text-tertiary text-xs uppercase tracking-wide">
                <th className="text-left px-6 py-4 font-medium">Item</th>
                <th className="text-left px-6 py-4 font-medium">Description</th>
                <th className="text-right px-6 py-4 font-medium">Qty</th>
                <th className="text-right px-6 py-4 font-medium">Unit Price</th>
                <th className="text-right px-6 py-4 font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-apple-divider">
              {rows.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-apple-surface/50'}>
                  <td className="px-6 py-3 text-apple-text-primary font-medium">{row.label}</td>
                  <td className="px-6 py-3 text-apple-text-secondary">{row.description}</td>
                  <td className="px-6 py-3 text-right text-apple-text-secondary">{row.quantity}</td>
                  <td className="px-6 py-3 text-right text-apple-text-secondary">
                    ${row.unitPrice.toLocaleString()}
                  </td>
                  <td className="px-6 py-3 text-right text-apple-text-primary font-medium">
                    ${row.total.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-apple-text-primary">
                <td colSpan={4} className="px-6 py-4 text-right text-apple-text-primary font-semibold">
                  Total
                </td>
                <td className="px-6 py-4 text-right text-apple-text-primary font-semibold text-lg">
                  ${grandTotal.toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
