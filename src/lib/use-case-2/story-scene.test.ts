import { describe, expect, it } from 'vitest';
import { parseStoryScene, sceneBadgeLabel } from './story-scene';

describe('Use-Case 2.0 story scene mapping', () => {
  it('parses scene keys, focus, slice, and ucState from step scene records', () => {
    expect(parseStoryScene({})).toEqual({ scene: 'big-picture' });
    expect(parseStoryScene({ scene: 'tickets' })).toEqual({ scene: 'tickets' });
    expect(parseStoryScene({ scene: 'big-picture', focus: 'machine' })).toEqual({
      scene: 'big-picture',
      focus: 'machine',
    });
    expect(parseStoryScene({ scene: 'slices', slice: '3.1', ucState: 'simplest-story-fulfilled' })).toEqual({
      scene: 'slices',
      slice: '3.1',
      ucState: 'simplest-story-fulfilled',
    });
    expect(parseStoryScene({ scene: 'unknown-scene' })).toEqual({ scene: 'big-picture' });
  });

  it('produces readable badge labels for all 8 scene panels', () => {
    expect(sceneBadgeLabel({ scene: 'tickets' })).toContain('Flat backlog');
    expect(sceneBadgeLabel({ scene: 'big-picture', focus: 'machine' })).toContain('Big-Picture Map');
    expect(sceneBadgeLabel({ scene: 'flows', focus: 'alt' })).toContain('UC-3 Flows');
    expect(sceneBadgeLabel({ scene: 'slices', slice: '3.4' })).toContain('Slice 3.4');
    expect(sceneBadgeLabel({ scene: 'increments' })).toContain('Scrum Increments');
    expect(sceneBadgeLabel({ scene: 'kanban' })).toContain('Kanban Flow');
    expect(sceneBadgeLabel({ scene: 'fit-matrix' })).toContain('When It Fits');
    expect(sceneBadgeLabel({ scene: 'language-limit' })).toContain('Language Collisions');
  });
});
