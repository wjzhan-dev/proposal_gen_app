import type { ProposalSection } from '@/lib/types';

export function IntroSection({ section }: { section: ProposalSection }) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-24">
      <h2 className="text-3xl font-semibold text-apple-text-primary font-heading mb-10">
        {section.title}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <p className="text-lg leading-relaxed text-apple-text-secondary">
          {section.content}
        </p>
        <div className="hidden md:block" /> {/* whitespace column */}
      </div>
    </div>
  );
}
