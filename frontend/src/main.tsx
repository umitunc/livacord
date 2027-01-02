import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'truncgil-uxigl/styles';
import '@presentation/styles/tokens.css';
import '@presentation/styles/base.css';
import '@presentation/styles/layout.css';
import '@presentation/styles/workspace.css';
import '@presentation/styles/room-sidebar.css';
import '@presentation/styles/screen-share.css';
import '@presentation/styles/call-stage.css';
import '@presentation/styles/participant-grid.css';
import '@presentation/styles/moderation-menu.css';
import '@presentation/styles/direct-call.css';
import '@presentation/styles/media-control-bar.css';
import '@presentation/styles/chat-drawer.css';
import '@presentation/styles/auth-hero.css';
import '@presentation/styles/auth-card.css';
import '@presentation/styles/embedded-host.css';
import '@presentation/styles/embedded-host-header.css';
import '@presentation/styles/embedded-sdk.css';
import '@presentation/styles/forbidden-page.css';
import '@presentation/styles/room-access-modals.css';
import '@presentation/styles/room-members-modal.css';
import '@presentation/styles/livekit-media.css';
import '@presentation/styles/mobile.css';
import { WorkspaceProvider } from '@presentation/providers/WorkspaceProvider';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WorkspaceProvider>
      <App />
    </WorkspaceProvider>
  </StrictMode>,
);
