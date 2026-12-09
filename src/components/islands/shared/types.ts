/** Serializable shapes passed from Astro to islands. */
export interface ContextLite {
  id: string;
  name: string;
  family: string;
  icon: string;
}

export interface VesselContext extends ContextLite {
  label: string;
  identifier?: string | undefined;
  known: boolean;
  properties: string[];
  note?: string | undefined;
  question: string;
}

export interface GodVesselContext extends ContextLite {
  /** Card title after the break-apart: the context's own name for the vessel, or the context name. */
  title: string;
  aboutVessel: boolean;
  fields: string[];
}
