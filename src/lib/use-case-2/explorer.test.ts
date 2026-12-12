import { describe, expect, it } from 'vitest';
import {
  activeFlowsForSlices,
  computeUseCaseState,
  relatedActorsForUseCase,
  relatedUseCasesForActor,
  resolveExplorerHash,
} from './explorer';
import type { SliceTraceInput, UseCaseRelationInput } from './types';

const sampleRelations: UseCaseRelationInput[] = [
  { id: 'uc-1', primaryActor: 'harbor-coordinator', secondaryActors: [] },
  { id: 'uc-2', primaryActor: 'coastal-sensor', secondaryActors: [] },
  { id: 'uc-4', primaryActor: 'surveillance-operator', secondaryActors: ['surveillance-camera'] },
  { id: 'uc-6', primaryActor: 'harbor-coordinator', secondaryActors: [] },
  { id: 'uc-7', primaryActor: 'infrastructure-technician', secondaryActors: ['coastal-sensor', 'surveillance-camera'] },
];

const uc3Slices: SliceTraceInput[] = [
  { id: 'slice-3-1', flows: ['BF-1', 'BF-2', 'BF-3', 'BF-4', 'A1'], ucStateMilestone: 'simplest-story-fulfilled' },
  { id: 'slice-3-2', flows: ['BF-2', 'BF-5', 'BF-6', 'A2', 'A5', 'SR4'] },
  { id: 'slice-3-3', flows: ['BF-7', 'BF-8'] },
  { id: 'slice-3-4', flows: ['BF-1', 'BF-2', 'BF-3', 'BF-4', 'A3'], ucStateMilestone: 'sufficient-stories-fulfilled' },
  { id: 'slice-3-5', flows: ['BF-2', 'BF-4', 'A4', 'SR1'] },
  { id: 'slice-3-6', flows: ['BF-4', 'BF-7', 'BF-8', 'A6', 'A7'] },
  { id: 'slice-3-7', flows: ['BF-5', 'BF-7', 'BF-8', 'A8', 'A9', 'SR3'], ucStateMilestone: 'all-stories-fulfilled' },
];

describe('Use-Case 2.0 explorer pure logic', () => {
  it('computes the union of active flows for selected slices', () => {
    expect([...activeFlowsForSlices(uc3Slices, [])]).toEqual([]);
    expect([...activeFlowsForSlices(uc3Slices, ['slice-3-1'])].sort()).toEqual(['A1', 'BF-1', 'BF-2', 'BF-3', 'BF-4']);
    const two = activeFlowsForSlices(uc3Slices, ['slice-3-1', 'slice-3-2']);
    expect(two.has('BF-5')).toBe(true);
    expect(two.has('A2')).toBe(true);
    expect(two.has('SR4')).toBe(true);
    expect(two.has('BF-7')).toBe(false);
  });

  it('advances the Use-Case state ladder cumulatively across UC-3 slices', () => {
    expect(computeUseCaseState(uc3Slices, [])).toBe('story-structure-understood');
    expect(computeUseCaseState(uc3Slices, ['slice-3-1'])).toBe('simplest-story-fulfilled');
    expect(computeUseCaseState(uc3Slices, ['slice-3-1', 'slice-3-2', 'slice-3-3'])).toBe('simplest-story-fulfilled');
    expect(computeUseCaseState(uc3Slices, ['slice-3-1', 'slice-3-2', 'slice-3-3', 'slice-3-4'])).toBe(
      'sufficient-stories-fulfilled',
    );
    expect(computeUseCaseState(uc3Slices, ['slice-3-1', 'slice-3-2', 'slice-3-3', 'slice-3-4', 'slice-3-5'])).toBe(
      'sufficient-stories-fulfilled',
    );
    expect(
      computeUseCaseState(
        uc3Slices,
        uc3Slices.map((s) => s.id),
      ),
    ).toBe('all-stories-fulfilled');
  });

  it('resolves URL hashes to the right explorer view and target item', () => {
    expect(resolveExplorerHash('#uc-3')).toEqual({ view: 'map', useCaseId: 'uc-3' });
    expect(resolveExplorerHash('#uc-i1')).toEqual({ view: 'map', useCaseId: 'uc-i1' });
    expect(resolveExplorerHash('#slice-3-1')).toEqual({ view: 'tracer', sliceId: 'slice-3-1' });
    expect(resolveExplorerHash('#tracer')).toEqual({ view: 'tracer' });
    expect(resolveExplorerHash('#delivery')).toEqual({ view: 'delivery' });
    expect(resolveExplorerHash('')).toEqual({ view: 'map' });
  });

  it('finds primary and secondary actors related to a use case', () => {
    expect([...relatedActorsForUseCase(sampleRelations, 'uc-1')]).toEqual([['harbor-coordinator', 'primary']]);
    expect([...relatedActorsForUseCase(sampleRelations, 'uc-7')]).toEqual([
      ['infrastructure-technician', 'primary'],
      ['coastal-sensor', 'secondary'],
      ['surveillance-camera', 'secondary'],
    ]);
    expect([...relatedActorsForUseCase(sampleRelations, 'unknown')]).toEqual([]);
  });

  it('finds primary and secondary use cases related to an actor', () => {
    expect([...relatedUseCasesForActor(sampleRelations, 'harbor-coordinator')]).toEqual([
      ['uc-1', 'primary'],
      ['uc-6', 'primary'],
    ]);
    expect([...relatedUseCasesForActor(sampleRelations, 'coastal-sensor')]).toEqual([
      ['uc-2', 'primary'],
      ['uc-7', 'secondary'],
    ]);
    expect([...relatedUseCasesForActor(sampleRelations, 'surveillance-camera')]).toEqual([
      ['uc-4', 'secondary'],
      ['uc-7', 'secondary'],
    ]);
    expect([...relatedUseCasesForActor(sampleRelations, 'unknown')]).toEqual([]);
  });
});
