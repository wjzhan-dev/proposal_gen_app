import type { ProposalSection } from '@/lib/types';

export function TeamSection({ section }: { section: ProposalSection }) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-24">
      <h2 className="text-3xl font-semibold text-apple-text-primary font-heading mb-10">
        {section.title}
      </h2>
      <p className="text-lg leading-relaxed text-apple-text-secondary mb-10 max-w-2xl">
        {section.content}
      </p>
      {section.details && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {section.details.map((d, i) => (
            <div key={i} className="text-center">
              <div className="w-20 h-20 bg-apple-surface rounded-full mx-auto mb-3 flex items-center justify-center">
                <span className="text-2xl text-apple-text-tertiary font-medium">
                  {d.value?.charAt(0) || '?'}
                </span>
              </div>
              <p className="font-medium text-apple-text-primary">{d.label}</p>
              <p className="text-sm text-apple-text-secondary">{d.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
