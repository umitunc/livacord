export type DirectCallDirection = 'outgoing' | 'incoming';

export type DirectCallStatus =
  | 'ringing-outgoing'
  | 'ringing-incoming'
  | 'connected'
  | 'ended';

export interface DirectCallSession {
  readonly id: string;
  readonly peerId: string;
  readonly peerName: string;
  readonly direction: DirectCallDirection;
  readonly status: DirectCallStatus;
  readonly startedAt: number;
  readonly connectedAt?: number;
}
