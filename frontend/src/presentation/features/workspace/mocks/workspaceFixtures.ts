import type { Participant } from '@domain/entities/Participant';
import type { WorkspaceFixtures } from '../workspaceTypes';

const ahmetYilmaz: Participant = {
  id: 'ahmet-yilmaz',
  displayName: 'Ahmet Yılmaz',
  presence: 'online',
  isSpeaking: true,
  isMuted: false,
  isAdmin: false,
  hasVideo: true,
};

const elifKaya: Participant = {
  id: 'elif-kaya',
  displayName: 'Elif Kaya',
  presence: 'online',
  isSpeaking: false,
  isMuted: false,
  isAdmin: true,
  hasVideo: true,
};

const canDemir: Participant = {
  id: 'can-demir',
  displayName: 'Can Demir',
  presence: 'online',
  isSpeaking: true,
  isMuted: false,
  isAdmin: false,
  hasVideo: false,
};

const selinArslan: Participant = {
  id: 'selin-arslan',
  displayName: 'Selin Arslan',
  presence: 'away',
  isSpeaking: false,
  isMuted: true,
  isAdmin: false,
  hasVideo: true,
};

const burakYilmaz: Participant = {
  id: 'burak-yilmaz',
  displayName: 'Burak Yılmaz',
  presence: 'online',
  isSpeaking: false,
  isMuted: false,
  isAdmin: false,
  hasVideo: true,
};

const denizKaya: Participant = {
  id: 'deniz-kaya',
  displayName: 'Deniz Kaya',
  presence: 'busy',
  isSpeaking: false,
  isMuted: true,
  isAdmin: false,
  hasVideo: false,
};

const muratSahin: Participant = {
  id: 'murat-sahin',
  displayName: 'Murat Şahin',
  presence: 'online',
  isSpeaking: false,
  isMuted: false,
  isAdmin: false,
  hasVideo: false,
};

const zeynepDemir: Participant = {
  id: 'zeynep-demir',
  displayName: 'Zeynep Demir',
  presence: 'online',
  isSpeaking: false,
  isMuted: false,
  isAdmin: false,
  hasVideo: false,
};

export const workspaceFixtures: WorkspaceFixtures = {
  defaultRoomId: 'sprint-review-stage',
  rooms: [
    { id: 'sprint-review-stage', kind: 'voice', visibility: 'public' },
    { id: 'general-chat', kind: 'text', visibility: 'public' },
    { id: 'architecture-review', kind: 'text', visibility: 'private' },
    { id: 'board-room', kind: 'text', visibility: 'private' },
    { id: 'direct-murat-sahin', kind: 'p2p', visibility: 'private' },
    { id: 'direct-zeynep-demir', kind: 'p2p', visibility: 'private' },
  ],
  roomNameKeys: {
    'sprint-review-stage': 'workspace.room.sprintReviewStage',
    'general-chat': 'workspace.room.generalChat',
    'architecture-review': 'workspace.room.architectureReview',
    'board-room': 'workspace.room.boardRoom',
  },
  participantsByRoom: {
    'sprint-review-stage': [
      ahmetYilmaz,
      elifKaya,
      canDemir,
      selinArslan,
      burakYilmaz,
      denizKaya,
    ],
    'general-chat': [ahmetYilmaz, elifKaya, canDemir],
    'architecture-review': [elifKaya, selinArslan],
    'board-room': [selinArslan],
    'direct-murat-sahin': [muratSahin],
    'direct-zeynep-demir': [zeynepDemir],
  },
  localUser: {
    id: 'kerem-celik',
    displayName: 'Kerem Çelik',
    presence: 'online',
    isSpeaking: false,
    isMuted: false,
    isAdmin: true,
    hasVideo: false,
    tag: '#0024',
  },
  devices: {
    microphones: [
      { id: 'mic-built-in', label: 'MacBook Pro Microphone' },
      { id: 'mic-usb', label: 'USB Studio Microphone' },
    ],
    cameras: [
      { id: 'cam-built-in', label: 'FaceTime HD Camera' },
      { id: 'cam-brio', label: 'Logitech BRIO 4K' },
    ],
    speakers: [
      { id: 'spk-built-in', label: 'MacBook Pro Speakers' },
      { id: 'spk-airpods', label: 'AirPods Pro' },
    ],
  },
  selectedDevices: {
    microphones: 'mic-built-in',
    cameras: 'cam-built-in',
    speakers: 'spk-built-in',
  },
  screenShare: {
    id: 'share-ahmet-yilmaz',
    participantId: 'ahmet-yilmaz',
    startedAt: 1,
    resolution: '1080p',
    frameRate: 60,
  },
};
