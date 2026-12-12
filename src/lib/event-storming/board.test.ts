import { describe, expect, it } from 'vitest';
import { BOARD_GRID, computeBoardScrollTarget, computeBoardZoom, parseFocusCoord } from './board';

describe('computeBoardZoom', () => {
  it('returns the readable zoom when fitAll is false', () => {
    expect(computeBoardZoom({ fitAll: false, viewportWidth: 1280, boardWidth: 2996 })).toBe(0.85);
    expect(computeBoardZoom({ fitAll: false, viewportWidth: 400, boardWidth: 2996, readableZoom: 0.7 })).toBe(0.7);
  });

  it('scales the board to fit the viewport width when fitAll is true', () => {
    expect(computeBoardZoom({ fitAll: true, viewportWidth: 1498, boardWidth: 2996 })).toBe(0.5);
  });

  it('never scales above 1 even on ultra-wide screens', () => {
    expect(computeBoardZoom({ fitAll: true, viewportWidth: 3600, boardWidth: 2996 })).toBe(1);
    expect(computeBoardZoom({ fitAll: false, viewportWidth: 1280, boardWidth: 2996, readableZoom: 1.5 })).toBe(1);
  });

  it('falls back to 1 when dimensions are non-positive', () => {
    expect(computeBoardZoom({ fitAll: true, viewportWidth: 0, boardWidth: 2996 })).toBe(1);
    expect(computeBoardZoom({ fitAll: true, viewportWidth: 1200, boardWidth: 0 })).toBe(1);
  });
});

describe('parseFocusCoord', () => {
  it('parses integers and decimals', () => {
    expect(parseFocusCoord('0')).toBe(0);
    expect(parseFocusCoord('15')).toBe(15);
    expect(parseFocusCoord('6.5')).toBe(6.5);
  });

  it('rejects missing, negative, or non-numeric values', () => {
    expect(parseFocusCoord(undefined)).toBeUndefined();
    expect(parseFocusCoord('')).toBeUndefined();
    expect(parseFocusCoord('-1')).toBeUndefined();
    expect(parseFocusCoord('abc')).toBeUndefined();
  });
});

describe('computeBoardScrollTarget', () => {
  const base = {
    zoom: 0.85,
    viewportWidth: 1200,
    viewportHeight: 400,
    scrollWidth: Math.round(2996 * 0.85),
    scrollHeight: Math.round(916 * 0.85),
  };

  it('clamps early columns to 0 so lane labels stay visible', () => {
    const pos = computeBoardScrollTarget({ ...base, focusCol: 0, focusRow: 0 });
    expect(pos).toEqual({ left: 0, top: 0 });
  });

  it('centers middle columns and rows in the viewport', () => {
    const pos = computeBoardScrollTarget({ ...base, focusCol: 7, focusRow: 4 });
    const expectedX = (BOARD_GRID.laneWidth + 7.5 * BOARD_GRID.cellWidth) * base.zoom - base.viewportWidth / 2;
    const expectedY = (BOARD_GRID.topPad + 4.5 * BOARD_GRID.cellHeight) * base.zoom - base.viewportHeight / 2;
    expect(pos.left).toBeCloseTo(expectedX, 1);
    expect(pos.top).toBeCloseTo(expectedY, 1);
  });

  it('clamps late columns and rows to the maximum scrollable offset', () => {
    const pos = computeBoardScrollTarget({ ...base, focusCol: 16, focusRow: 9 });
    expect(pos.left).toBe(base.scrollWidth - base.viewportWidth);
    expect(pos.top).toBe(base.scrollHeight - base.viewportHeight);
  });

  it('leaves axes undefined when no focus coordinate is provided', () => {
    expect(computeBoardScrollTarget({ ...base })).toEqual({ left: undefined, top: undefined });
    const colOnly = computeBoardScrollTarget({ ...base, focusCol: 10 });
    expect(colOnly.left).toBeGreaterThan(0);
    expect(colOnly.top).toBeUndefined();
  });
});
