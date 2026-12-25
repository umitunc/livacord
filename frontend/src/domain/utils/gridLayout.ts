export const MAX_GRID_PARTICIPANTS = 6;

export type GridColumnCount = 1 | 2 | 3;

export interface SlicedGridParticipants<T> {
  readonly visible: readonly T[];
  readonly overflowCount: number;
}

/**
 * Selects desktop grid column count for voice/video calls (2x3 target up to 6).
 */
export function resolveGridColumns(participantCount: number): GridColumnCount {
  if (participantCount <= 1) {
    return 1;
  }
  if (participantCount <= 4) {
    return 2;
  }
  return 3;
}

/**
 * Slices a participant list to at most `maxVisible` tiles without mutating the
 * source array and reports how many additional participants remain hidden.
 */
export function sliceVisibleParticipants<T>(
  participants: readonly T[],
  maxVisible = MAX_GRID_PARTICIPANTS,
): SlicedGridParticipants<T> {
  const safeLimit = Math.max(0, Math.floor(maxVisible));
  if (participants.length <= safeLimit) {
    return { visible: [...participants], overflowCount: 0 };
  }

  return {
    visible: participants.slice(0, safeLimit),
    overflowCount: participants.length - safeLimit,
  };
}
