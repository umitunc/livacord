import { useCallback, useEffect, useState } from 'react';
import { useToast } from 'truncgil-uxigl/core';
import type { DirectCallSession } from '@domain/entities/DirectCallSession';
import type { Participant } from '@domain/entities/Participant';
import { useTranslation } from '@presentation/hooks/useTranslation';

export interface DirectCallState {
  readonly activeCall: DirectCallSession | null;
  readonly incomingCall: DirectCallSession | null;
  readonly isCallMicOn: boolean;
  readonly isCallCameraOn: boolean;
  readonly elapsedSeconds: number;
  readonly startDirectCall: (peer: Pick<Participant, 'id' | 'displayName'>) => void;
  readonly simulateAnswer: () => void;
  readonly previewIncomingCall: (peer: Pick<Participant, 'id' | 'displayName'>) => void;
  readonly acceptIncomingCall: () => void;
  readonly declineIncomingCall: () => void;
  readonly endDirectCall: () => void;
  readonly toggleCallMic: () => void;
  readonly toggleCallCamera: () => void;
  readonly resetDirectCalls: () => void;
}

export function useDirectCall(): DirectCallState {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [activeCall, setActiveCall] = useState<DirectCallSession | null>(null);
  const [incomingCall, setIncomingCall] = useState<DirectCallSession | null>(null);
  const [isCallMicOn, setIsCallMicOn] = useState(true);
  const [isCallCameraOn, setIsCallCameraOn] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const isConnected = activeCall?.status === 'connected';

  useEffect(() => {
    if (!isConnected) {
      setElapsedSeconds(0);
      return;
    }

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isConnected]);

  const startDirectCall = useCallback(
    (peer: Pick<Participant, 'id' | 'displayName'>) => {
      const now = Date.now();
      setIncomingCall(null);
      setIsCallMicOn(true);
      setIsCallCameraOn(true);
      setActiveCall({
        id: `p2p-${peer.id}-${now}`,
        peerId: peer.id,
        peerName: peer.displayName,
        direction: 'outgoing',
        status: 'ringing-outgoing',
        startedAt: now,
      });
      notify({
        title: t('directCall.toast.startedTitle'),
        description: t('directCall.toast.startedMessage', { name: peer.displayName }),
        tone: 'info',
      });
    },
    [notify, t],
  );

  const simulateAnswer = useCallback(() => {
    setActiveCall((prev) => {
      if (!prev || prev.status !== 'ringing-outgoing') {
        return prev;
      }
      notify({
        title: t('directCall.toast.connectedTitle'),
        description: t('directCall.toast.connectedMessage', { name: prev.peerName }),
        tone: 'success',
      });
      return {
        ...prev,
        status: 'connected',
        connectedAt: Date.now(),
      };
    });
  }, [notify, t]);

  const previewIncomingCall = useCallback((peer: Pick<Participant, 'id' | 'displayName'>) => {
    const now = Date.now();
    setIncomingCall({
      id: `p2p-in-${peer.id}-${now}`,
      peerId: peer.id,
      peerName: peer.displayName,
      direction: 'incoming',
      status: 'ringing-incoming',
      startedAt: now,
    });
  }, []);

  const acceptIncomingCall = useCallback(() => {
    if (!incomingCall) {
      return;
    }
    const accepted: DirectCallSession = {
      ...incomingCall,
      status: 'connected',
      connectedAt: Date.now(),
    };
    setIncomingCall(null);
    setIsCallMicOn(true);
    setIsCallCameraOn(true);
    setActiveCall(accepted);
    notify({
      title: t('directCall.toast.connectedTitle'),
      description: t('directCall.toast.connectedMessage', { name: accepted.peerName }),
      tone: 'success',
    });
  }, [incomingCall, notify, t]);

  const declineIncomingCall = useCallback(() => {
    if (!incomingCall) {
      return;
    }
    const callerName = incomingCall.peerName;
    setIncomingCall(null);
    notify({
      title: t('directCall.toast.declinedTitle'),
      description: t('directCall.toast.declinedMessage', { name: callerName }),
      tone: 'info',
    });
  }, [incomingCall, notify, t]);

  const endDirectCall = useCallback(() => {
    if (!activeCall) {
      return;
    }
    const peerName = activeCall.peerName;
    setActiveCall(null);
    setIsCallMicOn(true);
    setIsCallCameraOn(true);
    notify({
      title: t('directCall.toast.endedTitle'),
      description: t('directCall.toast.endedMessage', { name: peerName }),
      tone: 'info',
    });
  }, [activeCall, notify, t]);

  const toggleCallMic = useCallback(() => setIsCallMicOn((prev) => !prev), []);
  const toggleCallCamera = useCallback(() => setIsCallCameraOn((prev) => !prev), []);

  const resetDirectCalls = useCallback(() => {
    setActiveCall(null);
    setIncomingCall(null);
    setIsCallMicOn(true);
    setIsCallCameraOn(true);
  }, []);

  return {
    activeCall,
    incomingCall,
    isCallMicOn,
    isCallCameraOn,
    elapsedSeconds,
    startDirectCall,
    simulateAnswer,
    previewIncomingCall,
    acceptIncomingCall,
    declineIncomingCall,
    endDirectCall,
    toggleCallMic,
    toggleCallCamera,
    resetDirectCalls,
  };
}
