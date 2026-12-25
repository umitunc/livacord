export const moderationMessagesEn = {
  'forbidden.headerTag': 'RBAC & Security Architecture',
  'forbidden.badge': 'HTTP 403 · FORBIDDEN',
  'forbidden.title': 'You Do Not Have Access to This Private Room',
  'forbidden.description':
    'No JWT token was issued for this room under the backend RBAC policy.',
  'forbidden.roomLabel': 'Requested room: {room}',
  'forbidden.backToWorkspace': 'Return to Authorized Rooms',
  'forbidden.aria.page': 'HTTP 403 forbidden access page',
  'forbidden.aria.mascot': 'Livacord security mascot',
  'moderation.roles.admin': 'Admin',
  'moderation.roles.mentor': 'Mentor',
  'moderation.roles.frontend': 'Frontend',
  'moderation.roles.devops': 'DevOps',
  'moderation.memberRoles.admin': 'Admin',
  'moderation.memberRoles.moderator': 'Moderator',
  'moderation.memberRoles.member': 'Member',
  'moderation.createRoom.title': 'Create New Room',
  'moderation.createRoom.close': 'Close modal',
  'moderation.createRoom.nameLabel': 'Room Name',
  'moderation.createRoom.namePlaceholder': 'architecture-review',
  'moderation.createRoom.typeLabel': 'Room Type',
  'moderation.createRoom.typeVoiceVideo': 'Voice & Video',
  'moderation.createRoom.typeText': 'Text',
  'moderation.createRoom.typeP2p': '1-1 P2P',
  'moderation.createRoom.visibilityLabel': 'Visibility',
  'moderation.createRoom.visibilityPublicTitle': 'Public Room',
  'moderation.createRoom.visibilityPublicDesc': 'Anyone can join',
  'moderation.createRoom.visibilityPrivateTitle': 'Private Room · RBAC',
  'moderation.createRoom.visibilityPrivateDesc': 'Authorized roles only',
  'moderation.createRoom.allowedRolesLabel': 'Authorized Roles',
  'moderation.createRoom.allowedRolesHint':
    'Select at least one role allowed to join this private room.',
  'moderation.createRoom.cancel': 'Cancel',
  'moderation.createRoom.submit': 'Create Room',
  'moderation.createRoom.error.emptyName': 'Room name cannot be empty.',
  'moderation.createRoom.error.nameTooShort':
    'Room name must be at least 2 characters.',
  'moderation.createRoom.error.nameTooLong':
    'Room name must be at most 48 characters.',
  'moderation.createRoom.error.invalidNameFormat':
    'Room name may only contain letters, numbers, spaces, hyphens, and underscores.',
  'moderation.createRoom.error.missingAllowedRoles':
    'Select at least one authorized role for a private room.',
  'moderation.createRoom.toast.createdTitle': 'Room created',
  'moderation.createRoom.toast.createdMessage':
    '{name} has been added to the workspace.',
  'moderation.members.title': 'Room Members',
  'moderation.members.subtitle': '{room} · {count} members',
  'moderation.members.openButton': 'Manage Members',
  'moderation.members.addSectionTitle': 'Add Member',
  'moderation.members.namePlaceholder': 'Full Name',
  'moderation.members.emailPlaceholder': 'member@livacord.dev',
  'moderation.members.roleLabel': 'Role',
  'moderation.members.addButton': 'Add',
  'moderation.members.removeButton': 'Remove',
  'moderation.members.emptyList': 'No members in this room yet.',
  'moderation.members.close': 'Close',
  'moderation.members.lastAdminRemoveBlocked':
    'The last admin in the room cannot be removed.',
  'moderation.members.lastAdminDemoteBlocked':
    'The last admin in the room cannot be demoted.',
  'moderation.members.error.invalidMember':
    'Enter a valid display name and email address.',
  'moderation.members.error.duplicateEmail':
    'A member with this email is already in the room.',
  'moderation.members.toast.addedTitle': 'Member added',
  'moderation.members.toast.addedMessage': '{name} has been added to the room.',
  'moderation.members.toast.removedTitle': 'Member removed',
  'moderation.members.toast.removedMessage':
    '{name} has been removed from the room.',
  'moderation.members.toast.roleUpdatedTitle': 'Role updated',
  'moderation.members.toast.roleUpdatedMessage': 'Updated {name} to {role}.',
} as const;
