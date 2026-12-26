import type { ChatMessage } from '@domain/entities/ChatMessage';
import type { PinnedNote } from '@domain/entities/PinnedNote';

/*
 * M1 mock data (mockup 02). Message bodies are user content, so they are not translated.
 * Timestamps have no timezone suffix so they render with the same clock time everywhere.
 */

export const chatMessagesByRoom: Readonly<Record<string, readonly ChatMessage[]>> = {
  'sprint-review-stage': [
    {
      id: 'msg-1',
      roomId: 'sprint-review-stage',
      authorId: 'ahmet-yilmaz',
      authorName: 'Ahmet Yılmaz',
      body: 'Kodun son halini pushladım, canlıda test edebiliriz.',
      sentAt: '2026-12-24T14:32:00',
    },
    {
      id: 'msg-2',
      roomId: 'sprint-review-stage',
      authorId: 'elif-kaya',
      authorName: 'Elif Kaya',
      body: 'SFU gecikmesi 18ms harika görünüyor 🚀',
      sentAt: '2026-12-24T14:33:00',
    },
    {
      id: 'msg-3',
      roomId: 'sprint-review-stage',
      authorId: 'can-demir',
      authorName: 'Can Demir',
      body: 'Paylaşılan ekrandaki terminal hatasını düzelttim.',
      sentAt: '2026-12-24T14:35:00',
    },
    {
      id: 'msg-4',
      roomId: 'sprint-review-stage',
      authorId: 'selin-arslan',
      authorName: 'Selin Arslan',
      body: 'Yayındayım, sesler net geliyor.',
      sentAt: '2026-12-24T14:36:00',
    },
  ],
  'direct-murat-sahin': [
    {
      id: 'msg-5',
      roomId: 'direct-murat-sahin',
      authorId: 'murat-sahin',
      authorName: 'Murat Şahin',
      body: 'Toplantıdan sonra kısa bir görüşme yapabilir miyiz?',
      sentAt: '2026-12-24T13:10:00',
    },
  ],
};

export const pinnedNotesByRoom: Readonly<Record<string, readonly PinnedNote[]>> = {
  'sprint-review-stage': [
    {
      id: 'note-1',
      roomId: 'sprint-review-stage',
      items: ['LiveKit SFU gecikme hedefi < 25ms', 'Simulcast 1080p60 testi onaylandı'],
    },
  ],
};
