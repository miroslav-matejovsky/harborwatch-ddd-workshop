/**
 * Serializable props for the Svelte islands, built from the collections at build time.
 */
import { castDisplays, get, list } from '@/lib/content/data';
import type { Names } from '@/lib/domain/types';
import type { ContextLite, GodVesselContext, VesselContext } from '@/components/islands/shared/types';

export async function contextLites(): Promise<ContextLite[]> {
  return (await list('contexts')).map((c) => ({
    id: c.id,
    name: c.data.name,
    family: c.data.family,
    icon: c.data.icon,
  }));
}

export async function vesselContexts(): Promise<VesselContext[]> {
  return (await list('contexts'))
    .filter((c) => c.data.inSection6 && c.data.vessel)
    .map((c) => ({
      id: c.id,
      name: c.data.name,
      family: c.data.family,
      icon: c.data.icon,
      question: c.data.question,
      label: c.data.vessel!.label,
      identifier: c.data.vessel!.identifier,
      known: c.data.vessel!.known,
      properties: c.data.vessel!.properties,
      note: c.data.vessel!.note,
    }));
}

export async function godVesselContexts(): Promise<GodVesselContext[]> {
  return (await list('contexts'))
    .filter((c) => c.data.godVesselFields.length > 0)
    .map((c) => ({
      id: c.id,
      name: c.data.name,
      family: c.data.family,
      icon: c.data.icon,
      title: c.data.vessel?.label ?? c.data.name,
      aboutVessel: Boolean(c.data.vessel),
      fields: c.data.godVesselFields,
    }));
}

/** The statuses hiding behind one "status" field: the glossary's same-word entry. */
export async function statusMeanings(): Promise<{ context: string; label: string }[]> {
  const status = await get('glossary', 'status');
  const contexts = await list('contexts');
  const name = (id: string) => contexts.find((c) => c.id === id)?.data.name ?? id;
  return status.data.definitions.map((d) => ({ context: name(d.context.id), label: d.name }));
}

export async function scenarioNames(): Promise<Names> {
  const cast = await castDisplays();
  return {
    warning: cast['nw-5531']!,
    incident: cast['inc-0042']!,
    area: cast['ra-07']!,
    vessel: cast['northern-star']!,
  };
}
