/**
 * Content integrity (plan steps 08 and 16): cross-references the collections can't check on their own,
 * such as identifiers used inside MDX, takeaway story steps and deck "See it in the story" links.
 * Reads the source files directly, so it runs without a build.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const root = join(import.meta.dirname, '../../src/content');
type Entry = { id: string } & Record<string, unknown>;
const dataDirs = ['shared/data', 'ddd/data', 'event-storming/data', 'use-case-2/data'] as const;
const yamlFiles = dataDirs.flatMap((dir) =>
  readdirSync(join(root, dir))
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => ({ name: f.replace(/\.yaml$/, ''), rel: `${dir}/${f}`, abs: join(root, dir, f) })),
);
const yamlByName = new Map(yamlFiles.map((f) => [f.name, f] as const));
const yaml = (name: string): Entry[] => {
  const found = yamlByName.get(name);
  if (!found) throw new Error(`Unknown YAML data file "${name}".`);
  return parse(readFileSync(found.abs, 'utf8')) as Entry[];
};
const ids = (name: string) => new Set(yaml(name).map((e) => e.id));
const mdx = (dir: string) =>
  readdirSync(join(root, dir))
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => ({ file: `${dir}/${f}`, text: readFileSync(join(root, dir, f), 'utf8') }));

const story = mdx('ddd/story');
const deck = mdx('ddd/deck');
const esStory = mdx('event-storming/story');
const esDeck = mdx('event-storming/deck');
const ucStory = mdx('use-case-2/story');
const ucDeck = mdx('use-case-2/deck');
const allMdx = [
  ...story,
  ...deck,
  ...esStory,
  ...esDeck,
  ...ucStory,
  ...ucDeck,
  ...mdx('event-storming/steps'),
  ...mdx('ddd/concepts'),
];
const attrValues = (text: string, tag: string, attr: string) =>
  [...text.matchAll(new RegExp(`<${tag}\\b[^>]*?\\b${attr}="([^"]+)"`, 'g'))].map((m) => m[1]!);

const storyStepIds = story.flatMap((f) => attrValues(f.text, 'Step', 'id'));
const esStoryStepIds = esStory.flatMap((f) => attrValues(f.text, 'Step', 'id'));
const ucStoryStepIds = ucStory.flatMap((f) => attrValues(f.text, 'Step', 'id'));
const slideIds = deck.flatMap((f) => attrValues(f.text, 'Slide', 'id'));
const esSlideIds = esDeck.flatMap((f) => attrValues(f.text, 'Slide', 'id'));
const ucSlideIds = ucDeck.flatMap((f) => attrValues(f.text, 'Slide', 'id'));

describe('ids are unique', () => {
  it('story steps', () => {
    expect(storyStepIds.length).toBeGreaterThan(20);
    expect(new Set(storyStepIds).size).toBe(storyStepIds.length);
  });
  it('Event Storming story steps', () => {
    expect(esStoryStepIds.length).toBeGreaterThanOrEqual(15);
    expect(new Set(esStoryStepIds).size).toBe(esStoryStepIds.length);
  });
  it('Use-Case 2.0 story steps', () => {
    expect(ucStoryStepIds.length).toBeGreaterThanOrEqual(15);
    expect(new Set(ucStoryStepIds).size).toBe(ucStoryStepIds.length);
  });
  it('slides', () => {
    expect(slideIds.length).toBeGreaterThan(30);
    expect(new Set(slideIds).size).toBe(slideIds.length);
  });
  it('Event Storming slides', () => {
    expect(esSlideIds.length).toBeGreaterThanOrEqual(20);
    expect(new Set(esSlideIds).size).toBe(esSlideIds.length);
  });
  it('Use-Case 2.0 slides', () => {
    expect(ucSlideIds.length).toBeGreaterThanOrEqual(20);
    expect(new Set(ucSlideIds).size).toBe(ucSlideIds.length);
  });
  it('YAML entries in every data file', () => {
    for (const file of yamlFiles) {
      const entries = yaml(file.name);
      const list = entries.map((e) => e.id);
      expect(new Set(list).size, file.rel).toBe(list.length);
    }
  });
});

describe('cross-references', () => {
  it('every takeaway points to a story step that exists', () => {
    for (const t of yaml('takeaways')) expect(storyStepIds, String(t.id)).toContain(t['storyStep']);
  });

  it('every "See it in the story" link points to a story step that exists', () => {
    for (const f of deck)
      for (const step of attrValues(f.text, 'Slide', 'story')) expect(storyStepIds, f.file).toContain(step);
    for (const f of esDeck)
      for (const step of attrValues(f.text, 'Slide', 'story')) expect(esStoryStepIds, f.file).toContain(step);
    for (const f of ucDeck)
      for (const step of attrValues(f.text, 'Slide', 'story')) expect(ucStoryStepIds, f.file).toContain(step);
  });

  it('identifiers, terms, events, commands and contexts used in MDX exist in the collections', () => {
    const checks: [string, string, Set<string>][] = [
      ['Id', 'ref', ids('cast')],
      ['Term', 'id', ids('glossary')],
      ['Ev', 'id', ids('events')],
      ['Cmd', 'id', ids('commands')],
      ['Ctx', 'id', ids('contexts')],
      ['ContextCard', 'id', ids('contexts')],
      ['RequirementHighlight', 'id', ids('requirements')],
      ['RequirementCard', 'id', ids('requirements')],
      ['FaqAnswer', 'id', ids('faq')],
    ];
    const concepts = new Set(readdirSync(join(root, 'ddd/concepts')).map((f) => f.replace(/\.mdx$/, '')));
    for (const f of allMdx) {
      for (const [tag, attr, known] of checks) {
        for (const value of attrValues(f.text, tag, attr))
          expect(known.has(value), `${f.file}: <${tag} ${attr}="${value}">`).toBe(true);
      }
      for (const value of attrValues(f.text, 'Step', 'concept'))
        expect(concepts.has(value), `${f.file}: concept ${value}`).toBe(true);
    }
  });

  it('board stickies point into the right collections', () => {
    const lookup: Record<string, Set<string>> = {
      event: ids('events'),
      command: ids('commands'),
      actor: ids('roles'),
      policy: ids('policies'),
      hotspot: ids('hotspots'),
    };
    for (const s of yaml('board')) {
      const step = Number(s['step']);
      expect(step, `board ${s.id} step`).toBeGreaterThanOrEqual(1);
      expect(step, `board ${s.id} step`).toBeLessThanOrEqual(7);
      const known = lookup[String(s['kind'])];
      if (known && s['ref']) expect(known.has(String(s['ref'])), `board ${s.id} → ${String(s['ref'])}`).toBe(true);
      if (s['kind'] === 'boundary') {
        expect(s['lens'], `board ${s.id} lens`).toBe('ddd');
        expect(ids('contexts').has(String(s['context'])), `board ${s.id}`).toBe(true);
      }
      if (s['kind'] === 'aggregate') {
        expect(s['lens'], `board ${s.id} lens`).toBe('ddd');
      }
    }
  });

  it('hot spots are numbered 1…n without gaps', () => {
    const numbers = yaml('hotspots')
      .map((h) => Number(h['number']))
      .sort((a, b) => a - b);
    expect(numbers).toEqual(numbers.map((_, i) => i + 1));
  });

  it('every scenario event exists in the event catalog', () => {
    const events = ids('events');
    for (const s of yaml('scenario'))
      for (const e of (s['events'] as string[] | undefined) ?? []) expect(events.has(e), `${s.id} → ${e}`).toBe(true);
  });

  it('Use-Case 2.0 actors, use cases, flows, slices, and increments cross-reference cleanly', () => {
    const roleIds = ids('roles');
    const castIds = ids('cast');
    const hotspotIds = ids('hotspots');
    const contextIds = ids('contexts');
    const reqIds = ids('requirements');
    const actorIds = ids('actors');
    const useCaseEntries = yaml('use-cases');
    const useCaseIds = new Set(useCaseEntries.map((u) => u.id));
    const sliceIds = ids('slices');

    for (const actor of yaml('actors')) {
      if (actor['roleRef']) expect(roleIds.has(String(actor['roleRef'])), `actor ${actor.id}`).toBe(true);
      if (actor['castRef']) expect(castIds.has(String(actor['castRef'])), `actor ${actor.id}`).toBe(true);
    }

    const flowsByUc = new Map<string, Set<string>>();
    for (const uc of useCaseEntries) {
      expect(actorIds.has(String(uc['primaryActor'])), `${uc.id} primaryActor`).toBe(true);
      for (const sec of (uc['secondaryActors'] as string[] | undefined) ?? [])
        expect(actorIds.has(sec), `${uc.id} secondaryActor ${sec}`).toBe(true);
      if (uc['requirementRef']) expect(reqIds.has(String(uc['requirementRef'])), `${uc.id} requirementRef`).toBe(true);
      for (const hs of (uc['hotspots'] as string[] | undefined) ?? [])
        expect(hotspotIds.has(hs), `${uc.id} hotspot ${hs}`).toBe(true);
      for (const ctx of (uc['contexts'] as string[] | undefined) ?? [])
        expect(contextIds.has(ctx), `${uc.id} context ${ctx}`).toBe(true);

      const flowSet = new Set<string>();
      for (const f of (uc['basicFlow'] as Entry[] | undefined) ?? []) flowSet.add(f.id);
      for (const f of (uc['altFlows'] as Entry[] | undefined) ?? []) {
        flowSet.add(f.id);
        for (const hs of (f['hotspots'] as string[] | undefined) ?? [])
          expect(hotspotIds.has(hs), `${uc.id} ${f.id} hotspot ${hs}`).toBe(true);
      }
      for (const sr of (uc['specialReqs'] as Entry[] | undefined) ?? []) {
        flowSet.add(sr.id);
        for (const hs of (sr['hotspots'] as string[] | undefined) ?? [])
          expect(hotspotIds.has(hs), `${uc.id} ${sr.id} hotspot ${hs}`).toBe(true);
      }
      flowsByUc.set(uc.id, flowSet);
    }

    for (const slice of yaml('slices')) {
      const ucId = String(slice['useCase']);
      expect(useCaseIds.has(ucId), `slice ${slice.id} useCase`).toBe(true);
      const validFlows = flowsByUc.get(ucId) ?? new Set<string>();
      for (const flowId of (slice['flows'] as string[] | undefined) ?? [])
        expect(validFlows.has(flowId), `slice ${slice.id} flow ${flowId}`).toBe(true);
    }

    for (const inc of yaml('increments')) {
      for (const sId of (inc['slices'] as string[] | undefined) ?? [])
        expect(sliceIds.has(sId), `increment ${inc.id} slice ${sId}`).toBe(true);
    }
  });
});

describe('deck', () => {
  it('every slide has speaker notes', () => {
    for (const f of [...deck, ...esDeck, ...ucDeck]) {
      const slides = f.text.split('<Slide ').slice(1);
      for (const s of slides) {
        const id = /id="([^"]+)"/.exec(s)?.[1];
        expect(s.slice(0, s.indexOf('</Slide>')), `${f.file} #${id}`).toContain('<Notes>');
      }
    }
  });

  it('Event Storming 60-minute deck totals 60 minutes', () => {
    let total = 0;
    for (const f of esDeck) {
      const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(f.text)?.[1];
      if (!fm) continue;
      const meta = parse(fm) as { variant?: string; minutes?: number };
      if (meta.variant === '60') total += Number(meta.minutes ?? 0);
    }
    expect(total).toBe(60);
  });

  it('Use-Case 2.0 60-minute deck totals 60 minutes', () => {
    let total = 0;
    for (const f of ucDeck) {
      const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(f.text)?.[1];
      if (!fm) continue;
      const meta = parse(fm) as { variant?: string; minutes?: number };
      if (meta.variant === '60') total += Number(meta.minutes ?? 0);
    }
    expect(total).toBe(60);
  });

  it('every interactive moment of the 60-minute catalog has a slide', () => {
    const all = deck.map((f) => f.text).join('\n');
    for (const piece of [
      'the-0914-question',
      'GodVessel',
      'SameWordExplorer',
      'WhoOwnsQuiz',
      'SameOrNew',
      'LifecycleGame',
      'events-missing',
      'consistency-how-old',
      'req-a-hidden',
      'next-steps',
    ]) {
      expect(all, piece).toContain(piece);
    }
  });
});

describe('content lint', () => {
  const visible = [
    ...allMdx.map((f) => ({ file: f.file, text: f.text })),
    ...yamlFiles.map((f) => ({
      file: f.rel,
      text: readFileSync(f.abs, 'utf8'),
    })),
  ];

  it('uses no gendered pronouns for roles (they/them, or the role name)', () => {
    for (const f of visible) {
      const hits = f.text.match(/\b(he|she|him|his|hers|himself|herself)\b/gi) ?? [];
      expect(hits, f.file).toEqual([]);
    }
  });

  it('keeps implementation jargon out of the story and the deck', () => {
    const jargon = /\b(CQRS|event sourcing|microservices? architecture|Kafka|REST API|DTO|ORM|database table)\b/i;
    for (const f of [...story, ...deck, ...esStory, ...esDeck, ...ucStory, ...ucDeck]) {
      const body = f.text.replace(/<Notes>[\s\S]*?<\/Notes>/g, '');
      expect(jargon.exec(body)?.[0] ?? null, f.file).toBeNull();
    }
  });

  it('stays fictional: no real ports, registries or vessel identifiers', () => {
    const real = /\b(Rotterdam|Hamburg|Antwerp|Singapore|Felixstowe|MMSI|IMO \d{7}|Lloyd's)\b/i;
    for (const f of visible) expect(real.exec(f.text)?.[0] ?? null, f.file).toBeNull();
  });
});

describe('project structure', () => {
  it('keeps Svelte files inside src/components/islands/ (everything else is Astro)', () => {
    const src = join(import.meta.dirname, '../../src');
    const svelte = (readdirSync(src, { recursive: true }) as string[]).filter((f) => f.endsWith('.svelte'));
    expect(svelte.length).toBeGreaterThan(0);
    expect(svelte.filter((f) => !f.replace(/\\/g, '/').startsWith('components/islands/'))).toEqual([]);
  });
});
