import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_CHAT_MESSAGE_LENGTH } from '@domain/utils/validateChatMessage';
import { MessageComposer } from '@presentation/features/chat/components/MessageComposer';
import type { ChatAction } from '@presentation/features/chat/hooks/useRoomChat';
import { createTestRoot, type TestRoot } from './support/reactTestRoot';

let root: TestRoot | null = null;

afterEach(() => {
  root?.unmount();
  root = null;
});

function renderComposer(
  onSend: ChatAction = vi.fn(() => null),
  onPin: ChatAction = vi.fn(() => null),
) {
  root = createTestRoot();
  root.render(<MessageComposer onSend={onSend} onPin={onPin} />);
  const { container } = root;
  const input = container.querySelector<HTMLInputElement>('input[name="message"]');
  const sendButton = container.querySelector<HTMLButtonElement>('button[type="submit"]');
  const pinButton = container.querySelector<HTMLButtonElement>('button[type="button"]');
  if (!input || !sendButton || !pinButton) {
    throw new Error('Composer did not render its controls');
  }
  return { container, input, sendButton, pinButton, onSend, onPin };
}

/** Sets the value the way a user types it, so React's onChange fires. */
function typeInto(input: HTMLInputElement, value: string) {
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  act(() => {
    setValue?.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function click(button: HTMLButtonElement) {
  act(() => {
    button.click();
  });
}

describe('MessageComposer', () => {
  it('disables both actions while the draft is blank', () => {
    const { input, sendButton, pinButton } = renderComposer();
    expect(sendButton.disabled).toBe(true);
    expect(pinButton.disabled).toBe(true);

    typeInto(input, '   ');
    expect(sendButton.disabled).toBe(true);
  });

  it('sends the draft and clears the input on success', () => {
    const { input, sendButton, onSend } = renderComposer();
    typeInto(input, 'Merhaba ekip');
    expect(sendButton.disabled).toBe(false);

    click(sendButton);

    expect(onSend).toHaveBeenCalledWith('Merhaba ekip');
    expect(input.value).toBe('');
  });

  it('pins the draft instead of sending it', () => {
    const { input, pinButton, onSend, onPin } = renderComposer();
    typeInto(input, 'Demo cuma 14:00');

    click(pinButton);

    expect(onPin).toHaveBeenCalledWith('Demo cuma 14:00');
    expect(onSend).not.toHaveBeenCalled();
    expect(input.value).toBe('');
  });

  it('keeps the draft and shows the length error when the message is too long', () => {
    const tooLong = 'a'.repeat(MAX_CHAT_MESSAGE_LENGTH + 1);
    const rejectAsTooLong = vi.fn(() => 'messageTooLong' as const);
    const { container, input, sendButton } = renderComposer(rejectAsTooLong);
    typeInto(input, tooLong);

    click(sendButton);

    expect(input.value).toBe(tooLong);
    expect(container.textContent).toContain(`${MAX_CHAT_MESSAGE_LENGTH}`);
  });
});
