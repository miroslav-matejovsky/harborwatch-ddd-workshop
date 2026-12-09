/**
 * Build-time graph layout and Bezier routing for the HarborWatch candidate context map (evaluation/13, §11).
 * Re-exports the lightweight runtime model from `context-map-model.ts`.
 */
import type { MapNodeProp, MapRelation, MapRouteProp } from './context-map-model';

export * from './context-map-model';

export type CubicSegment = readonly [number, number, number, number, number, number, number, number];

export interface NodeLayout extends MapNodeProp {
  col: number;
}

export interface RoutedBranch {
  downstreamId: string;
  segments: readonly CubicSegment[];
  d: string;
  dMarker: readonly [number, number];
}

export interface RoutedRelation extends MapRouteProp {
  upstreamId: string;
  downstreamIds: readonly string[];
  trunkSegments: readonly CubicSegment[];
  branches: readonly RoutedBranch[];
}

export const NODE_W = 220;
export const NODE_H = 74;

const COL_X = [24, 400, 776, 1156] as const;

/** Positions and wrapped labels for the 11 §6 contexts in the 4-stage DAG. */
export const NODE_LAYOUTS: readonly NodeLayout[] = [
  { id: 'sensor-observation', x: COL_X[0], y: 66, w: NODE_W, h: NODE_H, lines: ['Sensor', 'Observation'], col: 0 },
  {
    id: 'geographic-area-management',
    x: COL_X[0],
    y: 222,
    w: NODE_W,
    h: NODE_H,
    lines: ['Geographic Area', 'Management'],
    col: 0,
  },
  { id: 'vessel-registry', x: COL_X[0], y: 378, w: NODE_W, h: NODE_H, lines: ['Vessel', 'Registry'], col: 0 },
  { id: 'device-management', x: COL_X[0], y: 610, w: NODE_W, h: NODE_H, lines: ['Device', 'Management'], col: 0 },

  { id: 'vessel-tracking', x: COL_X[1], y: 66, w: NODE_W, h: NODE_H, lines: ['Vessel', 'Tracking'], col: 1 },
  { id: 'device-health', x: COL_X[1], y: 610, w: NODE_W, h: NODE_H, lines: ['Device', 'Health'], col: 1 },

  { id: 'navigation-safety', x: COL_X[2], y: 142, w: NODE_W, h: NODE_H, lines: ['Navigation', 'Safety'], col: 2 },
  { id: 'communications', x: COL_X[2], y: 474, w: NODE_W, h: NODE_H, lines: ['Communications'], col: 2 },
  { id: 'visual-surveillance', x: COL_X[2], y: 610, w: NODE_W, h: NODE_H, lines: ['Visual', 'Surveillance'], col: 2 },

  {
    id: 'operational-visualization',
    x: COL_X[3],
    y: 72,
    w: NODE_W,
    h: NODE_H,
    lines: ['Operational', 'Visualization'],
    col: 3,
  },
  { id: 'incident-management', x: COL_X[3], y: 378, w: NODE_W, h: NODE_H, lines: ['Incident', 'Management'], col: 3 },
];

export const NODE_BY_ID: Readonly<Record<string, NodeLayout>> = Object.fromEntries(NODE_LAYOUTS.map((n) => [n.id, n]));

/** Concise plain-business flow labels shown when the user switches pills to "What flows" mode. */
export const SHORT_FLOW_LABELS: Readonly<Record<string, string>> = {
  'sensor-to-tracking': 'Observations',
  'tracking-to-safety': 'Track state',
  'areas-to-safety': 'Area definitions',
  'safety-to-visualization': 'Warnings',
  'safety-to-incidents': 'Warning refs',
  'visual-to-incidents': 'Evidence refs',
  'comms-to-incidents': 'Session refs',
  'health-to-consumers': 'Availability',
  'devices-to-consumers': 'Inventory',
  'registry-to-consumers': 'Vessel info',
  'iam-to-all': 'Roles & access',
};

/** Evaluate a cubic Bézier curve at parameter t ∈ [0, 1]. */
export function evalCubic(seg: CubicSegment, t: number): readonly [number, number] {
  const [x0, y0, cx1, cy1, cx2, cy2, x1, y1] = seg;
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return [
    mt2 * mt * x0 + 3 * mt2 * t * cx1 + 3 * mt * t2 * cx2 + t2 * t * x1,
    mt2 * mt * y0 + 3 * mt2 * t * cy1 + 3 * mt * t2 * cy2 + t2 * t * y1,
  ];
}

