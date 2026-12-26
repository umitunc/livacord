import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { WorkspaceProvider } from '@presentation/providers/WorkspaceProvider';

// Tells React that updates are wrapped in act(), so effects flush before assertions.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

export interface TestRoot {
  readonly container: HTMLDivElement;
  readonly render: (ui: ReactNode) => void;
  readonly unmount: () => void;
}

/** Minimal render helper built on react-dom, so no extra testing dependency is needed. */
export function createTestRoot(): TestRoot {
  const container = document.createElement('div');
  document.body.append(container);
  let root: Root | null = createRoot(container);

  return {
    container,
    render: (ui) => {
      act(() => root?.render(<WorkspaceProvider defaultLocale="tr">{ui}</WorkspaceProvider>));
    },
    unmount: () => {
      act(() => root?.unmount());
      root = null;
      container.remove();
    },
  };
}

export interface RenderedHook<P, T> {
  readonly current: () => T;
  readonly rerender: (props: P) => void;
  readonly root: TestRoot;
}

/**
 * Renders a hook inside a probe component. `rerender` passes new props to the same
 * component instance, so hook state survives, just like a real re-render.
 */
export function renderHook<P, T>(useHook: (props: P) => T, initialProps: P): RenderedHook<P, T> {
  let latest: T | undefined;
  function HookProbe({ hookProps }: { readonly hookProps: P }) {
    latest = useHook(hookProps);
    return null;
  }
  const root = createTestRoot();
  const rerender = (props: P) => root.render(<HookProbe hookProps={props} />);
  rerender(initialProps);
  return { current: () => latest as T, rerender, root };
}
