import type { ProposalContent } from '@/lib/types';
import { CoverSection } from './CoverSection';
import { IntroSection } from './IntroSection';
import { TeamSection } from './TeamSection';
import { OverviewSection } from './OverviewSection';
import { DetailsSection } from './DetailsSection';
import { ScheduleSection } from './ScheduleSection';
import { ActivitiesSection } from './ActivitiesSection';
import { AwardsSection } from './AwardsSection';
import { MenuSection } from './MenuSection';
import { BudgetSection } from './BudgetSection';
import { ClosingSection } from './ClosingSection';

interface Props {
  content: ProposalContent;
}

export function ProposalTemplate({ content }: Props) {
  const sectionMap: Record<string, React.ComponentType<{ section: any }>> = {
    cover: CoverSection,
    intro: IntroSection,
    team: TeamSection,
    overview: OverviewSection,
    details: DetailsSection,
    schedule: ScheduleSection,
    activities: ActivitiesSection,
    awards: AwardsSection,
    menu: MenuSection,
    budget: BudgetSection,
    closing: ClosingSection,
  };

  const sections = content.sections || [];

  return (
    <div className="proposal-document">
      {sections.map((section, index) => {
        const Component = sectionMap[section.slug];
        if (!Component) return null;
        return (
          <div key={index} className="proposal-page">
            <Component section={section} />
          </div>
        );
      })}
    </div>
  );
}
