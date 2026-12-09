import { describe, expect, it } from 'vitest';
import { activeFromTops, applyAction, clampIndex, indexOfStep, parseHash, sceneAt, stepKeyAction } from './engine';

describe('stepKeyAction', () => {
  it('maps clicker and keyboard keys', () => {
    expect(stepKeyAction({ key: 'PageDown' })).toBe('next');
    expect(stepKeyAction({ key: 'PageUp' })).toBe('prev');
    expect(stepKeyAction({ key: 'ArrowRight' })).toBe('next');
    expect(stepKeyAction({ key: ' ' })).toBe('next');
    expect(stepKeyAction({ key: ' ', shiftKey: true })).toBe('prev');
    expect(stepKeyAction({ key: 'Home' })).toBe('first');
    expect(stepKeyAction({ key: 'x' })).toBeNull();
  });

  it('ignores keys with modifiers so browser shortcuts keep working', () => {
    expect(stepKeyAction({ key: 'ArrowRight', altKey: true })).toBeNull();
    expect(stepKeyAction({ key: 'PageDown', ctrlKey: true })).toBeNull();
  });
});

describe('navigation', () => {
  it('stays within the boundaries', () => {
    expect(applyAction(0, 5, 'prev')).toBe(0);
    expect(applyAction(4, 5, 'next')).toBe(4);
    expect(applyAction(2, 5, 'next')).toBe(3);
    expect(applyAction(2, 5, 'first')).toBe(0);
    expect(applyAction(2, 5, 'last')).toBe(4);
  });

  it('handles an empty step list', () => {
    expect(clampIndex(3, 0)).toBe(-1);
  });
});

describe('hash parsing', () => {
  it('reads step ids from hashes', () => {
    expect(parseHash('#act-3-ack')).toBe('act-3-ack');
    expect(parseHash('act-3-ack')).toBe('act-3-ack');
    expect(parseHash('#')).toBeNull();
    expect(parseHash('')).toBeNull();
    expect(parseHash('#caf%C3%A9')).toBe('café');
  });

  it('finds the index of a step id', () => {
    const ids = ['prologue-1', 'prologue-2', 'act-1-area'];
    expect(indexOfStep(ids, 'prologue-2')).toBe(1);
    expect(indexOfStep(ids, 'missing')).toBe(-1);
    expect(indexOfStep(ids, null)).toBe(-1);
  });
});

describe('sceneAt: state is a function of the step index', () => {
  const scenes = [{ label: 'Registered Vessel', area: 'hidden' }, { area: 'visible' }, { label: 'Track T-204' }, {}];

  it('merges the steps up to the index', () => {
    expect(sceneAt(scenes, 0)).toEqual({ label: 'Registered Vessel', area: 'hidden' });
    expect(sceneAt(scenes, 2)).toEqual({ label: 'Track T-204', area: 'visible' });
  });

  it('gives the same state when jumping directly or going backwards', () => {
    expect(sceneAt(scenes, 1)).toEqual(sceneAt(scenes.slice(0, 2), 5));
    expect(sceneAt(scenes, 3)).toEqual(sceneAt(scenes, 2));
  });
});

describe('activeFromTops', () => {
  it('picks the last step that passed the trigger line', () => {
    expect(activeFromTops([-500, 100, 600], 400)).toBe(1);
    expect(activeFromTops([500, 900], 400)).toBe(0);
    expect(activeFromTops([], 400)).toBe(-1);
  });
});
