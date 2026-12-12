import { describe, expect, it } from 'vitest';
import { APPROACHES, getApproach, type ApproachId } from './approaches';

describe('approaches registry', () => {
  it('registers Event Storming, Use-Case 2.0, and DDD in order with unique ids and base routes', () => {
    const ids = APPROACHES.map((a) => a.id);
    const routes = APPROACHES.map((a) => a.baseRoute);

    expect(ids).toEqual(['event-storming', 'use-case-2', 'ddd']);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(routes).size).toBe(routes.length);
  });

  it('returns the matching definition from getApproach', () => {
    const es = getApproach('event-storming');
    const uc = getApproach('use-case-2');
    const ddd = getApproach('ddd');

    expect(es.id).toBe('event-storming');
    expect(es.baseRoute).toBe('/event-storming');
    expect(uc.id).toBe('use-case-2');
    expect(uc.baseRoute).toBe('/use-case-2');
    expect(uc.shortName).toBe('Use-Case 2.0');
    expect(ddd.id).toBe('ddd');
    expect(ddd.baseRoute).toBe('/ddd');
  });

  it('throws on unknown approach ids', () => {
    expect(() => getApproach('unknown' as ApproachId)).toThrow(/Unknown approach/);
  });
});
