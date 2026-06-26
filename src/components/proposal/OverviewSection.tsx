import type { ProposalSection } from '@/lib/types';

export function OverviewSection({ section }: { section: ProposalSection }) {
  return (
    <div className="bg-apple-surface px-6 py-24">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-semibold text-apple-text-primary font-heading mb-10">
          {section.title}
        </h2>
        <p className="text-lg leading-relaxed text-apple-text-secondary mb-12 max-w-2xl">
          {section.content}
        </p>
        {section.details && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {section.details.map((d, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm p-6">
                <p className="text-3xl font-semibold text-apple-accent mb-1">{d.value}</p>
                <p className="text-sm text-apple-text-secondary">{d.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
