import { describe, expect, it } from 'vitest';
import { rovingIndex } from './motion';

describe('rovingIndex', () => {
  it('wraps around horizontally', () => {
    expect(rovingIndex('ArrowRight', 2, 3)).toBe(0);
    expect(rovingIndex('ArrowLeft', 0, 3)).toBe(2);
    expect(rovingIndex('ArrowDown', 0, 3)).toBeNull();
  });

  it('supports both orientations and Home/End', () => {
    expect(rovingIndex('ArrowDown', 0, 3, 'both')).toBe(1);
    expect(rovingIndex('End', 0, 3)).toBe(2);
    expect(rovingIndex('Home', 2, 3)).toBe(0);
  });
});
