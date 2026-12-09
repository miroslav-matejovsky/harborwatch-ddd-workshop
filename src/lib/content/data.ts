/**
 * Build-time access to the content collections (plan step 08). Pages and components read facts from here,
 * never by typing identifiers or definitions by hand.
 */
import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';

type DataCollection = CollectionKey;
type Entry<C extends DataCollection> = CollectionEntry<C>;

const cache = new Map<string, Promise<unknown>>();

function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) cache.set(key, load());
  return cache.get(key) as Promise<T>;
}

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

/** Entries in file order (the file loader keeps it), or by `order` when the collection has one. */
export function list<C extends DataCollection>(collection: C): Promise<Entry<C>[]> {
  return cached(`list:${collection}`, async () => {
    const entries = (await getCollection(collection)) as Entry<C>[];
    const first = entries[0] as { data: Record<string, unknown> } | undefined;
    if (first && typeof first.data['order'] === 'number') {
      return [...(entries as unknown as { data: { order: number } }[])].sort(byOrder) as unknown as Entry<C>[];
    }
    return entries;
  });
}

export function index<C extends DataCollection>(collection: C): Promise<Map<string, Entry<C>>> {
  return cached(`index:${collection}`, async () => new Map((await list(collection)).map((e) => [e.id, e] as const)));
}

export async function get<C extends DataCollection>(collection: C, id: string): Promise<Entry<C>> {
  const entry = (await index(collection)).get(id);
  if (!entry) throw new Error(`Unknown ${String(collection)} id "${id}". Check src/content/data.`);
  return entry;
}

export type Context = CollectionEntry<'contexts'>;
export type CastMember = CollectionEntry<'cast'>;
export type DomainEventEntry = CollectionEntry<'events'>;

/** Plain, serializable context data for islands. */
export interface ContextData {
  id: string;
  name: string;
  family: string;
  icon: string;
  classification: string;
  question: string;
  owns: string[];
  doesNotOwn: string[];
  vessel?: {
    label: string;
    identifier?: string | undefined;
    known: boolean;
    properties: string[];
    note?: string | undefined;
  };
}

export const toContextData = (c: Context): ContextData => ({
  id: c.id,
  name: c.data.name,
  family: c.data.family,
  icon: c.data.icon,
  classification: c.data.classification,
  question: c.data.question,
  owns: c.data.owns,
  doesNotOwn: c.data.doesNotOwn,
  ...(c.data.vessel ? { vessel: c.data.vessel } : {}),
});

/** The display form of a cast identifier (`t-204` → `T-204`). */
export async function display(castId: string): Promise<string> {
  return (await get('cast', castId)).data.display;
}

/** A small lookup object of cast displays, for islands that need several identifiers. */
export async function castDisplays(): Promise<Record<string, string>> {
  const cast = await list('cast');
  return Object.fromEntries(cast.map((c) => [c.id, c.data.display]));
}

/** Scenario events in timeline order, with their step time and emitting context. */
export async function scenarioEvents(): Promise<
  { id: string; time: string; step: string; stepId: string; context: string; happened: string }[]
> {
  const steps = await list('scenario');
  const events = await index('events');
  return steps.flatMap((s) =>
    s.data.events.map((ref) => {
      const e = events.get(ref.id);
      return {
        id: ref.id,
        time: s.data.time,
        step: s.data.step,
        stepId: s.id,
        context: e?.data.context.id ?? s.data.context.id,
        happened: e?.data.happened ?? '',
      };
    }),
  );
}
