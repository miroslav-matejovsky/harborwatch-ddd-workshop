import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import {
  activePatternCatalog,
  computeContextImpact,
  decodePatterns,
  evalCubic,
  NODE_BY_ID,
  NODE_LAYOUTS,
  PILL_H,
  pillText,
  pillWidth,
  ROUTE_BY_ID,
  ROUTED_RELATIONS,
  VIEW_H,
  VIEW_W,
  type MapPattern,
  type MapRelation,
} from './context-map';

const dataDir = join(import.meta.dirname, '../../content/ddd/data');
const relations = parse(readFileSync(join(dataDir, 'relations.yaml'), 'utf8')) as MapRelation[];
const patterns = parse(readFileSync(join(dataDir, 'patterns.yaml'), 'utf8')) as MapPattern[];

interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const overlaps = (a: Box, b: Box, pad = 0) =>
  a.x1 < b.x2 + pad && a.x2 + pad > b.x1 && a.y1 < b.y2 + pad && a.y2 + pad > b.y1;

const pointInBox = (x: number, y: number, b: Box, pad = 0) =>
  x > b.x1 - pad && x < b.x2 + pad && y > b.y1 - pad && y < b.y2 + pad;

describe('context-map layout & routing geometry', () => {
  it('covers all 11 §6 contexts and every relationship among them (no hidden +N targets)', () => {
    expect(NODE_LAYOUTS).toHaveLength(11);
    const onMap = relations.filter((r) => r.upstream in NODE_BY_ID);
    expect(ROUTED_RELATIONS).toHaveLength(onMap.length);
    for (const rel of onMap) {
      const route = ROUTE_BY_ID[rel.id];
      expect(route, `missing route for ${rel.id}`).toBeDefined();
      expect(route!.upstreamId).toBe(rel.upstream);
      expect([...route!.downstreamIds].sort()).toEqual([...rel.downstream].sort());
    }
  });

  it('keeps all nodes inside the viewBox without overlapping each other', () => {
    for (const n of NODE_LAYOUTS) {
      expect(n.x, n.id).toBeGreaterThanOrEqual(8);
      expect(n.y, n.id).toBeGreaterThanOrEqual(40);
      expect(n.x + n.w, n.id).toBeLessThanOrEqual(VIEW_W - 8);
      expect(n.y + n.h, n.id).toBeLessThanOrEqual(VIEW_H - 8);
    }
    for (let i = 0; i < NODE_LAYOUTS.length; i++) {
      for (let j = i + 1; j < NODE_LAYOUTS.length; j++) {
        const a = NODE_LAYOUTS[i]!;
        const b = NODE_LAYOUTS[j]!;
        expect(
          overlaps(
            { x1: a.x, y1: a.y, x2: a.x + a.w, y2: a.y + a.h },
            { x1: b.x, y1: b.y, x2: b.x + b.w, y2: b.y + b.h },
            12,
          ),
          `${a.id} overlaps ${b.id}`,
        ).toBe(false);
      }
    }
  });

  it('routes every trunk and branch without crossing through any non-endpoint context box', () => {
    for (const route of ROUTED_RELATIONS) {
      const allSegs = [...route.trunkSegments, ...route.branches.flatMap((b) => b.segments)];
      const allowedEndpoints = new Set([route.upstreamId, ...route.downstreamIds]);
      for (const seg of allSegs) {
        for (let step = 1; step < 50; step++) {
          const [px, py] = evalCubic(seg, step / 50);
          expect(px, `${route.id} out of X bounds`).toBeGreaterThanOrEqual(4);
          expect(px, `${route.id} out of X bounds`).toBeLessThanOrEqual(VIEW_W - 4);
          expect(py, `${route.id} out of Y bounds`).toBeGreaterThanOrEqual(4);
          expect(py, `${route.id} out of Y bounds`).toBeLessThanOrEqual(VIEW_H - 4);
          for (const node of NODE_LAYOUTS) {
            if (allowedEndpoints.has(node.id)) continue;
            const box: Box = { x1: node.x, y1: node.y, x2: node.x + node.w, y2: node.y + node.h };
            expect(
              pointInBox(px, py, box, 6),
              `${route.id} crosses node ${node.id} near (${Math.round(px)}, ${Math.round(py)})`,
            ).toBe(false);
          }
        }
      }
    }
  });

  for (const mode of ['patterns', 'flows'] as const) {
    it(`keeps all label pills clear of nodes and each other in "${mode}" mode`, () => {
      const boxes: { id: string; box: Box }[] = [];
      for (const route of ROUTED_RELATIONS) {
        const rel = relations.find((r) => r.id === route.id)!;
        const label = pillText(rel, mode);
        const w = pillWidth(label);
        const [cx, cy] = route.pill;
        const box: Box = { x1: cx - w / 2, y1: cy - PILL_H / 2, x2: cx + w / 2, y2: cy + PILL_H / 2 };

        expect(box.x1, `${route.id} pill left`).toBeGreaterThanOrEqual(4);
        expect(box.x2, `${route.id} pill right`).toBeLessThanOrEqual(VIEW_W - 4);

        for (const node of NODE_LAYOUTS) {
          const nbox: Box = { x1: node.x, y1: node.y, x2: node.x + node.w, y2: node.y + node.h };
          expect(overlaps(box, nbox, 2), `${route.id} pill ("${label}") overlaps node ${node.id}`).toBe(false);
        }
        boxes.push({ id: route.id, box });
      }

      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          expect(overlaps(boxes[i]!.box, boxes[j]!.box, 8), `pills ${boxes[i]!.id} and ${boxes[j]!.id} overlap`).toBe(
            false,
          );
        }
      }

      // Every U/D marker (radius 8) must stay clear of all pills and nodes.
      const udR = 8;
      for (const route of ROUTED_RELATIONS) {
        const markers: { label: string; pt: readonly [number, number] }[] = [
          { label: `${route.id}:U`, pt: route.uMarker },
          ...route.branches.map((b) => ({ label: `${route.id}:D(${b.downstreamId})`, pt: b.dMarker })),
        ];
        for (const m of markers) {
          const mbox: Box = { x1: m.pt[0] - udR, y1: m.pt[1] - udR, x2: m.pt[0] + udR, y2: m.pt[1] + udR };
          for (const p of boxes) {
            expect(overlaps(mbox, p.box, 0), `${m.label} overlaps pill ${p.id}`).toBe(false);
          }
          for (const node of NODE_LAYOUTS) {
            const nbox: Box = { x1: node.x, y1: node.y, x2: node.x + node.w, y2: node.y + node.h };
            expect(overlaps(mbox, nbox, 0), `${m.label} overlaps node ${node.id}`).toBe(false);
          }
        }
      }
    });
  }
});

