import type { ProposalSection } from '@/lib/types';

export function MenuSection({ section }: { section: ProposalSection }) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-24">
      <h2 className="text-3xl font-semibold text-apple-text-primary font-heading mb-10">
        {section.title}
      </h2>
      <p className="text-lg leading-relaxed text-apple-text-secondary mb-10 max-w-2xl">
        {section.content}
      </p>
      {section.items && (
        <div className="space-y-4">
          {section.items.map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl shadow-sm border border-apple-divider p-5 flex justify-between items-center"
            >
              <span className="text-apple-text-primary font-medium">{item}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
