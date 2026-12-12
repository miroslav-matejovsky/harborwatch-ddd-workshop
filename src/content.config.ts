import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

/**
 * The single content source (plan step 08). Facts live once as validated data;
 * deck slides, story steps and Event Storming steps are thin MDX that compose them.
 */

/**
 * YAML data files are lists. The parser adds `order` (the position in the file) unless an entry sets it,
 * because collections are otherwise returned sorted by id.
 */
const yamlFile = (path: string) =>
  file(path, {
    parser: (text) => (parse(text) as Record<string, unknown>[]).map((entry, i) => ({ order: i, ...entry })),
  });

const sharedData = (name: string) => yamlFile(`src/content/shared/data/${name}.yaml`);
const dddData = (name: string) => yamlFile(`src/content/ddd/data/${name}.yaml`);
const esData = (name: string) => yamlFile(`src/content/event-storming/data/${name}.yaml`);
const ucData = (name: string) => yamlFile(`src/content/use-case-2/data/${name}.yaml`);

const order = z.number();

const families = ['observe-track', 'safety-areas', 'operations', 'infrastructure', 'presentation', 'generic'] as const;
const classifications = ['core', 'supporting', 'generic', 'open'] as const;
const icons = [
  'ledger',
  'radar',
  'trail',
  'shield',
  'camera',
  'radio',
  'folder',
  'layers',
  'wrench',
  'heartbeat',
  'polygon',
  'key',
  'stamp',
] as const;

const contexts = defineCollection({
  loader: dddData('contexts'),
  schema: z.object({
    order,
    name: z.string(),
    family: z.enum(families),
    icon: z.enum(icons),
    classification: z.enum(classifications),
    /** Listed as a bounded context in §6 (Identity & Access and Audit are not). */
    inSection6: z.boolean(),
    section: z.string().optional(),
    question: z.string(),
    owns: z.array(z.string()),
    doesNotOwn: z.array(z.string()),
    /** How Northern Star appears in this context (§7); absent when the context doesn't represent it. */
    vessel: z
      .object({
        label: z.string(),
        identifier: z.string().optional(),
        known: z.boolean().default(true),
        properties: z.array(z.string()),
        note: z.string().optional(),
      })
      .optional(),
    /** Fields of the naive "God Vessel" card that really belong to this context. */
    godVesselFields: z.array(z.string()).default([]),
  }),
});

const subdomains = defineCollection({
  loader: dddData('subdomains'),
  schema: z.object({
    order,
    name: z.string(),
    section: z.string(),
    class: z.enum(['core', 'supporting', 'generic', 'core-or-supporting']),
    why: z.string(),
    implication: z.string(),
    contexts: z.array(reference('contexts')),
    mapping: z.string(),
    mismatch: z.boolean().default(false),
  }),
});

const cast = defineCollection({
  loader: sharedData('cast'),
  schema: z.object({
    order,
    display: z.string(),
    label: z.string(),
    kind: z.string(),
    contexts: z.array(reference('contexts')),
    description: z.string(),
  }),
});

const roles = defineCollection({
  loader: sharedData('roles'),
  schema: z.object({
    order,
    name: z.string(),
    section: z.string(),
    responsibilities: z.array(z.string()),
  }),
});

const events = defineCollection({
  loader: sharedData('events'),
  schema: z.object({
    order,
    context: reference('contexts'),
    happened: z.string(),
    kind: z.enum(['internal', 'integration']),
    consumers: z.array(reference('contexts')).default([]),
    content: z.string().optional(),
    policies: z.array(reference('policies')).default([]),
    /** Part of the main scenario (and the Event Storming seed set). */
    seed: z.boolean().default(false),
    disruption: z.boolean().default(false),
  }),
});

const commands = defineCollection({
  loader: sharedData('commands'),
  schema: z.object({
    order,
    context: reference('contexts'),
    actor: reference('roles'),
    text: z.string(),
    emits: z.array(reference('events')),
    refusedWhen: z.string().optional(),
  }),
});

const policies = defineCollection({
  loader: sharedData('policies'),
  schema: z.object({
    order,
    text: z.string(),
    context: reference('contexts'),
    triggers: z.array(reference('events')).default([]),
    source: z.enum(['section-16', 'addition', 'requirement-a']),
  }),
});

