import type { Route } from '@/lib/content/links';

export type ApproachId = 'use-case-2' | 'ddd' | 'event-storming';
export type ApproachIcon = 'layers' | 'map' | 'sticky';

export interface ApproachNavItem {
  route: Route;
  label: string;
}

export interface ApproachDefinition {
  id: ApproachId;
  name: string;
  shortName: string;
  icon: ApproachIcon;
  baseRoute: Route;
  tagline: string;
  purpose: string;
  bestWhen: string;
  primaryQuestion: string;
  startingPoint: string;
  poOutput: string;
  navItems: readonly ApproachNavItem[];
}

export const APPROACHES: readonly ApproachDefinition[] = [
  {
    id: 'use-case-2',
    name: 'Use-Case 2.0',
    shortName: 'Use-Case 2.0',
    icon: 'layers',
    baseRoute: '/use-case-2',
    tagline: 'See the big picture, deliver in thin slices',
    purpose: 'Turn user goals and edge cases into a coherent big picture and thin, testable increments.',
    bestWhen: 'A flat user-story backlog loses the big picture, error cost is high, or release slicing is unclear.',
    primaryQuestion: 'What goals must the system fulfill, and how do we slice them into testable increments?',
    startingPoint: 'Actors, user and system goals, basic and alternative flows, and vertical slices',
    poOutput: 'Big-picture use-case map, flow outlines, thin testable slices, and an increment plan',
    navItems: [
      { route: '/use-case-2', label: 'Overview' },
      { route: '/use-case-2/story', label: 'Story' },
      { route: '/use-case-2/deck', label: 'Deck' },
      { route: '/use-case-2/explorer', label: 'Explorer' },
      { route: '/use-case-2/cheat-sheet', label: 'Cheat sheet' },
    ],
  },
  {
    id: 'ddd',
    name: 'Domain-Driven Design',
    shortName: 'DDD',
    icon: 'map',
    baseRoute: '/ddd',
    tagline: 'One world, many models',
    purpose: 'Clarify ubiquitous language, model boundaries, business invariants, and ownership.',
    bestWhen: 'Terms collide across teams, models grow tangled, or ownership rules are unclear.',
    primaryQuestion: 'Which words mean what, and which part of the product owns each rule?',
    startingPoint: 'Language, boundaries, and business invariants',
    poOutput: 'Bounded contexts, per-context glossary, and testable acceptance criteria',
    navItems: [
      { route: '/ddd', label: 'Overview' },
      { route: '/ddd/story', label: 'Story' },
      { route: '/ddd/deck', label: 'Deck' },
      { route: '/ddd/glossary', label: 'Glossary' },
      { route: '/ddd/contexts', label: 'Contexts' },
      { route: '/ddd/cheat-sheet', label: 'Cheat sheet' },
      { route: '/ddd/faq', label: 'FAQ' },
    ],
  },
  {
    id: 'event-storming',
    name: 'Event Storming',
    shortName: 'Event Storming',
    icon: 'sticky',
    baseRoute: '/event-storming',
    tagline: 'Put the business story on a wall of stickies',
    purpose: 'Discover what happens over time and surface missing business decisions across roles.',
    bestWhen: 'Starting discovery, aligning teams on a flow, or uncovering hidden assumptions.',
    primaryQuestion: 'What happens over time, and where do people disagree?',
    startingPoint: 'Past-tense business events on a timeline',
    poOutput: 'Shared timeline and a prioritized backlog of open decisions (hot spots)',
    navItems: [
      { route: '/event-storming', label: 'Overview' },
      { route: '/event-storming/story', label: 'Story' },
      { route: '/event-storming/deck', label: 'Deck' },
      { route: '/event-storming/board', label: 'Board' },
    ],
  },
];

export function getApproach(id: ApproachId): ApproachDefinition {
  const found = APPROACHES.find((a) => a.id === id);
  if (!found) throw new Error(`Unknown approach "${id}".`);
  return found;
}
