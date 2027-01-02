import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EmbeddedPreviewPage } from '@presentation/pages/EmbeddedPreviewPage';
import { HostAuthAdapter, LiveKitWorkspace, WorkspaceProvider } from '../../src/sdk';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let activeRoot: Root | null = null;
let activeContainer: HTMLDivElement | null = null;

function mount(node: React.ReactNode): HTMLDivElement {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  act(() => {
    root.render(node);
  });
  activeRoot = root;
  activeContainer = container;
  return container;
}

afterEach(() => {
  if (activeRoot) {
    act(() => {
      activeRoot?.unmount();
    });
    activeRoot = null;
  }
  activeContainer?.remove();
  activeContainer = null;
});

function createDemoAdapter() {
  return new HostAuthAdapter({
    user: {
      userId: 'host-42',
      displayName: 'Ahmet Yılmaz',
      email: 'ahmet.yilmaz@truncgil.com',
      role: 'intern',
      rbacScope: 'Stajyer & Mentor',
    },
    getAccessToken: async () => 'demo-host-jwt',
  });
}

describe('LiveKitWorkspace SDK', () => {
  it('mounts natively inside WorkspaceProvider without iframes, rail, or duplicate user bar', () => {
    const container = mount(
      <WorkspaceProvider
        livekitUrl="wss://rtc.example.com"
        apiBaseUrl="/api/workspace"
        authAdapter={createDemoAdapter()}
        defaultTheme="dark"
        locale="tr"
      >
        <LiveKitWorkspace theme="auto" />
      </WorkspaceProvider>,
    );

    expect(container.querySelectorAll('iframe')).toHaveLength(0);
    expect(container.querySelector('[data-embedded-sdk="true"]')).not.toBeNull();
    expect(container.querySelector('.lc-shell--embedded[data-embedded="true"]')).not.toBeNull();
    expect(container.querySelector('.lc-shell__rail')).toBeNull();
    expect(container.querySelector('.lc-user-bar')).toBeNull();
    expect(container.textContent).toContain('RBAC: Stajyer & Mentor');
  });

  it('syncs theme="auto" with the host provider and honors explicit theme/locale overrides', () => {
    const container = mount(
      <WorkspaceProvider
        authAdapter={createDemoAdapter()}
        defaultTheme="light"
        locale="en"
      >
        <LiveKitWorkspace theme="auto" />
      </WorkspaceProvider>,
    );

    const sdkRoot = container.querySelector<HTMLElement>('[data-embedded-sdk="true"]');
    expect(sdkRoot?.getAttribute('data-theme')).toBe('light');
    expect(sdkRoot?.style.colorScheme).toBe('light');
    expect(container.textContent).toContain('Participants');

    act(() => {
      activeRoot?.render(
        <WorkspaceProvider
          authAdapter={createDemoAdapter()}
          defaultTheme="light"
          locale="tr"
        >
          <LiveKitWorkspace theme="dark" locale="en" rbacScope="Intern & Mentor" />
        </WorkspaceProvider>,
      );
    });

    const updatedRoot = container.querySelector<HTMLElement>('[data-embedded-sdk="true"]');
    expect(updatedRoot?.getAttribute('data-theme')).toBe('dark');
    expect(updatedRoot?.style.colorScheme).toBe('dark');
    expect(container.textContent).toContain('RBAC: Intern & Mentor');
    expect(container.textContent).toContain('Connected');
  });

  it('renders EmbeddedPreviewPage with Host Portal chrome, Escape drawer close, and zero iframes', () => {
    const onOpenStandalone = vi.fn();
    const container = mount(
      <WorkspaceProvider defaultTheme="dark" defaultLocale="tr">
        <EmbeddedPreviewPage onOpenStandalone={onOpenStandalone} />
      </WorkspaceProvider>,
    );

    expect(container.querySelector('[data-host-portal="true"]')).not.toBeNull();
    expect(container.querySelector('[data-embedded-sdk="true"]')).not.toBeNull();
    expect(container.querySelectorAll('iframe')).toHaveLength(0);
    expect(container.textContent).toContain('Truncgil Stajyer Portalı');
    expect(container.textContent).toContain('Ahmet Yılmaz');

    const menuTrigger = container.querySelector<HTMLButtonElement>(
      '.lc-host-header__menu-trigger button',
    );
    act(() => {
      menuTrigger?.click();
    });
    expect(container.querySelector('.lc-host-sidebar--open')).not.toBeNull();

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(container.querySelector('.lc-host-sidebar--open')).toBeNull();
  });

  it('accepts optional LiveKit URL, token, and lifecycle callbacks with zero iframes', () => {
    const onDisconnected = vi.fn();
    const onConnectionError = vi.fn();

    const container = mount(
      <WorkspaceProvider authAdapter={createDemoAdapter()} defaultTheme="dark" locale="en">
        <LiveKitWorkspace
          theme="auto"
          livekitUrl="wss://rtc.example.com"
          onDisconnected={onDisconnected}
          onConnectionError={onConnectionError}
        />
      </WorkspaceProvider>,
    );

    expect(container.querySelectorAll('iframe')).toHaveLength(0);
    expect(container.querySelector('[data-embedded-sdk="true"]')).not.toBeNull();
    expect(onDisconnected).not.toHaveBeenCalled();
    expect(onConnectionError).not.toHaveBeenCalled();
  });
});