const scenario = defineCollection({
  loader: sharedData('scenario'),
  schema: z.object({
    order: z.number(),
    time: z.string(),
    title: z.string(),
    step: z.string(),
    context: reference('contexts'),
    actor: reference('roles').optional(),
    commands: z.array(reference('commands')).default([]),
    events: z.array(reference('events')).default([]),
    concepts: z.array(reference('concepts')).default([]),
    spotlight: z.string(),
    added: z.boolean().default(false),
  }),
});

const glossary = defineCollection({
  loader: dddData('glossary'),
  schema: z.object({
    order,
    term: z.string(),
    /** One of the words that mean different things in different contexts. */
    sameWord: z.boolean().default(false),
    definitions: z
      .array(
        z.object({
          context: reference('contexts'),
          name: z.string(),
          text: z.string(),
          source: z.string().optional(),
        }),
      )
      .min(1),
    isNot: z.array(z.string()).default([]),
    related: z.array(reference('glossary')).default([]),
  }),
});

const distinctions = defineCollection({
  loader: dddData('distinctions'),
  schema: z.object({
    order: z.number(),
    subject: z.string(),
    relation: z.string(),
    object: z.string(),
    section: z.string(),
    terms: z.array(reference('glossary')).default([]),
  }),
});

const vocabulary = defineCollection({
  loader: dddData('vocabulary'),
  schema: z.object({
    order: z.number(),
    term: z.string(),
    plain: z.string(),
    anchor: z.string().optional(),
    example: z.string(),
    concept: reference('concepts').optional(),
  }),
});

const concepts = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/ddd/concepts' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    oneSentence: z.string(),
    plain: z.string(),
    whyItMatters: z.array(z.string()),
    analogy: z.string(),
    misconceptions: z.array(z.object({ myth: z.string(), reality: z.string() })),
    prompts: z.array(z.string()),
    takeaway: z.string(),
    timing: z.object({ sixty: z.string(), ninety: z.string() }),
    sources: z.array(z.string()),
  }),
});

const quiz = defineCollection({
  loader: dddData('quiz'),
  schema: z.object({
    order: z.number(),
    item: z.string(),
    answer: reference('contexts'),
    inSixty: z.boolean(),
    why: z.string(),
  }),
});

const sameOrNew = defineCollection({
  loader: dddData('same-or-new'),
  schema: z.object({
    order: z.number(),
    scenario: z.string(),
    why: z.string(),
    points: z.array(z.string()),
    context: reference('contexts'),
    inSixty: z.boolean(),
  }),
});

const hotspots = defineCollection({
  loader: esData('hotspots'),
  schema: z.object({
    order,
    number: z.number(),
    question: z.string(),
    why: z.string(),
    sources: z.array(z.string()),
    concepts: z.array(reference('concepts')).default([]),
    terms: z.array(reference('glossary')).default([]),
    disruption: z.boolean().default(false),
  }),
});

const requirements = defineCollection({
  loader: sharedData('requirements'),
  schema: z.object({
    order,
    label: z.string(),
    text: z.string(),
    primary: reference('contexts'),
    supporting: z.array(reference('contexts')),
    notInvolved: z.array(z.object({ context: reference('contexts'), why: z.string() })).default([]),
    highlights: z
      .array(z.object({ phrase: z.string(), question: z.string(), contexts: z.array(reference('contexts')) }))
      .default([]),
    aggregate: z.string().optional(),
    inputs: z.array(reference('events')).default([]),
    policy: reference('policies').optional(),
    produces: z.array(reference('events')).default([]),
    criteria: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          given: z.string(),
          when: z.string(),
          then: z.string(),
          decision: z.boolean().default(false),
          inSixty: z.boolean().default(false),
        }),
      )
      .default([]),
    rewritten: z.string().optional(),
    notes: z.array(z.string()).default([]),
  }),
});

const takeaways = defineCollection({
  loader: dddData('takeaways'),
  schema: z.object({
    order,
    number: z.number(),
    title: z.string(),
    anchor: z.string(),
    action: z.string(),
    concept: reference('concepts'),
    /** Story step id (`#act-3-ack`) where the takeaway is shown; checked by the integrity tests. */
    storyStep: z.string(),
  }),
});

