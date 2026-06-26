import type { ProposalSection } from '@/lib/types';

export function ClosingSection({ section }: { section: ProposalSection }) {
  return (
    <div className="min-h-[297mm] flex items-center justify-center bg-white px-6 py-24">
      <div className="text-center max-w-2xl">
        <h2 className="text-5xl md:text-6xl font-semibold text-apple-text-primary font-heading mb-8">
          {section.title}
        </h2>
        <p className="text-xl leading-relaxed text-apple-text-secondary mb-12">
          {section.content}
        </p>
        <div className="text-apple-text-secondary space-y-1 text-sm">
          {section.details?.map((d, i) => (
            <p key={i}>
              <span className="text-apple-text-tertiary">{d.label}:</span>{' '}
              {d.value}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
