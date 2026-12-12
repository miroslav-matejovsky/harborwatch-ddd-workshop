<script lang="ts">
  /**
   * Interactive HarborWatch candidate context map (evaluation/13, inventory #9).
   *
   * Renders the 11 §6 contexts in a 4-stage left-to-right flow with corridor-routed curves,
   * branching trunks for multi-consumer services, hover/focus tooltips that decode every abbreviation
   * into plain language, an interactive pattern legend, a "What flows" vs "Pattern codes" switch,
   * and a click inspector with downstream change-ripple highlighting.
   */
  import {
    activePatternCatalog,
    computeContextImpact,
    decodePatterns,
    PILL_H,
    pillWidth,
    STAGE_COLUMNS,
    UD_LEGEND,
    VIEW_H,
    VIEW_W,
    type MapContext,
    type MapNodeProp,
    type MapPattern,
    type MapRelation,
    type MapRouteProp,
  } from '@/lib/domain/context-map-model';
  import Icon from './shared/Icon.svelte';
  import { iconInnerSvg } from './shared/icons';

  interface Props {
    contexts: MapContext[];
    relations: MapRelation[];
    patterns: MapPattern[];
    nodes: MapNodeProp[];
    routes: MapRouteProp[];
    /** Compact mode for deck slides: hides toolbar/inspector so the 1600×900 stage never grows vertically. */
    compact?: boolean;
    /** Base URL for linking to context cards on /contexts#<id> (empty string omits external links). */
    contextsBaseUrl?: string;
  }

  let { contexts, relations, patterns, nodes, routes, compact = false, contextsBaseUrl = '' }: Props = $props();

  const uid = $props.id();

  type Selection =
    { kind: 'context'; id: string } | { kind: 'relation'; id: string } | { kind: 'pattern'; code: string } | null;

  type HoverTarget = { kind: 'context'; id: string } | { kind: 'relation'; id: string } | null;

  let labelMode = $state<'patterns' | 'flows'>('patterns');
  let onlySection11 = $state(false);
  let showRipple = $state(false);
  let selection = $state<Selection>(null);
  let hovered = $state<HoverTarget>(null);

  const contextMap = $derived(new Map(contexts.map((c) => [c.id, c])));
  const relationMap = $derived(new Map(relations.map((r) => [r.id, r])));
  const nodeMap = $derived(new Map(nodes.map((n) => [n.id, n])));
  const routeMap = $derived(new Map(routes.map((r) => [r.id, r])));
  const genericContexts = $derived(contexts.filter((c) => c.classification === 'generic'));

  const visibleRelations = $derived(relations.filter((r) => !onlySection11 || r.inSection11));
  const visibleRoutePairs = $derived(
    routes
      .map((route) => {
        const rel = relationMap.get(route.id);
        if (!rel || (onlySection11 && !rel.inSection11)) return null;
        return { route, rel };
      })
      .filter((pair): pair is { route: MapRouteProp; rel: MapRelation } => pair !== null),
  );

  function routePillText(route: MapRouteProp, rel: MapRelation): string {
    if (labelMode === 'flows') return route.shortFlow || rel.flows;
    if (rel.patterns.length === 1 && rel.patterns[0] === 'REF') return 'Ref by ID';
    return rel.patterns.join(' · ');
  }

  const patternCatalog = $derived(activePatternCatalog(visibleRelations, patterns));

  /** Active focus for visual dimming/highlighting: hover previews when nothing is pinned, or selected when pinned. */
  const activeFocus = $derived<Selection>(selection ?? hovered);

  const selectedContext = $derived(selection?.kind === 'context' ? (contextMap.get(selection.id) ?? null) : null);
  const selectedRelation = $derived(selection?.kind === 'relation' ? (relationMap.get(selection.id) ?? null) : null);
  const selectedPattern = $derived.by(() => {
    const s = selection;
    if (s?.kind !== 'pattern') return null;
    return patternCatalog.find((p) => p.code === s.code) ?? null;
  });

  const focusContextImpact = $derived(
    activeFocus?.kind === 'context' ? computeContextImpact(activeFocus.id, visibleRelations) : null,
  );
  const selectedContextImpact = $derived(
    selectedContext ? computeContextImpact(selectedContext.id, visibleRelations) : null,
  );

  function isRelationHighlighted(rel: MapRelation): boolean {
    if (!activeFocus) return true;
    if (activeFocus.kind === 'relation') return rel.id === activeFocus.id;
    if (activeFocus.kind === 'pattern')
      return rel.patterns.includes(activeFocus.code as MapRelation['patterns'][number]);
    if (activeFocus.kind === 'context' && focusContextImpact) {
      if (showRipple && selection?.kind === 'context') {
        return focusContextImpact.rippleRelations.has(rel.id) || focusContextImpact.incomingRelations.has(rel.id);
      }
      return focusContextImpact.incomingRelations.has(rel.id) || focusContextImpact.outgoingRelations.has(rel.id);
    }
    return false;
  }

  function isRelationEmphasized(rel: MapRelation): boolean {
    if (!activeFocus) return false;
    return isRelationHighlighted(rel);
  }

  type NodeRole = 'selected' | 'upstream' | 'downstream' | 'ripple' | 'related' | 'dim' | 'normal';

  function nodeRole(id: string): NodeRole {
    if (!activeFocus) return 'normal';
    if (activeFocus.kind === 'context' && focusContextImpact) {
      if (id === activeFocus.id) return 'selected';
      if (focusContextImpact.directUpstream.has(id)) return 'upstream';
      if (focusContextImpact.directDownstream.has(id)) return 'downstream';
      if (showRipple && selection?.kind === 'context' && focusContextImpact.transitiveDownstream.has(id)) {
        return 'ripple';
      }
      return 'dim';
    }
    if (activeFocus.kind === 'relation') {
      const rel = relationMap.get(activeFocus.id);
      if (!rel) return 'normal';
      if (rel.upstream === id) return 'upstream';
      if (rel.downstream.includes(id)) return 'downstream';
      return 'dim';
    }
    if (activeFocus.kind === 'pattern') {
      const match = visibleRelations.some(
        (r) =>
          r.patterns.includes(activeFocus.code as MapRelation['patterns'][number]) &&
          (r.upstream === id || r.downstream.includes(id)),
      );
      return match ? 'related' : 'dim';
    }
    return 'normal';
  }

  function toggleContext(id: string) {
    if (selection?.kind === 'context' && selection.id === id) {
      selection = null;
      showRipple = false;
    } else {
      selection = { kind: 'context', id };
      showRipple = false;
    }
  }

  function toggleRelation(id: string) {
    if (selection?.kind === 'relation' && selection.id === id) {
      selection = null;
    } else {
      selection = { kind: 'relation', id };
      showRipple = false;
    }
  }

  function togglePattern(code: string) {
    if (selection?.kind === 'pattern' && selection.code === code) {
      selection = null;
    } else {
      selection = { kind: 'pattern', code };
      showRipple = false;
    }
  }

  function clearSelection() {
    selection = null;
    hovered = null;
    showRipple = false;
  }

  function onItemKey(e: KeyboardEvent, action: () => void) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      action();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      clearSelection();
    }
  }

  function onRootKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && (selection || hovered)) {
      e.preventDefault();
      clearSelection();
    }
  }

  function nameOf(id: string): string {
    return contextMap.get(id)?.name ?? id;
  }

  function familyOf(id: string): string {
    return contextMap.get(id)?.family ?? 'generic';
  }

  function relationAriaLabel(rel: MapRelation, pillText: string): string {
    const up = nameOf(rel.upstream);
    const down = rel.downstream.map(nameOf).join(', ');
    const decoded = decodePatterns(rel.patterns, patterns)
      .map((p) => p.name)
      .join(', ');
    return `${up} supplies ${down} with ${rel.flows}. ${pillText}: ${decoded}. Press Enter for details.`;
  }

  function contextAriaLabel(c: MapContext): string {
    const impact = computeContextImpact(c.id, visibleRelations);
    return `${c.name} (${c.classification} context). ${impact.directUpstream.size} upstream, ${impact.directDownstream.size} downstream. Press Enter to inspect.`;
  }

  /** Floating tooltip data: shown on hover/focus (or in compact mode when selected). */
  const tooltipTarget = $derived.by(() => {
    const t = hovered ?? (compact && selection && selection.kind !== 'pattern' ? selection : null);
    if (!t) return null;
    // In full mode, don't duplicate the pinned inspector card with a hover tooltip for the exact same item.
    if (!compact && selection && selection.kind === t.kind && 'id' in selection && selection.id === t.id) {
      return null;
    }
    if (t.kind === 'relation') {
      const rel = relationMap.get(t.id);
      const route = routeMap.get(t.id);
      if (!rel || !route) return null;
      return {
        kind: 'relation' as const,
        x: route.pill[0],
        y: route.pill[1],
        rel,
        decoded: decodePatterns(rel.patterns, patterns),
      };
    }
    const ctx = contextMap.get(t.id);
    const layout = nodeMap.get(t.id);
    if (!ctx || !layout) return null;
    const impact = computeContextImpact(ctx.id, visibleRelations);
    return {
      kind: 'context' as const,
      x: layout.x + layout.w / 2,
      y: layout.y + layout.h / 2,
      ctx,
      upstreamCount: impact.directUpstream.size,
      downstreamCount: impact.directDownstream.size,
    };
  });

  function tooltipStyle(x: number, y: number): string {
    const leftPct = (x / VIEW_W) * 100;
    const topPct = (y / VIEW_H) * 100;
    const horiz =
      leftPct > 64
        ? `right: ${(100 - leftPct).toFixed(1)}%; left: auto; transform: translateX(0);`
        : leftPct < 24
          ? `left: ${leftPct.toFixed(1)}%; transform: translateX(0);`
          : `left: ${leftPct.toFixed(1)}%; transform: translateX(-50%);`;
    const vert =
      topPct < 42
        ? `top: calc(${topPct.toFixed(1)}% + 22px); bottom: auto;`
        : `bottom: calc(${(100 - topPct).toFixed(1)}% + 22px); top: auto;`;
    return `${horiz} ${vert}`;
  }

  const orderedRoutePairs = $derived([
    ...visibleRoutePairs.filter(({ rel }) => !isRelationHighlighted(rel)),
    ...visibleRoutePairs.filter(({ rel }) => isRelationHighlighted(rel)),
  ]);

  const setHover = (target: HoverTarget) => {
    hovered = target;
  };
  const leaveHover = (kind: 'context' | 'relation', id: string) => {
    if (hovered?.kind === kind && hovered.id === id) hovered = null;
  };

  const relationsUsingSelectedPattern = $derived(
    selectedPattern
      ? visibleRelations.filter((r) => r.patterns.includes(selectedPattern.code as MapRelation['patterns'][number]))
      : [],
  );

  const svgDescription = $derived(
    visibleRelations
      .map(
        (r) =>
          `${nameOf(r.upstream)} supplies ${r.downstream.map(nameOf).join(', ')} with ${r.flows} (${decodePatterns(
            r.patterns,
            patterns,
          )
            .map((p) => p.name)
            .join(', ')})`,
      )
      .join('. '),
  );
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class:compact
  class="cmap-root"
  data-own-keys
  onkeydown={onRootKey}
  onclick={(e) => {
    if (e.target instanceof SVGSVGElement) clearSelection();
  }}
