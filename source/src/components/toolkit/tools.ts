import { content } from '../../content';
import { estimateMinutes } from '../../engine/learn/ui';
import { features } from '../../engine/react/instances';
import type { Signal } from '../../engine/runtime/signals';
import type { IconName } from '../Icon';

export interface Tool {
  id: string;
  to: string;
  icon: IconName;
  title: string;
  pitch: string;
  /** The answer the visitor gets, in a few words. */
  outcome: string;
  minutes: number;
  /** What the visitor sees as a result of opening the tool. */
  signal?: Signal;
  enabled: boolean;
}

const routeCopy = (page: string) => content.engine.routes.find((r) => r.page === page);

/** The free tools, in the order they appear on the hub. Copy comes from the route manifest where it exists. */
export function toolkitTools(): Tool[] {
  const readinessMinutes = estimateMinutes(content.assessment.questions.length);
  const finderMinutes = Math.max(1, Math.round((content.finder.questions.length * 15) / 60));
  const opportunity = routeCopy('opportunity');
  const readiness = routeCopy('readiness');
  const radar = routeCopy('radar');

  return [
    {
      id: 'opportunity',
      to: '/toolkit/opportunity-sizer',
      icon: 'trending-up',
      title: opportunity?.title ?? 'Opportunity sizer',
      pitch: opportunity?.description ?? '',
      outcome: 'A transparent view of capacity tied to repeat work',
      minutes: 3,
      enabled: features.opportunity,
    },
    {
      id: 'readiness',
      to: '/toolkit/readiness-assessment',
      icon: 'gauge',
      title: readiness?.title ?? 'Readiness assessment',
      pitch: readiness?.description ?? '',
      outcome: 'A score by dimension and a recommended next step',
      minutes: readinessMinutes,
      signal: 'readiness-completed',
      enabled: features.readiness,
    },
    {
      id: 'radar',
      to: '/toolkit/tech-radar',
      icon: 'radar',
      title: radar?.title ?? 'Technology radar',
      pitch: radar?.description ?? '',
      outcome: 'Our opinion on what to adopt, trial, assess or hold',
      minutes: 3,
      enabled: features.radar,
    },
    {
      id: 'finder',
      to: '/#find',
      icon: 'compass',
      title: 'Workflow opportunity finder',
      pitch: 'Answer practical questions about your situation and explore capability areas that may fit.',
      outcome: 'A shortlist of directions to explore',
      minutes: finderMinutes,
      signal: 'finder-used',
      enabled: true,
    },
  ];
}
