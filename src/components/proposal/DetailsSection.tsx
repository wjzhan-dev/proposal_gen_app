import type { ProposalSection } from '@/lib/types';

export function DetailsSection({ section }: { section: ProposalSection }) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-24">
      <h2 className="text-3xl font-semibold text-apple-text-primary font-heading mb-10">
        {section.title}
      </h2>
      <p className="text-lg leading-relaxed text-apple-text-secondary mb-10 max-w-2xl">
        {section.content}
      </p>
      {section.details && (
        <div className="divide-y divide-apple-divider">
          {section.details.map((d, i) => (
            <div key={i} className="flex justify-between py-5">
              <span className="text-apple-text-secondary text-sm uppercase tracking-wide">
                {d.label}
              </span>
              <span className="text-apple-text-primary font-medium">{d.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
