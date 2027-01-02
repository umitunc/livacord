import { useCallback } from 'react';
import { Alert, Button } from 'truncgil-uxigl/core';
import type { Participant } from '@domain/entities/Participant';
import { readEnvLiveKitUrl } from '@infrastructure/livekit/livekitConfig';
import { WorkspaceShell } from '@presentation/components/layout/WorkspaceShell';
import { ChatDrawer } from '@presentation/features/chat/components/ChatDrawer';
import { MessageComposer } from '@presentation/features/chat/components/MessageComposer';
import { useRoomChat } from '@presentation/features/chat/hooks/useRoomChat';
import { ModerationMenu } from '@presentation/features/moderation/components/ModerationMenu';
import { RoomAccessModals } from '@presentation/features/moderation/components/RoomAccessModals';
import { CallStage } from '@presentation/features/workspace/components/CallStage';
import { DirectCallModal } from '@presentation/features/workspace/components/DirectCallModal';
import { IncomingCallBanner } from '@presentation/features/workspace/components/IncomingCallBanner';
import { LiveKitRoomBoundary } from '@presentation/features/workspace/components/LiveKitRoomBoundary';
import { MediaControlBar } from '@presentation/features/workspace/components/MediaControlBar';
import { RoomSidebar } from '@presentation/features/workspace/components/RoomSidebar';
import { RoomSidebarHeader } from '@presentation/features/workspace/components/RoomSidebarHeader';
import { SidebarUserBar } from '@presentation/features/workspace/components/SidebarUserBar';
import { WorkspaceHeader } from '@presentation/features/workspace/components/WorkspaceHeader';
import { WorkspaceRail } from '@presentation/features/workspace/components/WorkspaceRail';
import { useWorkspaceController } from '@presentation/features/workspace/hooks/useWorkspaceController';
import { workspaceFixtures } from '@presentation/features/workspace/mocks/workspaceFixtures';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { useWorkspaceContext } from '@presentation/hooks/useWorkspaceContext';