/** Build an SVG path string from one or more connected cubic segments. */
export function segmentsToPath(segments: readonly CubicSegment[]): string {
  if (segments.length === 0) return '';
  const first = segments[0]!;
  const parts = [`M ${first[0]} ${first[1]}`];
  for (const [, , cx1, cy1, cx2, cy2, x1, y1] of segments) {
    parts.push(`C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x1} ${y1}`);
  }
  return parts.join(' ');
}

/** Point along a multi-segment path near its start (for U) or end (for D). */
function markerPoint(segments: readonly CubicSegment[], fromEnd: boolean, distPx: number): readonly [number, number] {
  const seg = fromEnd ? segments[segments.length - 1]! : segments[0]!;
  const steps = 40;
  let prev = evalCubic(seg, fromEnd ? 1 : 0);
  let acc = 0;
  for (let i = 1; i <= steps; i++) {
    const t = fromEnd ? 1 - i / steps : i / steps;
    const pt = evalCubic(seg, t);
    acc += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
    if (acc >= distPx) return [Math.round(pt[0]), Math.round(pt[1])];
    prev = pt;
  }
  const mid = evalCubic(seg, fromEnd ? 0.82 : 0.18);
  return [Math.round(mid[0]), Math.round(mid[1])];
}

interface RawRouteSpec {
  id: string;
  upstreamId: string;
  trunk?: readonly CubicSegment[];
  junction?: readonly [number, number];
  branches: readonly { downstreamId: string; segments: readonly CubicSegment[]; dMarker?: readonly [number, number] }[];
  uMarker?: readonly [number, number];
  pill: readonly [number, number];
}

/**
 * Hand-tuned, corridor-routed Bezier specifications for all 10 relations among the 11 §6 contexts.
 * Every curve stays strictly inside open corridors between columns/rows so no line passes through a node.
 */
const RAW_ROUTES: readonly RawRouteSpec[] = [
  {
    id: 'sensor-to-tracking',
    upstreamId: 'sensor-observation',
    branches: [
      { downstreamId: 'vessel-tracking', segments: [[244, 103, 296, 103, 348, 103, 400, 103]], dMarker: [386, 80] },
    ],
    uMarker: [258, 80],
    pill: [322, 103],
  },
  {
    id: 'tracking-to-safety',
    upstreamId: 'vessel-tracking',
    branches: [
      { downstreamId: 'navigation-safety', segments: [[620, 103, 694, 103, 702, 158, 776, 158]], dMarker: [760, 145] },
    ],
    uMarker: [634, 86],
    pill: [692, 126],
  },
  {
    id: 'areas-to-safety',
    upstreamId: 'geographic-area-management',
    branches: [
      { downstreamId: 'navigation-safety', segments: [[244, 259, 468, 259, 558, 182, 776, 182]], dMarker: [754, 182] },
    ],
    uMarker: [260, 244],
    pill: [510, 224],
  },
  {
    id: 'safety-to-visualization',
    upstreamId: 'navigation-safety',
    branches: [
      {
        downstreamId: 'operational-visualization',
        segments: [[996, 156, 1054, 156, 1060, 88, 1156, 88]],
        dMarker: [1140, 74],
      },
    ],
    uMarker: [1010, 172],
    pill: [1062, 104],
  },
  {
    id: 'safety-to-incidents',
    upstreamId: 'navigation-safety',
    branches: [
      {
        downstreamId: 'incident-management',
        segments: [[996, 198, 1074, 198, 1078, 392, 1156, 392]],
        dMarker: [1136, 378],
      },
    ],
    uMarker: [1010, 212],
    pill: [1076, 296],
  },
  {
    id: 'registry-to-consumers',
    upstreamId: 'vessel-registry',
    trunk: [[244, 415, 340, 415, 430, 415, 510, 415]],
    junction: [510, 415],
    branches: [
      { downstreamId: 'navigation-safety', segments: [[510, 415, 622, 415, 650, 206, 776, 206]], dMarker: [754, 214] },
      {
        downstreamId: 'operational-visualization',
        segments: [
          [510, 415, 650, 382, 760, 266, 956, 266],
          [956, 266, 1032, 266, 1038, 120, 1156, 120],
        ],
        dMarker: [1140, 118],
      },
      {
        downstreamId: 'incident-management',
        segments: [[510, 415, 730, 415, 930, 415, 1156, 415]],
        dMarker: [1136, 415],
      },
      { downstreamId: 'communications', segments: [[510, 415, 634, 415, 652, 511, 776, 511]], dMarker: [754, 511] },
    ],
    uMarker: [260, 398],
    pill: [396, 415],
  },
  {
    id: 'devices-to-consumers',
    upstreamId: 'device-management',
    trunk: [[244, 647, 294, 647, 332, 647, 356, 647]],
    junction: [356, 647],
    branches: [
      { downstreamId: 'device-health', segments: [[356, 647, 370, 647, 384, 647, 400, 647]], dMarker: [384, 624] },
      {
        downstreamId: 'visual-surveillance',
        segments: [
          [356, 647, 362, 722, 430, 722, 620, 722],
          [620, 722, 796, 722, 886, 722, 886, 684],
        ],
        dMarker: [868, 704],
      },
    ],
    uMarker: [258, 624],
    pill: [308, 647],
  },
  {
    id: 'health-to-consumers',
    upstreamId: 'device-health',
    trunk: [[568, 610, 568, 580, 620, 580, 712, 580]],
    junction: [712, 580],
    branches: [
      {
        downstreamId: 'visual-surveillance',
        segments: [[712, 580, 742, 580, 742, 646, 776, 646]],
        dMarker: [756, 646],
      },
      {
        downstreamId: 'operational-visualization',
        segments: [
          [712, 580, 824, 580, 956, 580, 1054, 580],
          [1054, 580, 1106, 580, 1086, 138, 1156, 138],
        ],
        dMarker: [1136, 144],
      },
    ],
    uMarker: [552, 594],
    pill: [634, 580],
  },
  {
    id: 'comms-to-incidents',
    upstreamId: 'communications',
    branches: [
      {
        downstreamId: 'incident-management',
        segments: [[996, 511, 1076, 511, 1084, 438, 1156, 438]],
        dMarker: [1138, 452],
      },
    ],
    uMarker: [1010, 524],
    pill: [1076, 488],
  },
  {
    id: 'visual-to-incidents',
    upstreamId: 'visual-surveillance',
    branches: [
      {
        downstreamId: 'incident-management',
        segments: [[996, 647, 1168, 647, 1266, 594, 1266, 452]],
        dMarker: [1284, 474],
      },
    ],
    uMarker: [1014, 662],
    pill: [1188, 608],
  },
];

