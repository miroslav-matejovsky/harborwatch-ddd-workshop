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
  | '/story'
  | '/deck'
  | '/deck/presenter'
  | '/glossary'
  | '/contexts'
  | '/event-storming'
  | '/cheat-sheet'
  | '/faq';

export const routeUrl = (route: Route): string => withBase(route === '/' ? '/' : `${route}/`);

const hashed = (route: Route, id: string) => `${routeUrl(route)}#${encodeURIComponent(id)}`;

/** A deck slide, optionally at a fragment (`/deck/#bounded-contexts-3`). */
export const slideUrl = (slideId: string, fragment?: number): string =>
  hashed('/deck', fragment ? `${slideId}/${fragment}` : slideId).replace('%2F', '/');

export const storyStepUrl = (stepId: string): string => hashed('/story', stepId);
export const glossaryUrl = (termId: string): string => hashed('/glossary', termId);
export const conceptUrl = (conceptId: string): string => hashed('/glossary', `concept-${conceptId}`);
export const contextUrl = (contextId: string): string => hashed('/contexts', contextId);
export const hotspotUrl = (number: number): string => hashed('/event-storming', `hotspot-${number}`);
export const eventUrl = (eventId: string): string => hashed('/glossary', `event-${eventId}`);
export const faqUrl = (faqId: string): string => hashed('/faq', faqId);