describe('context-map abbreviations and dependency impact', () => {
  it('decodes every pattern abbreviation used in relations.yaml (including REF)', () => {
    const catalog = activePatternCatalog(relations, patterns);
    const codes = catalog.map((p) => p.code);
    expect(codes).toEqual(['CS', 'OHS', 'PL', 'ACL', 'CF', 'REF']);
    for (const rel of relations) {
      const decoded = decodePatterns(rel.patterns, patterns);
      expect(decoded).toHaveLength(rel.patterns.length);
    }
  });

  it('computes direct neighbors and transitive downstream ripple accurately', () => {
    const sensor = computeContextImpact('sensor-observation', relations);
    expect([...sensor.directUpstream]).toEqual([]);
    expect([...sensor.directDownstream]).toEqual(['vessel-tracking']);
    expect([...sensor.transitiveDownstream].sort()).toEqual([
      'incident-management',
      'navigation-safety',
      'operational-visualization',
    ]);

    const safety = computeContextImpact('navigation-safety', relations);
    expect([...safety.directUpstream].sort()).toEqual([
      'geographic-area-management',
      'identity-access',
      'vessel-registry',
      'vessel-tracking',
    ]);
    expect([...safety.directDownstream].sort()).toEqual(['incident-management', 'operational-visualization']);
    expect([...safety.transitiveDownstream]).toEqual([]);

    const devices = computeContextImpact('device-management', relations);
    expect([...devices.directDownstream].sort()).toEqual(['device-health', 'visual-surveillance']);
    expect([...devices.transitiveDownstream].sort()).toEqual(['incident-management', 'operational-visualization']);
  });
});
