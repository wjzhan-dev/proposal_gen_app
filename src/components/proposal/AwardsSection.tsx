import type { ProposalSection } from '@/lib/types';

export function AwardsSection({ section }: { section: ProposalSection }) {
  return (
    <div className="bg-apple-surface px-6 py-24">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-semibold text-apple-text-primary font-heading mb-10">
          {section.title}
        </h2>
        <p className="text-lg leading-relaxed text-apple-text-secondary mb-10 max-w-2xl">
          {section.content}
        </p>
        {section.items && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {section.items.map((item, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm p-6 text-center">
                <div className="w-12 h-12 bg-apple-surface rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-xl">&#9733;</span>
                </div>
                <p className="text-apple-text-primary font-medium">{item}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
