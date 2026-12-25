import { useCallback, useMemo } from 'react';
import { Send } from 'lucide-react';
import { useToast } from 'truncgil-uxigl/core';
import type { CreateRoomInput } from '@domain/entities/RoomMember';
import { WorkspaceShell } from '@presentation/components/layout/WorkspaceShell';
import { RoomModerationModals } from '@presentation/features/moderation/components/RoomModerationModals';
import { useRoomModeration } from '@presentation/features/moderation/hooks/useRoomModeration';
import { CallStage } from '@presentation/features/workspace/components/CallStage';
import { MediaControlBar } from '@presentation/features/workspace/components/MediaControlBar';
import { RoomSidebar } from '@presentation/features/workspace/components/RoomSidebar';
import { RoomSidebarHeader } from '@presentation/features/workspace/components/RoomSidebarHeader';
import { SidebarUserBar } from '@presentation/features/workspace/components/SidebarUserBar';
import { WorkspaceDrawerPlaceholder } from '@presentation/features/workspace/components/WorkspaceDrawerPlaceholder';
import { WorkspaceHeader } from '@presentation/features/workspace/components/WorkspaceHeader';
import { WorkspaceRail } from '@presentation/features/workspace/components/WorkspaceRail';
import { useScreenShareSpotlight } from '@presentation/features/workspace/hooks/useScreenShareSpotlight';
import { useWorkspaceMockState } from '@presentation/features/workspace/hooks/useWorkspaceMockState';
import { workspaceFixtures } from '@presentation/features/workspace/mocks/workspaceFixtures';
import { resolveRoomLabel } from '@presentation/features/workspace/utils/resolveRoomLabel';
import type { DeviceCategory } from '@presentation/features/workspace/workspaceTypes';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { APP_ROUTE_HASHES } from '@presentation/routing/appRoutes';

export function WorkspacePage() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const moderation = useRoomModeration();
  const state = useWorkspaceMockState(moderation.rooms);
  const { selectDevice, selectRoom, leaveRoom } = state;
  const { rooms, checkRoomAccess, handleCreateRoom } = moderation;

  const activeRoom = useMemo(
    () => rooms.find((room) => room.id === state.activeRoomId),
    [rooms, state.activeRoomId],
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
  const activeRoomMembers = moderation.getRoomMembers(state.activeRoomId);
  const isCallRoom = activeRoom !== undefined && activeRoom.kind !== 'text';
  const spotlight = useScreenShareSpotlight(state.screenShares, state.activeParticipants);
  const isSpotlight = isCallRoom && spotlight.isSpotlight;

  const handleSelectRoom = useCallback(
    (roomId: string) => {
      const targetRoom = rooms.find((room) => room.id === roomId);
      if (targetRoom && !checkRoomAccess(targetRoom)) {
        const targetLabel = resolveRoomLabel(
          targetRoom,
          workspaceFixtures.participantsByRoom,
          workspaceFixtures.roomNameKeys,
          t,
        );
        window.location.hash = `${APP_ROUTE_HASHES.forbidden}?room=${encodeURIComponent(targetLabel)}`;
        return;
      }
      selectRoom(roomId);
    },
    [checkRoomAccess, rooms, selectRoom, t],
  );

  const handleSubmitCreateRoom = useCallback(
    (input: CreateRoomInput) => {
      const created = handleCreateRoom(input);
      selectRoom(created.id);
    },
    [handleCreateRoom, selectRoom],
  );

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
    <>
      <WorkspaceShell
        rail={<WorkspaceRail />}
        sidebarHeader={<RoomSidebarHeader onCreateRoom={moderation.openCreateRoom} />}
        sidebar={
          <RoomSidebar
            rooms={rooms}
            activeRoomId={state.activeRoomId}
            participantsByRoom={workspaceFixtures.participantsByRoom}
            roomNameKeys={workspaceFixtures.roomNameKeys}
            onSelectRoom={handleSelectRoom}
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
            memberCount={activeRoom ? activeRoomMembers.length : undefined}
            onOpenMembers={activeRoom ? moderation.openMembersModal : undefined}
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
              canShareScreen={isCallRoom}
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
          isCallRoom ? <strong className="lc-drawer-title">{t('workspace.drawer.title')}</strong> : undefined
        }
        drawer={isCallRoom ? <WorkspaceDrawerPlaceholder /> : undefined}
        drawerFooter={
          isCallRoom ? (
            <div className="lc-composer-placeholder" aria-hidden="true">
              <span>{t('workspace.drawer.composerPlaceholder')}</span>
              <Send size={15} />
            </div>
          ) : undefined
        }
        isDrawerOpen={state.isDrawerOpen}
        onToggleDrawer={isCallRoom ? state.toggleDrawer : undefined}
        isMobileSidebarOpen={state.isMobileSidebarOpen}
        onMobileSidebarOpenChange={state.setMobileSidebarOpen}
      />

      <RoomModerationModals
        activeRoom={activeRoom}
        roomLabel={roomLabel}
        members={activeRoomMembers}
        isCreateRoomOpen={moderation.isCreateRoomOpen}
        isMembersModalOpen={moderation.isMembersModalOpen}
        onCloseCreateRoom={moderation.closeCreateRoom}
        onCloseMembersModal={moderation.closeMembersModal}
        onCreateRoom={handleSubmitCreateRoom}
        onAddMember={moderation.handleAddMember}
        onChangeMemberRole={moderation.handleChangeMemberRole}
        onRemoveMember={moderation.handleRemoveMember}
      />
    </>
  );
}
