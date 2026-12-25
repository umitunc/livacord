import { describe, expect, it } from 'vitest';
import {
  MAX_GRID_PARTICIPANTS,
  resolveGridColumns,
  sliceVisibleParticipants,
} from '@domain/utils/gridLayout';

describe('resolveGridColumns', () => {
  it('uses 1 column for 0 or 1 participant', () => {
    expect(resolveGridColumns(0)).toBe(1);
    expect(resolveGridColumns(1)).toBe(1);
  });

  it('uses 2 columns for 2 to 4 participants', () => {
    expect(resolveGridColumns(2)).toBe(2);
    expect(resolveGridColumns(3)).toBe(2);
    expect(resolveGridColumns(4)).toBe(2);
  });

  it('uses 3 columns for 5 or more participants (2x3 grid)', () => {
    expect(resolveGridColumns(5)).toBe(3);
    expect(resolveGridColumns(6)).toBe(3);
    expect(resolveGridColumns(9)).toBe(3);
  });
});

describe('sliceVisibleParticipants', () => {
  it('returns all participants with zero overflow within the default 6-tile limit', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f'];
    const snapshot = [...items];

    expect(sliceVisibleParticipants(items)).toEqual({
      visible: ['a', 'b', 'c', 'd', 'e', 'f'],
      overflowCount: 0,
    });
    expect(items).toEqual(snapshot);
    expect(MAX_GRID_PARTICIPANTS).toBe(6);
  });

  it('caps visible participants and reports overflow when exceeding the limit', () => {
    const items = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'];

    expect(sliceVisibleParticipants(items)).toEqual({
      visible: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
      overflowCount: 2,
    });
  });

  it('clamps negative or fractional custom limits safely', () => {
    const items = ['p1', 'p2', 'p3'];

    expect(sliceVisibleParticipants(items, -2)).toEqual({
      visible: [],
      overflowCount: 3,
    });
    expect(sliceVisibleParticipants(items, 2.8)).toEqual({
      visible: ['p1', 'p2'],
      overflowCount: 1,
    });
  });
});
