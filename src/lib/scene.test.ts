import { describe, expect, it } from 'vitest';
import { parseSceneAttr } from './scene';

describe('parseSceneAttr', () => {
  it('parses key:value pairs', () => {
    expect(parseSceneAttr('godVessel:broken; lens: vessel-tracking')).toEqual({
      godVessel: 'broken',
      lens: 'vessel-tracking',
    });
  });

  it('ignores empty and malformed parts', () => {
    expect(parseSceneAttr('')).toEqual({});
    expect(parseSceneAttr('nonsense;;a:b')).toEqual({ a: 'b' });
  });
});
