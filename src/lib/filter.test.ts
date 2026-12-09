import { describe, expect, it } from 'vitest';
import { matches } from './filter';

describe('glossary filter', () => {
  it('matches every word, case-insensitively, in any order', () => {
    expect(matches('Resolved warning: the business conditions are satisfied', 'WARNING resolved')).toBe(true);
    expect(matches('Resolved warning', 'resolved incident')).toBe(false);
  });
  it('matches everything for an empty query', () => {
    expect(matches('anything', '   ')).toBe(true);
  });
});
