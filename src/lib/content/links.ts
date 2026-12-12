/**
 * Typed URL builders for cross-links (plan step 10). Every internal link goes through `withBase`,
 * so the site works under a sub-path (GitHub Pages project site) and at a domain root alike.
 */

export function joinBase(base: string, path: string): string {
  const b = base.endsWith('/') ? base.slice(0, -1) : base;
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${b}${p}`;
}

export const withBase = (path: string): string => joinBase(import.meta.env.BASE_URL, path);

export type Route =
  | '/'
  | '/ddd'
  | '/ddd/story'
  | '/ddd/deck'
  | '/ddd/deck/presenter'
  | '/ddd/glossary'
  | '/ddd/contexts'
  | '/ddd/cheat-sheet'
  | '/ddd/faq'
  | '/event-storming'
  | '/event-storming/story'
  | '/event-storming/deck'
  | '/event-storming/deck/presenter'
  | '/event-storming/board'
  | '/use-case-2'
  | '/use-case-2/story'
  | '/use-case-2/deck'
  | '/use-case-2/deck/presenter'
  | '/use-case-2/explorer'
  | '/use-case-2/cheat-sheet';

export const routeUrl = (route: Route): string => withBase(route === '/' ? '/' : `${route}/`);

const hashed = (route: Route, id: string) => `${routeUrl(route)}#${encodeURIComponent(id)}`;

/** A deck slide, optionally at a fragment (`/ddd/deck/#bounded-contexts/3`). */
export const slideUrl = (slideId: string, fragment?: number, route: Route = '/ddd/deck'): string =>
  hashed(route, fragment ? `${slideId}/${fragment}` : slideId).replace('%2F', '/');

export const storyStepUrl = (stepId: string, route: Route = '/ddd/story'): string => hashed(route, stepId);
export const glossaryUrl = (termId: string): string => hashed('/ddd/glossary', termId);
export const conceptUrl = (conceptId: string): string => hashed('/ddd/glossary', `concept-${conceptId}`);
export const contextUrl = (contextId: string): string => hashed('/ddd/contexts', contextId);
export const hotspotUrl = (number: number): string => hashed('/event-storming/board', `hotspot-${number}`);
export const eventUrl = (eventId: string): string => hashed('/ddd/glossary', `event-${eventId}`);
export const faqUrl = (faqId: string): string => hashed('/ddd/faq', faqId);
export const useCaseUrl = (ucId: string): string => hashed('/use-case-2/explorer', ucId);
export const sliceUrl = (sliceId: string): string => hashed('/use-case-2/explorer', sliceId);