export const ROUTED_RELATIONS: readonly RoutedRelation[] = RAW_ROUTES.map((r) => {
  const firstSegments = r.trunk && r.trunk.length > 0 ? r.trunk : r.branches[0]!.segments;
  const branches: RoutedBranch[] = r.branches.map((b) => ({
    downstreamId: b.downstreamId,
    segments: b.segments,
    d: segmentsToPath(b.segments),
    dMarker: b.dMarker ?? markerPoint(b.segments, true, 24),
  }));
  return {
    id: r.id,
    upstreamId: r.upstreamId,
    downstreamIds: r.branches.map((b) => b.downstreamId),
    trunkSegments: r.trunk ?? [],
    trunkD: r.trunk ? segmentsToPath(r.trunk) : null,
    junction: r.junction ?? null,
    branches,
    uMarker: r.uMarker ?? markerPoint(firstSegments, false, 16),
    pill: r.pill,
    shortFlow: SHORT_FLOW_LABELS[r.id] ?? '',
  };
});

export const ROUTE_BY_ID: Readonly<Record<string, RoutedRelation>> = Object.fromEntries(
  ROUTED_RELATIONS.map((r) => [r.id, r]),
);

/** Format a relationship's pill label in either DDD pattern-code mode or plain-business flow mode. */
export function pillText(rel: MapRelation, mode: 'patterns' | 'flows'): string {
  if (mode === 'flows') return SHORT_FLOW_LABELS[rel.id] ?? rel.flows;
  if (rel.patterns.length === 1 && rel.patterns[0] === 'REF') return 'Ref by ID';
  return rel.patterns.join(' · ');
}

/** Serializable node props for the Svelte island (strips build-only metadata). */
export function serializeMapNodes(): MapNodeProp[] {
  return NODE_LAYOUTS.map(({ id, x, y, w, h, lines }) => ({ id, x, y, w, h, lines }));
}

/** Serializable route props for the Svelte island (precomputed SVG paths, zero Bezier math in browser). */
export function serializeMapRoutes(): MapRouteProp[] {
  return ROUTED_RELATIONS.map(({ id, trunkD, junction, branches, uMarker, pill, shortFlow }) => ({
    id,
    trunkD,
    junction,
    branches: branches.map(({ downstreamId, d, dMarker }) => ({ downstreamId, d, dMarker })),
    uMarker,
    pill,
    shortFlow,
  }));
}
