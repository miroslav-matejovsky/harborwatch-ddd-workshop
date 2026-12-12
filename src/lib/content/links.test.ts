import { describe, expect, it } from 'vitest';
import { conceptUrl, contextUrl, faqUrl, glossaryUrl, hotspotUrl, joinBase, slideUrl, storyStepUrl } from './links';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

describe('joinBase', () => {
  it('joins a base path and a route without doubling slashes', () => {
    expect(joinBase('/harborwatch', '/ddd/story/')).toBe('/harborwatch/ddd/story/');
    expect(joinBase('/harborwatch/', 'ddd/story/')).toBe('/harborwatch/ddd/story/');
    expect(joinBase('/', '/ddd/story/')).toBe('/ddd/story/');
  });
});

describe('cross-link builders respect BASE_URL', () => {
  it('builds deep links', () => {
    expect(storyStepUrl('act-3-ack')).toBe(`${base}/ddd/story/#act-3-ack`);
    expect(storyStepUrl('es-1', '/event-storming')).toBe(`${base}/event-storming/#es-1`);
    expect(slideUrl('god-vessel')).toBe(`${base}/ddd/deck/#god-vessel`);
    expect(slideUrl('god-vessel', 2)).toBe(`${base}/ddd/deck/#god-vessel/2`);
    expect(slideUrl('god-vessel', 2, '/ddd/deck')).toBe(`${base}/ddd/deck/#god-vessel/2`);
    expect(glossaryUrl('observation')).toBe(`${base}/ddd/glossary/#observation`);
    expect(conceptUrl('aggregates')).toBe(`${base}/ddd/glossary/#concept-aggregates`);
    expect(contextUrl('vessel-tracking')).toBe(`${base}/ddd/contexts/#vessel-tracking`);
    expect(faqUrl('where-to-start')).toBe(`${base}/ddd/faq/#where-to-start`);
    expect(hotspotUrl(7)).toBe(`${base}/event-storming/board/#hotspot-7`);
  });
});
