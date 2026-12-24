export interface PinnedNote {
  readonly id: string;
  readonly roomId: string;
  readonly items: readonly string[];
}