>
  {#if !compact}
    <div class="toolbar" role="toolbar" aria-label="Context map view controls">
      <div class="seg" role="group" aria-label="Arrow labels">
        <button
          type="button"
          class="seg-btn"
          aria-pressed={labelMode === 'patterns'}
          onclick={() => (labelMode = 'patterns')}
        >
          Pattern codes
        </button>
        <button
          type="button"
          class="seg-btn"
          aria-pressed={labelMode === 'flows'}
          onclick={() => (labelMode = 'flows')}
        >
          What flows
        </button>
      </div>

      <label class="toggle-chip">
        <input
          type="checkbox"
          checked={onlySection11}
          onchange={(e) => {
            onlySection11 = e.currentTarget.checked;
            if (onlySection11 && selection?.kind === 'relation' && !relationMap.get(selection.id)?.inSection11) {
              selection = null;
            }
          }}
        />
        <span>§11 only (hide 2 added)</span>
      </label>

      {#if selection}
        <button type="button" class="reset-btn" onclick={clearSelection}>
          <Icon name="reset" size="1em" /> Reset focus
        </button>
      {/if}
    </div>
  {/if}

  <div class="canvas-scroll">
    <div class="canvas-wrap">
      <svg viewBox="0 0 {VIEW_W} {VIEW_H}" aria-labelledby="{uid}-title" aria-describedby="{uid}-desc">
        <title id="{uid}-title">HarborWatch candidate context map</title>
        <desc id="{uid}-desc">{svgDescription}</desc>

        <defs>
          <marker
            id="{uid}-arrow"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto"
          >
            <path d="M0 1 L9 5 L0 9 z" fill="currentColor" />
          </marker>
          <marker
            id="{uid}-arrow-hi"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M0 1 L9 5 L0 9 z" fill="var(--color-accent)" />
          </marker>
        </defs>

        <!-- Stage column headers -->
        <g class="stages" aria-hidden="true">
          {#each STAGE_COLUMNS as stage (stage.col)}
            <rect x={stage.x} y="10" width="220" height="28" rx="8" class="stage-bg" />
            <text x={stage.x + 110} y="29" text-anchor="middle" class="stage-label">{stage.label}</text>
          {/each}
          <text x="322" y="29" text-anchor="middle" class="stage-arrow">→</text>
          <text x="698" y="29" text-anchor="middle" class="stage-arrow">→</text>
          <text x="1076" y="29" text-anchor="middle" class="stage-arrow">→</text>
        </g>

        <!-- Relationship edges (highlighted edges sorted last so they paint cleanly on top) -->
        <g class="edges">
          {#each orderedRoutePairs as { route, rel } (rel.id)}
            {@const highlighted = isRelationHighlighted(rel)}
            {@const emphasized = isRelationEmphasized(rel)}
            {@const label = routePillText(route, rel)}
            {@const pw = pillWidth(label)}
            {@const isSelected = selection?.kind === 'relation' && selection.id === rel.id}
            {@const markerRef = emphasized ? `url(#${uid}-arrow-hi)` : `url(#${uid}-arrow)`}
            <g
              class="edge"
              class:is-added={!rel.inSection11}
              class:is-dim={!highlighted}
              class:is-hi={emphasized}
              class:is-selected={isSelected}
              role="button"
              tabindex="0"
              aria-label={relationAriaLabel(rel, label)}
              aria-pressed={isSelected}
              onmouseenter={() => setHover({ kind: 'relation', id: rel.id })}
              onmouseleave={() => leaveHover('relation', rel.id)}
              onfocus={() => setHover({ kind: 'relation', id: rel.id })}
              onblur={() => leaveHover('relation', rel.id)}
              onclick={(e) => {
                e.stopPropagation();
                toggleRelation(rel.id);
              }}
              onkeydown={(e) => onItemKey(e, () => toggleRelation(rel.id))}
            >
              {#if route.trunkD}
                <path d={route.trunkD} class="edge-hit" />
                <path d={route.trunkD} class="edge-line" />
              {/if}
              {#each route.branches as branch (branch.downstreamId)}
                <path d={branch.d} class="edge-hit" />
                <path d={branch.d} class="edge-line" marker-end={markerRef} />
              {/each}
              {#if route.junction}
                <circle cx={route.junction[0]} cy={route.junction[1]} r="4.5" class="junction-dot" />
              {/if}

              <!-- Label pill -->
              <g class="pill" transform="translate({route.pill[0]} {route.pill[1]})">
                <rect x={-pw / 2} y={-PILL_H / 2} width={pw} height={PILL_H} rx={PILL_H / 2} />
                <text text-anchor="middle" y="4.5" class="pill-text" class:is-mono={labelMode === 'patterns'}>
                  {label}
                </text>
              </g>
            </g>

            <!-- U / D micro-badges sit outside the button so visible button text matches the pill label -->
            <g class="ud-badges" class:is-dim={!highlighted} class:is-hi={emphasized} aria-hidden="true">
              <g class="ud-badge">
                <circle cx={route.uMarker[0]} cy={route.uMarker[1]} r="8" />
                <text x={route.uMarker[0]} y={route.uMarker[1] + 3.5} text-anchor="middle">U</text>
              </g>
              {#each route.branches as branch (branch.downstreamId)}
                <g class="ud-badge">
                  <circle cx={branch.dMarker[0]} cy={branch.dMarker[1]} r="8" />
                  <text x={branch.dMarker[0]} y={branch.dMarker[1] + 3.5} text-anchor="middle">D</text>
                </g>
              {/each}
            </g>
          {/each}
        </g>

        <!-- Context nodes -->
        <g class="nodes">
          {#each nodes as n (n.id)}
            {@const c = contextMap.get(n.id)}
            {#if c}
              {@const role = nodeRole(n.id)}
              {@const isSelected = selection?.kind === 'context' && selection.id === n.id}
              <g
                class="node cls-{c.classification} role-{role}"
                data-family={c.family}
                role="button"
                tabindex="0"
                aria-label={contextAriaLabel(c)}
                aria-pressed={isSelected}
                onmouseenter={() => setHover({ kind: 'context', id: n.id })}
                onmouseleave={() => leaveHover('context', n.id)}
                onfocus={() => setHover({ kind: 'context', id: n.id })}
                onblur={() => leaveHover('context', n.id)}
                onclick={(e) => {
                  e.stopPropagation();
                  toggleContext(n.id);
                }}
                onkeydown={(e) => onItemKey(e, () => toggleContext(n.id))}
              >
                <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="14" class="node-box" />
                <svg
                  x={n.x + 14}
                  y={n.y + (n.h - 24) / 2}
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="node-icon"
                  aria-hidden="true"
                >
                  <!-- eslint-disable-next-line svelte/no-at-html-tags -- trusted local SVG icon shapes -->
                  {@html iconInnerSvg(c.icon)}
                </svg>

                {#if n.lines.length === 1}
                  <text x={n.x + 48} y={n.y + n.h / 2 + 6} class="node-name">{n.lines[0]}</text>
                {:else}
                  <text x={n.x + 48} y={n.y + 32} class="node-name">
                    <tspan x={n.x + 48} y={n.y + 32}>{n.lines[0]}</tspan>
                    <tspan x={n.x + 48} y={n.y + 53}>{n.lines[1]}</tspan>
                  </text>
                {/if}
              </g>

              {#if c.classification === 'core' || role === 'upstream' || role === 'downstream' || role === 'ripple'}
                <g class="node-tags role-{role}" data-family={c.family} aria-hidden="true">
                  {#if c.classification === 'core'}
                    <g class="core-tag" transform="translate({n.x + n.w - 52} {n.y - 10})">
                      <rect width="46" height="19" rx="9.5" />
                      <text x="23" y="13" text-anchor="middle">CORE</text>
                    </g>
                  {/if}

                  {#if role === 'upstream' || role === 'downstream' || role === 'ripple'}
                    <g class="role-tag is-{role}" transform="translate({n.x + 10} {n.y - 11})">
                      <rect width={role === 'ripple' ? 76 : 72} height="19" rx="9.5" />
                      <text x={role === 'ripple' ? 38 : 36} y="13" text-anchor="middle">
                        {role === 'upstream' ? 'Upstream' : role === 'downstream' ? 'Downstream' : '2nd-hop'}
                      </text>
                    </g>
                  {/if}
                </g>
              {/if}
            {/if}
          {/each}
        </g>
      </svg>

      {#if tooltipTarget}
        <div class="tooltip" role="tooltip" style={tooltipStyle(tooltipTarget.x, tooltipTarget.y)}>
          {#if tooltipTarget.kind === 'relation'}
            <p class="tt-title">
              <strong>{nameOf(tooltipTarget.rel.upstream)}</strong>
              <span aria-hidden="true">→</span>
              <strong>{tooltipTarget.rel.downstream.map(nameOf).join(', ')}</strong>
            </p>
            <p class="tt-flow"><span>Flows:</span> {tooltipTarget.rel.flows}</p>
            <ul class="tt-patterns">
              {#each tooltipTarget.decoded as p (p.code)}
                <li>
                  <span class="code-chip">{p.code}</span>
                  <span><strong>{p.name}:</strong> {p.plain}</span>
                </li>
              {/each}
            </ul>
            {#if !compact}
              <p class="tt-hint">Click arrow to pin details &amp; PO question</p>
            {/if}
          {:else}
            <p class="tt-title">
              <strong>{tooltipTarget.ctx.name}</strong>
              <span class="tt-cls">{tooltipTarget.ctx.classification}</span>
            </p>
            <p class="tt-flow">{tooltipTarget.ctx.question}</p>
            <p class="tt-counts">
              {tooltipTarget.upstreamCount} upstream · {tooltipTarget.downstreamCount} downstream
            </p>
            {#if !compact}
              <p class="tt-hint">Click context to inspect &amp; trace ripple impact</p>
            {/if}
          {/if}
        </div>
      {/if}
    </div>
  </div>

  {#if compact}
    <!-- Compact single-line abbreviation key for deck slides so codes never go unexplained -->
    <p class="compact-key">
      {#each patternCatalog as p, i (p.code)}
        {#if i > 0}<span class="sep" aria-hidden="true">·</span>{/if}
        <span><code>{p.code}</code> {p.name}</span>
      {/each}
    </p>
  {:else}
    <!-- Generic cross-cutting contexts strip -->
    <div class="generic-bar" aria-label="Generic cross-cutting contexts">
      <span class="bar-label">Cross-cutting (generic):</span>
      {#each genericContexts as g (g.id)}
        {@const isSelected = selection?.kind === 'context' && selection.id === g.id}
        <button
          type="button"
          class="generic-chip"
          data-family="generic"
          aria-pressed={isSelected}
          onclick={() => toggleContext(g.id)}
        >
          <Icon name={g.icon} size="1.05em" />
          <span>{g.name}</span>
          {#if g.id === 'identity-access'}
            <span class="mini-code">CF · ACL</span>
          {:else}
            <span class="mini-note">all contexts</span>
          {/if}
        </button>
      {/each}
    </div>

    <!-- Interactive abbreviation & pattern key -->
    <div class="legend-bar" aria-label="Abbreviation key (click a pattern to highlight matching arrows)">
      <div class="ud-key">
        {#each UD_LEGEND as u (u.code)}
          <span class="ud-item" title={u.plain}>
            <span class="ud-dot">{u.code}</span>
            {u.name}
          </span>
        {/each}
        <span class="line-key"><span class="swatch-solid" aria-hidden="true"></span> §11 hypothesis</span>
        <span class="line-key"><span class="swatch-dashed" aria-hidden="true"></span> Added from §6</span>
      </div>
      <div class="pattern-chips" role="group" aria-label="Filter map by relationship pattern">
        {#each patternCatalog as p (p.code)}
          {@const active = selection?.kind === 'pattern' && selection.code === p.code}
          <button
            type="button"
            class="pat-btn"
            aria-pressed={active}
            title="{p.name}: {p.plain}"
            onclick={() => togglePattern(p.code)}
          >
            <span class="code-chip">{p.code}</span>
            <span>{p.name}</span>
          </button>
        {/each}
      </div>
    </div>

    <!-- Inspector panel -->
    <div class="inspector" aria-live="polite">
      {#if selectedRelation}
        {@const decoded = decodePatterns(selectedRelation.patterns, patterns)}
        <div class="inspector-card">
          <div class="insp-head">
            <div class="insp-title-row">
              <button
                type="button"
                class="ctx-pill"
                data-family={familyOf(selectedRelation.upstream)}
                onclick={() => toggleContext(selectedRelation.upstream)}
              >
                {nameOf(selectedRelation.upstream)}
              </button>
              <span class="arrow-sep" aria-hidden="true">→</span>
              {#each selectedRelation.downstream as did (did)}
                <button type="button" class="ctx-pill" data-family={familyOf(did)} onclick={() => toggleContext(did)}>
                  {nameOf(did)}
                </button>
              {/each}
              <span class="status-tag">{selectedRelation.inSection11 ? '§11 hypothesis' : 'Added from §6'}</span>
            </div>
            <button type="button" class="close-btn" aria-label="Close details" onclick={clearSelection}>×</button>
          </div>

          <div class="insp-grid">
            <div>
              <p class="field"><strong>What flows:</strong> {selectedRelation.flows}</p>
              <p class="field"><strong>Candidate pattern:</strong> {selectedRelation.pattern}</p>
              <p class="po-question">
                <Icon name="question" size="1.05em" />
                <span><strong>Question for POs:</strong> {selectedRelation.question}</span>
              </p>
            </div>
            <div class="decoded-box">
              <p class="decoded-heading">Abbreviations on this arrow</p>
              <ul class="decoded-list">
                {#each decoded as p (p.code)}
                  <li>
                    <span class="code-chip">{p.code}</span>
                    <div>
                      <strong>{p.name}</strong> — {p.plain}.
                      <span class="for-pos">For POs: {p.forPOs}.</span>
                    </div>
                  </li>
                {/each}
              </ul>
            </div>
          </div>
        </div>
      {:else if selectedContext && selectedContextImpact}
        <div class="inspector-card" data-family={selectedContext.family}>
          <div class="insp-head">
            <div class="insp-title-row">
              <span class="ctx-pill is-static" data-family={selectedContext.family}>
                <Icon name={selectedContext.icon} size="1.05em" />
                {selectedContext.name}
              </span>
              <span class="status-tag">
                {selectedContext.classification}{selectedContext.section ? ` · §${selectedContext.section}` : ''}
              </span>
              {#if selectedContextImpact.directDownstream.size > 0}
                <button
                  type="button"
                  class="ripple-btn"
                  aria-pressed={showRipple}
                  onclick={() => (showRipple = !showRipple)}
                >
                  {showRipple ? 'Showing full change ripple' : 'What if this changes? (ripple)'}
                </button>
              {/if}
              {#if contextsBaseUrl}
                <a class="card-link" href="{contextsBaseUrl}#{selectedContext.id}">Open full card</a>
              {/if}
            </div>
            <button type="button" class="close-btn" aria-label="Close details" onclick={clearSelection}>×</button>
          </div>

          <p class="field"><em>{selectedContext.question}</em></p>

          <div class="insp-grid">
            <div>
              <p class="field"><strong>Owns:</strong> {selectedContext.owns.join('; ')}.</p>
              <p class="field"><strong>Does not own:</strong> {selectedContext.doesNotOwn.join('; ')}.</p>
            </div>
            <div class="deps-box">
              <p class="field">
                <strong>Upstream suppliers ({selectedContextImpact.directUpstream.size}):</strong>
                {#if selectedContextImpact.directUpstream.size === 0}
                  <span class="muted">None on this map (source context)</span>
                {:else}
                  <span class="chip-row">
                    {#each [...selectedContextImpact.directUpstream] as uid2 (uid2)}
                      <button
                        type="button"
                        class="ctx-pill is-sm"
                        data-family={familyOf(uid2)}
                        onclick={() => toggleContext(uid2)}
                      >
                        {nameOf(uid2)}
                      </button>
                    {/each}
                  </span>
                {/if}
              </p>
              <p class="field">
                <strong>Downstream consumers ({selectedContextImpact.directDownstream.size}):</strong>
                {#if selectedContextImpact.directDownstream.size === 0}
                  <span class="muted">None on this map (end consumer)</span>
                {:else}
                  <span class="chip-row">
                    {#each [...selectedContextImpact.directDownstream] as did2 (did2)}
                      <button
                        type="button"
                        class="ctx-pill is-sm"
                        data-family={familyOf(did2)}
                        onclick={() => toggleContext(did2)}
                      >
                        {nameOf(did2)}
                      </button>
                    {/each}
                  </span>
                {/if}
              </p>
              {#if showRipple && selectedContextImpact.transitiveDownstream.size > 0}
                <p class="field">
                  <strong>2nd-hop ripple impact ({selectedContextImpact.transitiveDownstream.size}):</strong>
                  <span class="chip-row">
                    {#each [...selectedContextImpact.transitiveDownstream] as rid (rid)}
                      <button
                        type="button"
                        class="ctx-pill is-sm"
                        data-family={familyOf(rid)}
                        onclick={() => toggleContext(rid)}
                      >
                        {nameOf(rid)}
                      </button>
                    {/each}
                  </span>
                </p>
              {/if}
            </div>
          </div>
        </div>
      {:else if selectedPattern}
        <div class="inspector-card">
          <div class="insp-head">
            <div class="insp-title-row">
              <span class="code-chip is-lg">{selectedPattern.code}</span>
              <strong>{selectedPattern.name}</strong>
              <span class="status-tag">
                {relationsUsingSelectedPattern.length}
                {relationsUsingSelectedPattern.length === 1 ? 'relationship' : 'relationships'}
              </span>
            </div>
            <button type="button" class="close-btn" aria-label="Close details" onclick={clearSelection}>×</button>
          </div>
          <div class="insp-grid">
            <div>
              <p class="field"><strong>In plain words:</strong> {selectedPattern.plain}.</p>
              <p class="field"><strong>Fits when:</strong> {selectedPattern.fits}.</p>
              <p class="field"><strong>For POs:</strong> {selectedPattern.forPOs}.</p>
            </div>
            <div class="decoded-box">
              <p class="decoded-heading">Where it appears on this map</p>
              <ul class="rel-links">
                {#each relationsUsingSelectedPattern as r (r.id)}
                  <li>
                    <button type="button" class="rel-jump" onclick={() => toggleRelation(r.id)}>
                      {nameOf(r.upstream)} → {r.downstream.map(nameOf).join(', ')}
                      <span class="muted">({r.flows})</span>
                    </button>
                  </li>
                {/each}
              </ul>
            </div>
          </div>
        </div>
      {:else}
        <p class="inspector-idle">
          Hover any arrow or context to decode abbreviations in place. Click any arrow, context, or pattern code above
          to pin details and trace upstream/downstream dependencies.
        </p>
      {/if}
    </div>
  {/if}
</div>

<style>
  .cmap-root {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    color: var(--color-ink);
  }
  .cmap-root.compact {
    gap: 0.35rem;
  }

  /* Toolbar */
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.55rem 0.9rem;
    font-size: 0.9rem;
  }
  .seg {
    display: inline-flex;
    border: var(--border-w) solid var(--color-line-strong);
    border-radius: 999px;
    background: var(--color-sunken);
    padding: 2px;
  }
  .seg-btn {
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--color-ink);
    font: inherit;
    font-weight: 700;
    padding: 0.25rem 0.85rem;
    cursor: pointer;
  }
  .seg-btn[aria-pressed='true'] {
    background: var(--color-ink);
    color: var(--color-paper);
  }
  .toggle-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-weight: 650;
    color: var(--color-ink);
    cursor: pointer;
  }
  .toggle-chip input {
    accent-color: var(--color-accent);
    width: 1rem;
    height: 1rem;
  }
  .reset-btn {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    border: var(--border-w) solid var(--color-line-strong);
    border-radius: 999px;
    background: var(--color-surface);
    color: var(--color-ink);
    font: inherit;
    font-weight: 700;
    padding: 0.25rem 0.8rem;
    cursor: pointer;
  }
  .reset-btn:hover {
    border-color: var(--color-ink);
  }

  /* SVG stage */
  .canvas-scroll {
    overflow-x: auto;
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    background: var(--color-paper);
    padding: 0.4rem;
  }
  .compact .canvas-scroll {
    border: 0;
    background: transparent;
    padding: 0;
    overflow: visible;
  }
  .canvas-wrap {
    position: relative;
    min-width: 46rem;
  }
  .compact .canvas-wrap {
    min-width: 0;
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
    color: var(--color-ink);
  }

  /* Stage column headers */
  .stage-bg {
    fill: var(--color-sunken);
    stroke: var(--color-line);
    stroke-width: 1;
  }
  .stage-label {
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    fill: var(--color-muted);
  }
  .stage-arrow {
    font-size: 18px;
    font-weight: 800;
    fill: var(--color-line-strong);
  }

  /* Edges */
  .edge {
    cursor: pointer;
    transition: opacity var(--duration-fast) var(--ease-soft);
  }
  .edge.is-dim {
    opacity: 0.16;
  }
  .edge-hit {
    fill: none;
    stroke: transparent;
    stroke-width: 18;
  }
  .edge-line {
    fill: none;
    stroke: var(--color-line-strong);
    stroke-width: 2.25;
    transition:
      stroke var(--duration-fast),
      stroke-width var(--duration-fast);
  }
  .edge.is-added .edge-line {
    stroke-dasharray: 8 6;
  }
  .edge.is-hi .edge-line,
  .edge:hover .edge-line,
  .edge:focus-visible .edge-line {
    stroke: var(--color-accent);
    stroke-width: 3.5;
  }
  .junction-dot {
    fill: var(--color-line-strong);
  }
  .edge.is-hi .junction-dot,
  .edge:hover .junction-dot {
    fill: var(--color-accent);
  }

  /* U / D badges */
  .ud-badges {
    pointer-events: none;
    transition: opacity var(--duration-fast) var(--ease-soft);
  }
  .ud-badges.is-dim {
    opacity: 0.16;
  }
  .ud-badge circle {
    fill: var(--color-surface);
    stroke: var(--color-accent);
    stroke-width: 1.5;
  }
  .ud-badge text {
    font-size: 10.5px;
    font-weight: 800;
    fill: var(--color-accent-strong);
  }
  .ud-badges.is-hi .ud-badge circle {
    fill: var(--color-accent);
  }
  .ud-badges.is-hi .ud-badge text {
    fill: var(--color-paper);
  }

  /* Edge pills */
  .pill rect {
    fill: var(--color-surface);
    stroke: var(--color-line-strong);
    stroke-width: 1.5;
    transition:
      fill var(--duration-fast),
      stroke var(--duration-fast);
  }
  .pill-text {
    font-size: 13px;
    font-weight: 750;
    fill: var(--color-ink);
  }
  .pill-text.is-mono {
    font-family: var(--font-mono);
    font-size: 12.5px;
  }
  .edge.is-hi .pill rect,
  .edge:hover .pill rect,
  .edge:focus-visible .pill rect {
    fill: var(--color-ink);
    stroke: var(--color-ink);
  }
  .edge.is-hi .pill-text,
  .edge:hover .pill-text,
  .edge:focus-visible .pill-text {
    fill: var(--color-paper);
  }
  .edge:focus-visible {
    outline: none;
  }
  .edge:focus-visible .pill rect {
    stroke: var(--focus-halo);
    stroke-width: 3.5;
  }

  /* Context nodes */
  .node {
    cursor: pointer;
    color: var(--fam-ink);
    transition: opacity var(--duration-fast) var(--ease-soft);
  }
  .node.role-dim,
  .node-tags.role-dim {
    opacity: 0.24;
  }
  .node-tags {
    pointer-events: none;
    transition: opacity var(--duration-fast) var(--ease-soft);
  }
  .node-box {
    fill: var(--fam-surface);
    stroke: var(--fam-border);
    stroke-width: 2.5;
    transition:
      stroke-width var(--duration-fast),
      filter var(--duration-fast);
  }
  .node.cls-core .node-box {
    stroke-width: 6;
  }
  .node.cls-open .node-box {
    stroke-dasharray: 7 3 2 3;
    stroke-linecap: round;
  }
  .node:hover .node-box,
  .node.role-selected .node-box {
    filter: drop-shadow(0 3px 8px rgb(18 32 46 / 0.22));
  }
  .node.role-selected .node-box {
    stroke-width: 5.5;
  }
  .node.cls-core.role-selected .node-box {
    stroke-width: 7;
  }
  .node:focus-visible {
    outline: none;
  }
  .node:focus-visible .node-box {
    stroke: var(--focus-ink);
    stroke-width: 4;
    filter: drop-shadow(0 0 0 3px var(--focus-halo));
  }
  .node-name {
    font-size: 16.5px;
    font-weight: 800;
    fill: var(--fam-ink);
  }
  .core-tag rect {
    fill: var(--color-ctx-safety-ink);
  }
  .core-tag text {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.06em;
    fill: var(--color-paper);
  }
  .role-tag rect {
    fill: var(--color-ink);
  }
  .role-tag.is-upstream rect {
    fill: var(--color-accent-strong);
  }
  .role-tag.is-downstream rect {
    fill: var(--color-ink);
  }
  .role-tag.is-ripple rect {
    fill: var(--color-amber);
  }
  .role-tag text {
    font-size: 10.5px;
    font-weight: 800;
    fill: var(--color-paper);
  }

  /* Floating tooltip */
  .tooltip {
    position: absolute;
    z-index: 20;
    pointer-events: none;
    width: min(23rem, 92%);
    padding: 0.7rem 0.85rem;
    border: var(--border-w) solid var(--color-ink);
    border-radius: 0.65rem;
    background: var(--color-surface);
    color: var(--color-ink);
    box-shadow: var(--shadow-card);
    font-size: 0.86rem;
    line-height: 1.4;
  }
  .compact .tooltip {
    font-size: 1.15rem;
    width: 28rem;
    padding: 0.75rem 1rem;
  }
  .tt-title {
    margin: 0 0 0.3rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    align-items: baseline;
  }
  .tt-cls {
    font-size: 0.78em;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--color-muted);
  }
  .tt-flow {
    margin: 0 0 0.4rem;
    color: var(--color-ink);
  }
  .tt-flow span {
    font-weight: 700;
    color: var(--color-muted);
  }
  .tt-patterns {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }
  .tt-patterns li {
    display: flex;
    gap: 0.45rem;
    align-items: baseline;
  }
  .tt-counts {
    margin: 0;
    font-weight: 700;
    color: var(--color-accent-strong);
  }
  .tt-hint {
    margin: 0.45rem 0 0;
    padding-top: 0.35rem;
    border-top: 1px dashed var(--color-line);
    font-size: 0.82em;
    color: var(--color-muted);
  }

  /* Compact key (deck slide) */
  .compact-key {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.55rem;
    align-items: center;
    font-size: 0.62em;
    color: var(--color-muted);
    line-height: 1.3;
  }
  .compact-key code {
    font-family: var(--font-mono);
    font-weight: 800;
    color: var(--color-ink);
    background: var(--color-sunken);
    padding: 0.05em 0.32em;
    border-radius: 0.25em;
  }
  .compact-key .sep {
    color: var(--color-line-strong);
  }

  /* Cross-cutting generic contexts strip */
  .generic-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 0.7rem;
    padding: 0.55rem 0.85rem;
    border: 1px dashed var(--color-ctx-generic-border);
    border-radius: 0.65rem;
    background: var(--color-ctx-generic-surface);
    font-size: 0.88rem;
  }
  .bar-label {
    font-weight: 750;
    color: var(--color-ctx-generic-ink);
  }
  .generic-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.25rem 0.65rem;
    border: var(--border-w) dashed var(--color-ctx-generic-border);
    border-radius: 999px;
    background: var(--color-surface);
    color: var(--color-ctx-generic-ink);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .generic-chip[aria-pressed='true'] {
    background: var(--color-ink);
    color: var(--color-paper);
    border-style: solid;
    border-color: var(--color-ink);
  }
  .mini-code {
    font-family: var(--font-mono);
    font-size: 0.82em;
    padding: 0.05rem 0.35rem;
    border-radius: 0.3rem;
    background: var(--color-sunken);
    color: var(--color-ink);
  }
  .mini-note {
    font-size: 0.85em;
    font-weight: 600;
    color: var(--color-muted);
  }
  .generic-chip[aria-pressed='true'] .mini-note {
    color: var(--color-paper);
  }

  /* Interactive abbreviation & pattern legend */
  .legend-bar {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.65rem 0.85rem;
    border: 1px solid var(--color-line);
    border-radius: 0.65rem;
    background: var(--color-surface);
    font-size: 0.88rem;
  }
  .ud-key {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1.1rem;
    align-items: center;
    color: var(--color-muted);
    font-weight: 650;
  }
  .ud-item {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    color: var(--color-ink);
  }
  .ud-dot {
    display: inline-grid;
    place-items: center;
    width: 1.35rem;
    height: 1.35rem;
    border-radius: 50%;
    border: 1.5px solid var(--color-accent);
    background: var(--color-surface);
    color: var(--color-accent-strong);
    font-size: 0.78rem;
    font-weight: 800;
  }
  .line-key {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--color-ink);
  }
  .swatch-solid,
  .swatch-dashed {
    display: inline-block;
    width: 1.6rem;
    height: 0;
    border-top: 2.5px solid var(--color-line-strong);
  }
  .swatch-dashed {
    border-top-style: dashed;
  }
  .pattern-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .pat-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.25rem 0.65rem 0.25rem 0.3rem;
    border: 1px solid var(--color-line-strong);
    border-radius: 999px;
    background: var(--color-paper);
    color: var(--color-ink);
    font: inherit;
    font-size: 0.86rem;
    font-weight: 650;
    cursor: pointer;
  }
  .pat-btn:hover {
    border-color: var(--color-ink);
  }
  .pat-btn[aria-pressed='true'] {
    background: var(--color-ink);
    color: var(--color-paper);
    border-color: var(--color-ink);
  }
  .code-chip {
    display: inline-block;
    flex: none;
    padding: 0.05rem 0.42rem;
    border-radius: 0.35rem;
    background: var(--color-ink);
    color: var(--color-paper);
    font-family: var(--font-mono);
    font-size: 0.8rem;
    font-weight: 800;
    line-height: 1.4;
  }
  .pat-btn[aria-pressed='true'] .code-chip {
    background: var(--color-paper);
    color: var(--color-ink);
  }
  .code-chip.is-lg {
    font-size: 0.95rem;
    padding: 0.1rem 0.55rem;
  }

  /* Inspector panel */
  .inspector-idle {
    margin: 0;
    padding: 0.6rem 0.85rem;
    border: 1px dashed var(--color-line-strong);
    border-radius: 0.65rem;
    background: var(--color-sunken);
    color: var(--color-muted);
    font-size: 0.9rem;
  }
  .inspector-card {
    padding: 0.9rem 1.05rem;
    border: var(--border-w) solid var(--fam-border, var(--color-ink));
    border-left-width: 0.45rem;
    border-radius: var(--radius-card);
    background: var(--color-surface);
    box-shadow: var(--shadow-card);
    font-size: 0.94rem;
  }
  .insp-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.6rem;
    margin-bottom: 0.65rem;
  }
  .insp-title-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }
  .arrow-sep {
    font-weight: 800;
    color: var(--color-muted);
  }
  .ctx-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.2rem 0.65rem;
    border: var(--border-w) solid var(--fam-border);
    border-radius: 999px;
    background: var(--fam-surface);
    color: var(--fam-ink);
    font: inherit;
    font-size: 0.88rem;
    font-weight: 750;
    cursor: pointer;
  }
  .ctx-pill.is-static {
    cursor: default;
  }
  .ctx-pill.is-sm {
    font-size: 0.82rem;
    padding: 0.1rem 0.55rem;
  }
  .status-tag {
    padding: 0.12rem 0.55rem;
    border-radius: 999px;
    background: var(--color-sunken);
    color: var(--color-muted);
    font-size: 0.8rem;
    font-weight: 750;
    text-transform: capitalize;
  }
  .ripple-btn {
    padding: 0.22rem 0.7rem;
    border: var(--border-w) solid var(--color-accent);
    border-radius: 999px;
    background: var(--color-surface);
    color: var(--color-accent-strong);
    font: inherit;
    font-size: 0.84rem;
    font-weight: 750;
    cursor: pointer;
  }
  .ripple-btn[aria-pressed='true'] {
    background: var(--color-accent);
    color: var(--color-paper);
  }
  .card-link {
    font-size: 0.85rem;
    font-weight: 700;
  }
  .close-btn {
    flex: none;
    width: 1.9rem;
    height: 1.9rem;
    border: 1px solid var(--color-line-strong);
    border-radius: 50%;
    background: var(--color-paper);
    color: var(--color-ink);
    font: inherit;
    font-size: 1.15rem;
    line-height: 1;
    cursor: pointer;
  }
  .close-btn:hover {
    background: var(--color-ink);
    color: var(--color-paper);
  }
  .insp-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 0.85rem 1.2rem;
    align-items: start;
  }
  @container (max-width: 44rem) {
    .insp-grid {
      grid-template-columns: 1fr;
    }
  }
  .field {
    margin: 0 0 0.45rem;
  }
  .field:last-child {
    margin-bottom: 0;
  }
  .po-question {
    margin: 0.6rem 0 0;
    padding: 0.55rem 0.75rem;
    border-left: 4px solid var(--color-accent);
    border-radius: 0.4rem;
    background: var(--color-accent-soft);
    display: flex;
    gap: 0.5rem;
    align-items: flex-start;
  }
  .decoded-box {
    padding: 0.65rem 0.8rem;
    border-radius: 0.55rem;
    background: var(--color-paper);
    border: 1px solid var(--color-line);
  }
  .decoded-heading {
    margin: 0 0 0.45rem;
    font-size: 0.8rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  .decoded-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    font-size: 0.88rem;
  }
  .decoded-list li {
    display: flex;
    gap: 0.5rem;
    align-items: baseline;
  }
  .for-pos {
    display: block;
    color: var(--color-muted);
    font-size: 0.92em;
    margin-top: 0.1rem;
  }
  .deps-box {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }
  .chip-row {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    vertical-align: middle;
    margin-left: 0.2rem;
  }
  .muted {
    color: var(--color-muted);
  }
  .rel-links {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .rel-jump {
    text-align: left;
    border: 1px solid var(--color-line);
    border-radius: 0.45rem;
    background: var(--color-surface);
    color: var(--color-ink);
    font: inherit;
    font-size: 0.86rem;
    font-weight: 650;
    padding: 0.35rem 0.6rem;
    cursor: pointer;
    width: 100%;
  }
  .rel-jump:hover {
    border-color: var(--color-ink);
  }

  @media print {
    .toolbar,
    .inspector-idle,
    .tooltip {
      display: none !important;
    }
    .canvas-scroll {
      overflow: visible;
      border: 0;
      padding: 0;
    }
    .canvas-wrap {
      min-width: 0;
    }
  }
</style>
