import type { ProposalSection } from '@/lib/types';

export function ScheduleSection({ section }: { section: ProposalSection }) {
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
          <div className="relative pl-8 border-l border-apple-divider space-y-8">
            {section.items.map((item, i) => {
              const [time, ...rest] = item.split(' - ');
              return (
                <div key={i} className="relative">
                  <div className="absolute -left-[35px] w-3 h-3 bg-white border-2 border-apple-accent rounded-full top-1" />
                  <span className="text-sm text-apple-text-tertiary font-mono">{time}</span>
                  <p className="text-apple-text-primary font-medium">{rest.join(' - ')}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
