import { useCallback, useMemo } from 'react';
import { useToast } from 'truncgil-uxigl/core';
import { WorkspaceShell } from '@presentation/components/layout/WorkspaceShell';
import { ChatDrawer } from '@presentation/features/chat/components/ChatDrawer';
import { MessageComposer } from '@presentation/features/chat/components/MessageComposer';
import { useRoomChat } from '@presentation/features/chat/hooks/useRoomChat';
import { CallStage } from '@presentation/features/workspace/components/CallStage';
import { MediaControlBar } from '@presentation/features/workspace/components/MediaControlBar';
import { RoomSidebar } from '@presentation/features/workspace/components/RoomSidebar';
import { RoomSidebarHeader } from '@presentation/features/workspace/components/RoomSidebarHeader';
import { SidebarUserBar } from '@presentation/features/workspace/components/SidebarUserBar';
import { WorkspaceHeader } from '@presentation/features/workspace/components/WorkspaceHeader';
import { WorkspaceRail } from '@presentation/features/workspace/components/WorkspaceRail';
import { useScreenShareSpotlight } from '@presentation/features/workspace/hooks/useScreenShareSpotlight';
import { useWorkspaceMockState } from '@presentation/features/workspace/hooks/useWorkspaceMockState';
import { workspaceFixtures } from '@presentation/features/workspace/mocks/workspaceFixtures';
import { resolveRoomLabel } from '@presentation/features/workspace/utils/resolveRoomLabel';
import type { DeviceCategory } from '@presentation/features/workspace/workspaceTypes';
import { useTranslation } from '@presentation/hooks/useTranslation';

export function WorkspacePage() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const state = useWorkspaceMockState();
  const { selectDevice, leaveRoom } = state;

  const activeRoom = useMemo(
    () => workspaceFixtures.rooms.find((room) => room.id === state.activeRoomId),
    [state.activeRoomId],
  );

  const roomLabel = activeRoom
    ? resolveRoomLabel(
        activeRoom,
        workspaceFixtures.participantsByRoom,
        workspaceFixtures.roomNameKeys,
        t,
      )
    : undefined;

  const activeRoomKind = activeRoom?.kind ?? null;
  const isCallRoom = activeRoom !== undefined && activeRoom.kind !== 'text';
  const canShareScreen = isCallRoom;
  const spotlight = useScreenShareSpotlight(state.screenShares, state.activeParticipants);
  const isSpotlight = isCallRoom && spotlight.isSpotlight;
  const chat = useRoomChat(isCallRoom ? state.activeRoomId : null, workspaceFixtures.localUser);

  const handleCreateRoom = useCallback(() => {
    notify({
      title: t('workspace.toast.newRoomTitle'),
      description: t('workspace.toast.newRoomMessage'),
      tone: 'info',
    });
  }, [notify, t]);

  const handleSelectDevice = useCallback(
    (category: DeviceCategory, deviceId: string) => {
      selectDevice(category, deviceId);
      const device = workspaceFixtures.devices[category].find((item) => item.id === deviceId);
      if (device) {
        notify({
          title: t('workspace.toast.deviceChangedTitle'),
          description: t('workspace.toast.deviceChanged', { device: device.label }),
          tone: 'info',
        });
      }
    },
    [notify, selectDevice, t],
  );

  const handleLeave = useCallback(() => {
    leaveRoom();
    notify({
      title: t('workspace.toast.leftTitle'),
      description: t('workspace.toast.leftMessage'),
      tone: 'success',
    });
  }, [notify, leaveRoom, t]);

  return (
    <WorkspaceShell
      rail={<WorkspaceRail />}
      sidebarHeader={<RoomSidebarHeader onCreateRoom={handleCreateRoom} />}
      sidebar={
        <RoomSidebar
          rooms={workspaceFixtures.rooms}
          activeRoomId={state.activeRoomId}
          participantsByRoom={workspaceFixtures.participantsByRoom}
          roomNameKeys={workspaceFixtures.roomNameKeys}
          onSelectRoom={state.selectRoom}
        />
      }
      sidebarFooter={
        <SidebarUserBar localUser={workspaceFixtures.localUser} isMuted={!state.isMicOn} />
      }
      header={
        <WorkspaceHeader
          roomLabel={roomLabel}
          roomKind={activeRoomKind}
          participantCount={state.activeParticipants.length}
          isSpotlight={isSpotlight}
        />
      }
      stage={
        <CallStage
          activeRoomId={state.activeRoomId}
          activeRoomKind={activeRoomKind}
          participants={state.activeParticipants}
          screenShares={state.screenShares}
        />
      }
      controlBar={
        isCallRoom ? (
          <MediaControlBar
            isMicOn={state.isMicOn}
            isCameraOn={state.isCameraOn}
            isScreenSharing={state.isScreenSharing}
            canShareScreen={canShareScreen}
            isDrawerOpen={state.isDrawerOpen}
            devices={workspaceFixtures.devices}
            selectedDevices={state.selectedDevices}
            onToggleMic={state.toggleMic}
            onToggleCamera={state.toggleCamera}
            onToggleScreenShare={state.toggleScreenShare}
            onSelectDevice={handleSelectDevice}
            onToggleDrawer={state.toggleDrawer}
            onLeave={handleLeave}
          />
        ) : undefined
      }
      drawerHeader={
        isCallRoom ? (
          <strong className="lc-drawer-title">{t('workspace.drawer.title')}</strong>
        ) : undefined
      }
      drawer={
        isCallRoom ? (
          <ChatDrawer
            key={state.activeRoomId}
            messages={chat.messages}
            pinnedNotes={chat.pinnedNotes}
            currentUserId={workspaceFixtures.localUser.id}
          />
        ) : undefined
      }
      drawerFooter={
        isCallRoom ? (
          <MessageComposer
            key={state.activeRoomId}
            onSend={chat.sendMessage}
            onPin={chat.pinNote}
          />
        ) : undefined
      }
      isDrawerOpen={state.isDrawerOpen}
      onToggleDrawer={isCallRoom ? state.toggleDrawer : undefined}
      isMobileSidebarOpen={state.isMobileSidebarOpen}
      onMobileSidebarOpenChange={state.setMobileSidebarOpen}
    />
  );
}