const checklist = defineCollection({
  loader: dddData('checklist'),
  schema: z.object({ order, number: z.number(), text: z.string(), short: z.string() }),
});

const faq = defineCollection({
  loader: dddData('faq'),
  schema: z.object({ order: z.number(), question: z.string(), answer: z.string(), sources: z.array(z.string()) }),
});

const relations = defineCollection({
  loader: dddData('relations'),
  schema: z.object({
    order,
    upstream: reference('contexts'),
    downstream: z.array(reference('contexts')).min(1),
    flows: z.string(),
    patterns: z.array(z.enum(['P', 'SK', 'CS', 'CF', 'ACL', 'OHS', 'PL', 'SW', 'REF'])),
    pattern: z.string(),
    question: z.string(),
    inSection11: z.boolean(),
  }),
});

const patterns = defineCollection({
  loader: dddData('patterns'),
  schema: z.object({
    order: z.number(),
    code: z.string(),
    name: z.string(),
    plain: z.string(),
    fits: z.string(),
    forPOs: z.string(),
  }),
});

const aggregates = defineCollection({
  loader: dddData('aggregates'),
  schema: z.object({
    order: z.number(),
    root: z.string(),
    context: reference('contexts'),
    guards: z.string(),
    invariant: z.string(),
    section: z.string(),
  }),
});

const consistency = defineCollection({
  loader: dddData('consistency'),
  schema: z.object({
    order: z.number(),
    kind: z.enum(['problem', 'decision']),
    title: z.string(),
    text: z.string(),
  }),
});

const deck = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/ddd/deck' }),
  schema: z.object({
    order: z.number(),
    section: z.string(),
    title: z.string(),
    /** Planned minutes in the 60-minute session (0 for title and backup). */
    minutes: z.number(),
    variant: z.enum(['60', '90', 'backup']),
  }),
});

const story = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/ddd/story' }),
  schema: z.object({
    order: z.number(),
    act: z.string(),
    title: z.string(),
    scenario: z.array(reference('scenario')).default([]),
    concepts: z.array(reference('concepts')).default([]),
    live: z.boolean().default(false),
  }),
});

const eventStorming = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/event-storming/steps' }),
  schema: z.object({
    order: z.number(),
    title: z.string(),
  }),
});

const eventStormingStory = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/event-storming/story' }),
  schema: z.object({
    order: z.number(),
    act: z.string(),
    title: z.string(),
  }),
});

const eventStormingDeck = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/event-storming/deck' }),
  schema: z.object({
    order: z.number(),
    section: z.string(),
    title: z.string(),
    minutes: z.number(),
    variant: z.enum(['60', '90', 'backup']),
  }),
});

const board = defineCollection({
  loader: esData('board'),
  schema: z.object({
    order,
    kind: z.enum(['event', 'command', 'actor', 'policy', 'aggregate', 'external', 'read-model', 'hotspot', 'boundary']),
    ref: z.string().optional(),
    label: z.string().optional(),
    /** Board step (1–7) at which the sticky appears. */
    step: z.number().min(1).max(7),
    /** Methodology lens: `core` stickies belong to neutral Event Storming; `ddd` stickies appear when the DDD lens is toggled on. */
    lens: z.enum(['core', 'ddd']).default('core'),
    /** Column on the timeline (0-based); `scatter` is the unordered position used in step 1. */
    col: z.number(),
    row: z.number(),
    span: z.number().default(1),
    rows: z.number().default(1),
    scatter: z.object({ col: z.number(), row: z.number() }).optional(),
    context: reference('contexts').optional(),
    disruption: z.boolean().default(false),
  }),
});

const useCaseComparisons = defineCollection({
  loader: ucData('comparisons'),
  schema: z.object({
    order,
    kind: z.enum(['principle', 'hub-spoke', 'term-bridge', 'myth', 'fit-quadrant', 'story-shared', 'story-added']),
    number: z.number().optional(),
    title: z.string().optional(),
    summary: z.string().optional(),
    harborwatch: z.string().optional(),
    ucTerm: z.string().optional(),
    meaning: z.string().optional(),
    scrumEquivalent: z.string().optional(),
    bddEquivalent: z.string().optional(),
    oldWay: z.string().optional(),
    newWay: z.string().optional(),
    smeAccess: z.string().optional(),
    errorSeverity: z.string().optional(),
    recommendation: z.string().optional(),
    recommendedApproach: z.enum(['user-stories', 'use-case-2']).optional(),
  }),
});

