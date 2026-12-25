import { useCallback, useMemo, useState } from 'react';
import type { Participant } from '@domain/entities/Participant';
import type { Room } from '@domain/entities/Room';
import type { ScreenShareSession } from '@domain/entities/ScreenShareSession';
import { workspaceFixtures } from '../mocks/workspaceFixtures';
import type { DeviceCategory, WorkspaceSelectedDevices } from '../workspaceTypes';

const DESKTOP_DRAWER_BREAKPOINT = 1024;

export interface WorkspaceMockState {
  readonly activeRoomId: string | null;
  readonly activeParticipants: readonly Participant[];
  readonly screenShares: readonly ScreenShareSession[];
  readonly isMicOn: boolean;
  readonly isCameraOn: boolean;
  readonly isScreenSharing: boolean;
  readonly isDrawerOpen: boolean;
  readonly isMobileSidebarOpen: boolean;
  readonly setMobileSidebarOpen: (open: boolean) => void;
  readonly selectedDevices: WorkspaceSelectedDevices;
  readonly selectRoom: (roomId: string) => void;
  readonly toggleMic: () => void;
  readonly toggleCamera: () => void;
  readonly toggleScreenShare: () => void;
  readonly selectDevice: (category: DeviceCategory, deviceId: string) => void;
  readonly toggleDrawer: () => void;
  readonly leaveRoom: () => void;
}

function resolveDesktopDrawerOpen(): boolean {
  return typeof window === 'undefined' || window.innerWidth > DESKTOP_DRAWER_BREAKPOINT;
}

export function useWorkspaceMockState(
  rooms: readonly Room[] = workspaceFixtures.rooms,
): WorkspaceMockState {
  const [activeRoomId, setActiveRoomId] = useState<string | null>(
    workspaceFixtures.defaultRoomId,
  );
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(resolveDesktopDrawerOpen);
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [selectedDevices, setSelectedDevices] = useState<WorkspaceSelectedDevices>(
    workspaceFixtures.selectedDevices,
  );

  const activeRoom = rooms.find((room) => room.id === activeRoomId);
  const activeRoomKind = activeRoom?.kind ?? null;

  const activeParticipants = useMemo<readonly Participant[]>(() => {
    if (!activeRoomId || !activeRoomKind || activeRoomKind === 'text') {
      return [];
    }
    return workspaceFixtures.participantsByRoom[activeRoomId] ?? [];
  }, [activeRoomId, activeRoomKind]);

  const screenShares = useMemo<readonly ScreenShareSession[]>(() => {
    const supportsScreenShare = activeRoomKind !== null && activeRoomKind !== 'text';
    if (!isScreenSharing || !supportsScreenShare || !activeRoomId || activeParticipants.length === 0) {
      return [];
    }

    const presenter =
      activeParticipants.find(
        (participant) => participant.id === workspaceFixtures.screenShare.participantId,
      ) ??
      activeParticipants.find((participant) => participant.isSpeaking) ??
      activeParticipants[0];

    if (!presenter) {
      return [];
    }

    return [
      {
        ...workspaceFixtures.screenShare,
        id: `share-${activeRoomId}-${presenter.id}`,
        participantId: presenter.id,
      },
    ];
  }, [activeParticipants, activeRoomId, activeRoomKind, isScreenSharing]);

  const selectRoom = useCallback(
    (roomId: string) => {
      if (roomId !== activeRoomId) {
        setIsScreenSharing(false);
      }
      setActiveRoomId(roomId);
      setMobileSidebarOpen(false);
    },
    [activeRoomId],
  );

  const toggleMic = useCallback(() => setIsMicOn((prev) => !prev), []);
  const toggleCamera = useCallback(() => setIsCameraOn((prev) => !prev), []);
  const toggleScreenShare = useCallback(() => setIsScreenSharing((prev) => !prev), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  const selectDevice = useCallback((category: DeviceCategory, deviceId: string) => {
    setSelectedDevices((prev) => ({ ...prev, [category]: deviceId }));
  }, []);

  const leaveRoom = useCallback(() => {
    setActiveRoomId(null);
    setIsMicOn(true);
    setIsCameraOn(true);
    setIsScreenSharing(false);
  }, []);

  return {
    activeRoomId,
    activeParticipants,
    screenShares,
    isMicOn,
    isCameraOn,
    isScreenSharing,
    isDrawerOpen,
    isMobileSidebarOpen,
    setMobileSidebarOpen,
    selectedDevices,
    selectRoom,
    toggleMic,
    toggleCamera,
    toggleScreenShare,
    selectDevice,
    toggleDrawer,
    leaveRoom,
  };
}
