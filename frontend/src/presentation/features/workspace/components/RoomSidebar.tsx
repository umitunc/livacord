import { useCallback, useMemo } from 'react';
import { PhoneIncoming } from 'lucide-react';
import { Button, Tooltip } from 'truncgil-uxigl/core';
import type { TranslationKey } from '@application/dtos/TranslationDictionary';
import type { Participant } from '@domain/entities/Participant';
import type { Room } from '@domain/entities/Room';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { resolveRoomLabel } from '../utils/resolveRoomLabel';
import { RoomGroup } from './RoomGroup';

export interface RoomSidebarProps {
  readonly rooms: readonly Room[];
  readonly activeRoomId: string | null;
  readonly participantsByRoom: Readonly<Record<string, readonly Participant[]>>;
  readonly roomNameKeys: Readonly<Record<string, TranslationKey>>;
  readonly onSelectRoom: (roomId: string) => void;
  readonly onStartDirectCall?: (participant: Participant) => void;
  readonly onPreviewIncomingCall?: (participant: Participant) => void;
}

export function RoomSidebar({
  rooms,
  activeRoomId,
  participantsByRoom,
  roomNameKeys,
  onSelectRoom,
  onStartDirectCall,
  onPreviewIncomingCall,
}: RoomSidebarProps) {
  const { t } = useTranslation();

  const publicRooms = useMemo(
    () => rooms.filter((room) => room.visibility === 'public' && room.kind !== 'p2p'),
    [rooms],
  );
  const privateRooms = useMemo(
    () => rooms.filter((room) => room.visibility === 'private' && room.kind !== 'p2p'),
    [rooms],
  );
  const directRooms = useMemo(() => rooms.filter((room) => room.kind === 'p2p'), [rooms]);

  const firstDirectPeer = useMemo(() => {
    for (const room of directRooms) {
      const peer = participantsByRoom[room.id]?.[0];
      if (peer) {
        return peer;
      }
    }
    return undefined;
  }, [directRooms, participantsByRoom]);

  const resolveLabel = useCallback(
    (room: Room) => resolveRoomLabel(room, participantsByRoom, roomNameKeys, t),
    [participantsByRoom, roomNameKeys, t],
  );

  const previewLabel = t('directCall.action.previewIncoming');

  return (
    <>
      <RoomGroup
        title={t('workspace.sidebar.sectionPublic')}
        rooms={publicRooms}
        activeRoomId={activeRoomId}
        participantsByRoom={participantsByRoom}
        resolveLabel={resolveLabel}
        onSelectRoom={onSelectRoom}
      />
      <RoomGroup
        title={t('workspace.sidebar.sectionPrivate')}
        rooms={privateRooms}
        activeRoomId={activeRoomId}
        participantsByRoom={participantsByRoom}
        resolveLabel={resolveLabel}
        onSelectRoom={onSelectRoom}
      />
      <RoomGroup
        title={t('workspace.sidebar.sectionDirect')}
        headerAction={
          firstDirectPeer && onPreviewIncomingCall ? (
            <Tooltip content={previewLabel}>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                pill
                iconOnly
                className="lc-room-group__action"
                aria-label={previewLabel}
                onClick={() => onPreviewIncomingCall(firstDirectPeer)}
              >
                <PhoneIncoming size={12} aria-hidden="true" />
              </Button>
            </Tooltip>
          ) : null
        }
        rooms={directRooms}
        activeRoomId={activeRoomId}
        participantsByRoom={participantsByRoom}
        resolveLabel={resolveLabel}
        onSelectRoom={onSelectRoom}
        onStartDirectCall={onStartDirectCall}
      />
    </>
  );
}
