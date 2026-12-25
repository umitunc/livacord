import { useCallback } from 'react';
import { Send } from 'lucide-react';
import type { Participant } from '@domain/entities/Participant';
import { WorkspaceShell } from '@presentation/components/layout/WorkspaceShell';
import { ModerationMenu } from '@presentation/features/moderation/components/ModerationMenu';
import { CallStage } from '@presentation/features/workspace/components/CallStage';
import { DirectCallModal } from '@presentation/features/workspace/components/DirectCallModal';
import { IncomingCallBanner } from '@presentation/features/workspace/components/IncomingCallBanner';
import { MediaControlBar } from '@presentation/features/workspace/components/MediaControlBar';
import { RoomSidebar } from '@presentation/features/workspace/components/RoomSidebar';
import { RoomSidebarHeader } from '@presentation/features/workspace/components/RoomSidebarHeader';
import { SidebarUserBar } from '@presentation/features/workspace/components/SidebarUserBar';
import { WorkspaceDrawerPlaceholder } from '@presentation/features/workspace/components/WorkspaceDrawerPlaceholder';
import { WorkspaceHeader } from '@presentation/features/workspace/components/WorkspaceHeader';
import { WorkspaceRail } from '@presentation/features/workspace/components/WorkspaceRail';
import { useWorkspaceController } from '@presentation/features/workspace/hooks/useWorkspaceController';
import { workspaceFixtures } from '@presentation/features/workspace/mocks/workspaceFixtures';
import { useTranslation } from '@presentation/hooks/useTranslation';

export function WorkspacePage() {
  const { t } = useTranslation();
  const {
    state,
    moderation,
    directCall,
    participantsByRoom,
    activeParticipants,
    roomLabel,
    activeRoomKind,
    isCallRoom,
    isActiveRoomLocked,
    isSpotlight,
    handleCreateRoom,
    handleSelectDevice,
    handleLeave,
  } = useWorkspaceController();

  const {
    toggleMuteParticipant,
    disableParticipantCamera,
    removeParticipant,
    toggleLockRoom,
  } = moderation;

  const renderModerationControl = useCallback(
    (participant: Participant) => (
      <ModerationMenu
        actor={workspaceFixtures.localUser}
        participant={participant}
        isRoomLocked={isActiveRoomLocked}
        onToggleMute={(target) => toggleMuteParticipant(state.activeRoomId, target)}
        onDisableCamera={(target) => disableParticipantCamera(state.activeRoomId, target)}
        onRemoveParticipant={(target) => removeParticipant(state.activeRoomId, target)}
        onToggleLockRoom={() => toggleLockRoom(state.activeRoomId)}
      />
    ),
    [
      disableParticipantCamera,
      isActiveRoomLocked,
      removeParticipant,
      state.activeRoomId,
      toggleLockRoom,
      toggleMuteParticipant,
    ],
  );

  return (
    <>
      <WorkspaceShell
        rail={<WorkspaceRail />}
        sidebarHeader={<RoomSidebarHeader onCreateRoom={handleCreateRoom} />}
        sidebar={
          <RoomSidebar
            rooms={workspaceFixtures.rooms}
            activeRoomId={state.activeRoomId}
            participantsByRoom={participantsByRoom}
            roomNameKeys={workspaceFixtures.roomNameKeys}
            onSelectRoom={state.selectRoom}
            onStartDirectCall={directCall.startDirectCall}
            onPreviewIncomingCall={directCall.previewIncomingCall}
          />
        }
        sidebarFooter={
          <SidebarUserBar localUser={workspaceFixtures.localUser} isMuted={!state.isMicOn} />
        }
        header={
          <WorkspaceHeader
            roomLabel={roomLabel}
            roomKind={activeRoomKind}
            participantCount={activeParticipants.length}
            isSpotlight={isSpotlight}
            isRoomLocked={isActiveRoomLocked}
          />
        }
        stage={
          <CallStage
            activeRoomId={state.activeRoomId}
            activeRoomKind={activeRoomKind}
            participants={activeParticipants}
            screenShares={state.screenShares}
            localUserId={workspaceFixtures.localUser.id}
            onStartDirectCall={directCall.startDirectCall}
            renderModerationControl={renderModerationControl}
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
          isCallRoom ? (
            <strong className="lc-drawer-title">{t('workspace.drawer.title')}</strong>
          ) : undefined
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

      <DirectCallModal
        session={directCall.activeCall}
        isMicOn={directCall.isCallMicOn}
        isCameraOn={directCall.isCallCameraOn}
        elapsedSeconds={directCall.elapsedSeconds}
        onToggleMic={directCall.toggleCallMic}
        onToggleCamera={directCall.toggleCallCamera}
        onSimulateAnswer={directCall.simulateAnswer}
        onEndCall={directCall.endDirectCall}
      />

      <IncomingCallBanner
        session={directCall.incomingCall}
        onAccept={directCall.acceptIncomingCall}
        onDecline={directCall.declineIncomingCall}
      />
    </>
  );
}
