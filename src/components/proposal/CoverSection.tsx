import type { ProposalSection } from '@/lib/types';

export function CoverSection({ section }: { section: ProposalSection }) {
  return (
    <div className="min-h-[297mm] flex items-center justify-center bg-gradient-to-b from-white via-gray-50 to-white px-8 py-24">
      <div className="text-center max-w-3xl">
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-semibold text-apple-text-primary font-heading tracking-tight leading-tight">
          {section.title}
        </h1>
        {section.subtitle && (
          <p className="mt-6 text-xl md:text-2xl text-apple-text-secondary font-light">
            {section.subtitle}
          </p>
        )}
        {section.content && (
          <p className="mt-8 text-lg text-apple-text-tertiary max-w-xl mx-auto">
            {section.content}
          </p>
        )}
      </div>
    </div>
  );
}