export function WorkspacePage() {
  const { t } = useTranslation();
  const context = useWorkspaceContext();
  const {
    state, moderation, roomAccess, directCall, activeRoom, activeRoomMembers,
    participantsByRoom, activeParticipants, roomLabel, activeRoomKind, isCallRoom,
    isActiveRoomLocked, isSpotlight, handleCreateRoom, handleSelectRoom,
    handleSubmitCreateRoom, handleSelectDevice, handleLeave,
  } = useWorkspaceController();

  const { toggleMuteParticipant, disableParticipantCamera, removeParticipant, toggleLockRoom } = moderation;
  const livekitUrl = context.livekitUrl ?? readEnvLiveKitUrl();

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
    [disableParticipantCamera, isActiveRoomLocked, removeParticipant, state.activeRoomId, toggleLockRoom, toggleMuteParticipant],
  );

  const chat = useRoomChat(isCallRoom ? state.activeRoomId : null, workspaceFixtures.localUser);

  return (
    <LiveKitRoomBoundary
      activeRoomId={state.activeRoomId}
      roomKind={activeRoomKind}
      serverUrl={livekitUrl}
      token={context.livekitToken}
      onDisconnected={context.onRoomDisconnected}
      onConnectionError={context.onConnectionError}
    >
      {(liveMedia) => {
        const stageParticipants = liveMedia ? liveMedia.participants : activeParticipants;
        const stageShares = liveMedia ? liveMedia.screenShares : state.screenShares;
        const hasSpotlight = liveMedia ? stageShares.length > 0 : isSpotlight;
        const onSwitchDevice = liveMedia
          ? (category: Parameters<typeof handleSelectDevice>[0], deviceId: string) => {
              liveMedia.switchDevice(category, deviceId);
              handleSelectDevice(category, deviceId);
            }
          : handleSelectDevice;

        return (
          <>
            <WorkspaceShell
              rail={<WorkspaceRail />}
              sidebarHeader={<RoomSidebarHeader onCreateRoom={handleCreateRoom} />}
              sidebar={
                <RoomSidebar
                  rooms={roomAccess.rooms}
                  activeRoomId={state.activeRoomId}
                  participantsByRoom={participantsByRoom}
                  roomNameKeys={workspaceFixtures.roomNameKeys}
                  onSelectRoom={handleSelectRoom}
                  onStartDirectCall={directCall.startDirectCall}
                  onPreviewIncomingCall={directCall.previewIncomingCall}
                />
              }
              sidebarFooter={<SidebarUserBar localUser={workspaceFixtures.localUser} isMuted={liveMedia ? !liveMedia.isMicOn : !state.isMicOn} />}
              header={
                <WorkspaceHeader
                  roomLabel={roomLabel}
                  roomKind={activeRoomKind}
                  participantCount={stageParticipants.length}
                  isSpotlight={hasSpotlight}
                  isRoomLocked={isActiveRoomLocked}
                  connectionPhase={liveMedia?.phase}
                  memberCount={activeRoom ? activeRoomMembers.length : undefined}
                  onOpenMembers={activeRoom ? roomAccess.openMembersModal : undefined}
                />
              }
              stage={
                <>
                  {liveMedia?.phase === 'error' ? (
                    <div className="lc-lk-error">
                      <Alert
                        tone="danger"
                        variant="tonal"
                        title={t('livekit.error.title')}
                        description={liveMedia.errorMessage ?? t('livekit.error.description')}
                        action={
                          <Button type="button" size="xs" variant="outlined" onClick={liveMedia.retryConnection}>
                            {t('livekit.error.retry')}
                          </Button>
                        }
                      />
                    </div>
                  ) : null}
                  <CallStage
                    activeRoomId={state.activeRoomId}
                    activeRoomKind={activeRoomKind}
                    participants={stageParticipants}
                    screenShares={stageShares}
                    localUserId={workspaceFixtures.localUser.id}
                    onStartDirectCall={directCall.startDirectCall}
                    renderModerationControl={renderModerationControl}
                    renderScreenShareMedia={liveMedia?.renderScreenShareMedia}
                    renderParticipantMedia={liveMedia?.renderParticipantMedia}
                  />
                </>
              }
              controlBar={
                isCallRoom ? (
                  <MediaControlBar
                    isMicOn={liveMedia ? liveMedia.isMicOn : state.isMicOn}
                    isCameraOn={liveMedia ? liveMedia.isCameraOn : state.isCameraOn}
                    isScreenSharing={liveMedia ? liveMedia.isScreenSharing : state.isScreenSharing}
                    canShareScreen={isCallRoom}
                    isDrawerOpen={state.isDrawerOpen}
                    devices={workspaceFixtures.devices}
                    selectedDevices={state.selectedDevices}
                    onToggleMic={liveMedia ? liveMedia.toggleMic : state.toggleMic}
                    onToggleCamera={liveMedia ? liveMedia.toggleCamera : state.toggleCamera}
                    onToggleScreenShare={liveMedia ? liveMedia.toggleScreenShare : state.toggleScreenShare}
                    onSelectDevice={onSwitchDevice}
                    onToggleDrawer={state.toggleDrawer}
                    onLeave={handleLeave}
                  />
                ) : undefined
              }
              drawerHeader={isCallRoom ? <strong className="lc-drawer-title">{t('workspace.drawer.title')}</strong> : undefined}
              drawer={isCallRoom ? <ChatDrawer key={state.activeRoomId} messages={chat.messages} pinnedNotes={chat.pinnedNotes} currentUserId={workspaceFixtures.localUser.id} /> : undefined}
              drawerFooter={isCallRoom ? <MessageComposer key={state.activeRoomId} onSend={chat.sendMessage} onPin={chat.pinNote} /> : undefined}
              isDrawerOpen={state.isDrawerOpen}
              onToggleDrawer={isCallRoom ? state.toggleDrawer : undefined}
              isMobileSidebarOpen={state.isMobileSidebarOpen}
              onMobileSidebarOpenChange={state.setMobileSidebarOpen}
            />
            <DirectCallModal session={directCall.activeCall} isMicOn={directCall.isCallMicOn} isCameraOn={directCall.isCallCameraOn} elapsedSeconds={directCall.elapsedSeconds} onToggleMic={directCall.toggleCallMic} onToggleCamera={directCall.toggleCallCamera} onSimulateAnswer={directCall.simulateAnswer} onEndCall={directCall.endDirectCall} />
            <IncomingCallBanner session={directCall.incomingCall} onAccept={directCall.acceptIncomingCall} onDecline={directCall.declineIncomingCall} />
            <RoomAccessModals activeRoom={activeRoom} roomLabel={roomLabel} members={activeRoomMembers} isCreateRoomOpen={roomAccess.isCreateRoomOpen} isMembersModalOpen={roomAccess.isMembersModalOpen} onCloseCreateRoom={roomAccess.closeCreateRoom} onCloseMembersModal={roomAccess.closeMembersModal} onCreateRoom={handleSubmitCreateRoom} onAddMember={roomAccess.handleAddMember} onChangeMemberRole={roomAccess.handleChangeMemberRole} onRemoveMember={roomAccess.handleRemoveMember} />
          </>
        );
      }}
    </LiveKitRoomBoundary>
  );
}
