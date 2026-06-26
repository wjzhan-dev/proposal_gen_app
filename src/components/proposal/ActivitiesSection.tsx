import type { ProposalSection } from '@/lib/types';

export function ActivitiesSection({ section }: { section: ProposalSection }) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-24">
      <h2 className="text-3xl font-semibold text-apple-text-primary font-heading mb-10">
        {section.title}
      </h2>
      <p className="text-lg leading-relaxed text-apple-text-secondary mb-10 max-w-2xl">
        {section.content}
      </p>
      {section.items && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {section.items.map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl shadow-sm border border-apple-divider p-6 hover:shadow-md transition"
            >
              <div className="w-2 h-2 bg-apple-accent rounded-full mb-3" />
              <p className="text-apple-text-primary font-medium">{item}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
