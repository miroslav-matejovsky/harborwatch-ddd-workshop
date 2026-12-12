import { describe, expect, it } from 'vitest';
import { conceptUrl, glossaryUrl, hotspotUrl, joinBase, slideUrl, storyStepUrl } from './links';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

describe('joinBase', () => {
  it('joins a base path and a route without doubling slashes', () => {
    expect(joinBase('/harborwatch', '/story/')).toBe('/harborwatch/story/');
    expect(joinBase('/harborwatch/', 'story/')).toBe('/harborwatch/story/');
    expect(joinBase('/', '/story/')).toBe('/story/');
  });
});

describe('cross-link builders respect BASE_URL', () => {
  it('builds deep links', () => {
    expect(storyStepUrl('act-3-ack')).toBe(`${base}/story/#act-3-ack`);
    expect(slideUrl('god-vessel')).toBe(`${base}/deck/#god-vessel`);
    expect(slideUrl('god-vessel', 2)).toBe(`${base}/deck/#god-vessel/2`);
    expect(glossaryUrl('observation')).toBe(`${base}/glossary/#observation`);
    expect(conceptUrl('aggregates')).toBe(`${base}/glossary/#concept-aggregates`);
    expect(hotspotUrl(7)).toBe(`${base}/event-storming/#hotspot-7`);
  });
});
