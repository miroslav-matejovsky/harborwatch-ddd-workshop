/**
 * Shared TypeScript contracts for the Use-Case 2.0 approach: actors, use cases, flows, slices,
 * increments, interactive explorer state, and scrollytelling scene state.
 */

export type UseCaseState =
  | 'goal-established'
  | 'story-structure-understood'
  | 'simplest-story-fulfilled'
  | 'sufficient-stories-fulfilled'
  | 'all-stories-fulfilled';

export type SliceState = 'scoped' | 'prepared' | 'analyzed' | 'implemented' | 'verified';

export type ActorKind = 'human' | 'machine' | 'external';
export type ActorRole = 'primary' | 'secondary';
export type FlowKind = 'basic' | 'alternative';
export type MoSCoWPriority = 'MUST' | 'SHOULD' | 'COULD' | 'WOULD';
export type ExplorerView = 'map' | 'tracer' | 'delivery';
export type DeliveryMode = 'increments' | 'kanban';

export type KanbanStage = 'input' | 'prep-doing' | 'prep-done' | 'dev-doing' | 'dev-done' | 'system-doing' | 'live';

export type StorySceneId =
  'tickets' | 'big-picture' | 'flows' | 'slices' | 'increments' | 'kanban' | 'fit-matrix' | 'language-limit';

export interface SliceTraceInput {
  id: string;
  flows: readonly string[];
  ucStateMilestone?: UseCaseState | undefined;
}

export interface UseCaseRelationInput {
  id: string;
  primaryActor: string;
  secondaryActors: readonly string[];
}

export interface ExplorerHashTarget {
  view: ExplorerView;
  useCaseId?: string | undefined;
  sliceId?: string | undefined;
}

export interface StorySceneState {
  scene: StorySceneId;
  focus?: string | undefined;
  slice?: string | undefined;
  ucState?: UseCaseState | undefined;
}
