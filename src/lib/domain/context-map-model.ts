/**
 * Lightweight runtime types and domain helpers for the interactive ContextMap island.
 * Kept separate from the static SVG coordinate/routing tables in `context-map.ts` so the
 * browser bundle ships zero Bezier/layout math.
 */

export type PatternCode = 'P' | 'SK' | 'CS' | 'CF' | 'ACL' | 'OHS' | 'PL' | 'SW' | 'REF';

export interface MapContext {
  id: string;
  name: string;
  family: string;
  icon: string;
  classification: 'core' | 'supporting' | 'generic' | 'open';
  section?: string | undefined;
  question: string;
  owns: string[];
  doesNotOwn: string[];
}

export interface MapRelation {
  id: string;
  upstream: string;
  downstream: string[];
  flows: string;
  patterns: PatternCode[];
  pattern: string;
  question: string;
  inSection11: boolean;
}

export interface MapPattern {
  code: string;
  name: string;
  plain: string;
  fits: string;
  forPOs: string;
}

export interface MapNodeProp {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  lines: readonly string[];
}

export interface MapRouteProp {
  id: string;
  trunkD: string | null;
  junction: readonly [number, number] | null;
  branches: readonly { downstreamId: string; d: string; dMarker: readonly [number, number] }[];
  uMarker: readonly [number, number];
  pill: readonly [number, number];
  shortFlow: string;
}

export const VIEW_W = 1400;
export const VIEW_H = 748;
export const PILL_H = 26;

export const STAGE_COLUMNS = [
  { col: 0, x: 24, label: '1 · Sources & Equipment' },
  { col: 1, x: 400, label: '2 · Derived State' },
  { col: 2, x: 776, label: '3 · Safety & Operations' },
  { col: 3, x: 1156, label: '4 · Views & Incidents' },
] as const;

export const REF_PATTERN: MapPattern = {
  code: 'REF',
  name: 'Reference by ID',
  plain: 'Stores only an identifier pointing to the owning context, never its lifecycle',
  fits: 'Linking records across contexts while keeping ownership clear',
  forPOs: 'Keeps ownership clean; check whether a snapshot is also needed for history',
};

export const UD_LEGEND = [
  { code: 'U', name: 'Upstream (supplier)', plain: 'Supplies data or events; its changes affect downstream consumers' },
  { code: 'D', name: 'Downstream (consumer)', plain: 'Depends on the upstream supplier and its contract' },
] as const;

export function pillWidth(text: string): number {
  return Math.max(44, Math.ceil(text.length * 8.4 + 22));
}

export function activePatternCatalog(
  relations: readonly MapRelation[],
  patterns: readonly MapPattern[],
): readonly MapPattern[] {
  const used = new Set<string>();
  for (const r of relations) for (const code of r.patterns) used.add(code);
  const byCode = new Map<string, MapPattern>(patterns.map((p) => [p.code, p]));
  byCode.set(REF_PATTERN.code, REF_PATTERN);
  const order = ['CS', 'OHS', 'PL', 'ACL', 'CF', 'REF', 'P', 'SK', 'SW'];
  return order.filter((code) => used.has(code) && byCode.has(code)).map((code) => byCode.get(code)!);
}

export function decodePatterns(codes: readonly string[], patterns: readonly MapPattern[]): readonly MapPattern[] {
  const byCode = new Map<string, MapPattern>(patterns.map((p) => [p.code, p]));
  byCode.set(REF_PATTERN.code, REF_PATTERN);
  return codes.map((c) => byCode.get(c)).filter((p): p is MapPattern => Boolean(p));
}

export interface ContextImpact {
  directUpstream: Set<string>;
  directDownstream: Set<string>;
  transitiveDownstream: Set<string>;
  incomingRelations: Set<string>;
  outgoingRelations: Set<string>;
  rippleRelations: Set<string>;
}

export function computeContextImpact(contextId: string, relations: readonly MapRelation[]): ContextImpact {
  const directUpstream = new Set<string>();
  const directDownstream = new Set<string>();
  const incomingRelations = new Set<string>();
  const outgoingRelations = new Set<string>();

  for (const r of relations) {
    if (r.upstream === contextId) {
      outgoingRelations.add(r.id);
      for (const d of r.downstream) directDownstream.add(d);
    }
    if (r.downstream.includes(contextId)) {
      incomingRelations.add(r.id);
      directUpstream.add(r.upstream);
    }
  }

  const visited = new Set<string>([contextId]);
  const transitiveDownstream = new Set<string>();
  const rippleRelations = new Set<string>();
  const queue: string[] = [contextId];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const r of relations) {
      if (r.upstream !== cur) continue;
      rippleRelations.add(r.id);
      for (const next of r.downstream) {
        if (visited.has(next)) continue;
        visited.add(next);
        if (!directDownstream.has(next)) transitiveDownstream.add(next);
        queue.push(next);
      }
    }
  }

  return {
    directUpstream,
    directDownstream,
    transitiveDownstream,
    incomingRelations,
    outgoingRelations,
    rippleRelations,
  };
}