const useCaseActors = defineCollection({
  loader: ucData('actors'),
  schema: z.object({
    order,
    name: z.string(),
    kind: z.enum(['human', 'machine', 'external']),
    roleRef: reference('roles').optional(),
    castRef: reference('cast').optional(),
    summary: z.string(),
  }),
});

const useCases = defineCollection({
  loader: ucData('use-cases'),
  schema: z.object({
    order,
    code: z.string(),
    name: z.string(),
    goal: z.string(),
    primaryActor: reference('useCaseActors'),
    triggerNote: z.string().optional(),
    secondaryActors: z.array(reference('useCaseActors')).default([]),
    priority: z.enum(['MUST', 'SHOULD', 'COULD', 'WOULD']),
    release: z.string(),
    size: z.string(),
    complexity: z.string(),
    hero: z.boolean().default(false),
    infrastructure: z.boolean().default(false),
    requirementRef: reference('requirements').optional(),
    hotspots: z.array(reference('hotspots')).default([]),
    contexts: z.array(reference('contexts')).default([]),
    summary: z.string(),
    basicFlow: z
      .array(
        z.object({
          id: z.string(),
          step: z.number(),
          text: z.string(),
        }),
      )
      .default([]),
    altFlows: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          branchAt: z.string(),
          outcome: z.string(),
          criteria: z.array(z.string()).default([]),
          hotspots: z.array(reference('hotspots')).default([]),
          poDecision: z.boolean().default(false),
        }),
      )
      .default([]),
    specialReqs: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          text: z.string(),
          hotspots: z.array(reference('hotspots')).default([]),
        }),
      )
      .default([]),
  }),
});

const useCaseSlices = defineCollection({
  loader: ucData('slices'),
  schema: z.object({
    order,
    code: z.string(),
    useCase: reference('useCases'),
    title: z.string(),
    storySummary: z.string(),
    flows: z.array(z.string()).default([]),
    tests: z.array(z.string()).default([]),
    estimate: z.number(),
    priority: z.enum(['MUST', 'SHOULD', 'COULD', 'WOULD']),
    increment: z.string(),
    release: z.string(),
    kanbanStage: z.enum(['input', 'prep-doing', 'prep-done', 'dev-doing', 'dev-done', 'system-doing', 'live']),
    sliceState: z.enum(['scoped', 'prepared', 'analyzed', 'implemented', 'verified']),
    ucStateMilestone: z
      .enum([
        'goal-established',
        'story-structure-understood',
        'simplest-story-fulfilled',
        'sufficient-stories-fulfilled',
        'all-stories-fulfilled',
      ])
      .optional(),
  }),
});

const useCaseIncrements = defineCollection({
  loader: ucData('increments'),
  schema: z.object({
    order,
    label: z.string(),
    release: z.string(),
    title: z.string(),
    goal: z.string(),
    slices: z.array(reference('useCaseSlices')),
  }),
});

const useCaseStory = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/use-case-2/story' }),
  schema: z.object({
    order: z.number(),
    act: z.string(),
    title: z.string(),
  }),
});

const useCaseDeck = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/use-case-2/deck' }),
  schema: z.object({
    order: z.number(),
    section: z.string(),
    title: z.string(),
    minutes: z.number(),
    variant: z.enum(['60', '90', 'backup']),
  }),
});

export const collections = {
  contexts,
  subdomains,
  cast,
  roles,
  events,
  commands,
  policies,
  scenario,
  glossary,
  distinctions,
  vocabulary,
  concepts,
  quiz,
  sameOrNew,
  hotspots,
  requirements,
  takeaways,
  checklist,
  faq,
  relations,
  patterns,
  aggregates,
  consistency,
  deck,
  story,
  eventStorming,
  eventStormingStory,
  eventStormingDeck,
  board,
  useCaseComparisons,
  useCaseActors,
  useCases,
  useCaseSlices,
  useCaseIncrements,
  useCaseStory,
  useCaseDeck,
};
