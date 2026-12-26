import { describe, expect, it } from 'vitest';
import {
  findScrollParent,
  isNearBottom,
  NEAR_BOTTOM_THRESHOLD_PX,
} from '@presentation/features/chat/utils/scrollPosition';

describe('isNearBottom', () => {
  it('is true when scrolled all the way down', () => {
    expect(isNearBottom({ scrollTop: 600, clientHeight: 400, scrollHeight: 1000 })).toBe(true);
  });

  it('is true within the threshold', () => {
    const scrollTop = 600 - NEAR_BOTTOM_THRESHOLD_PX;
    expect(isNearBottom({ scrollTop, clientHeight: 400, scrollHeight: 1000 })).toBe(true);
  });

  it('is false when the user scrolled up to read older messages', () => {
    expect(isNearBottom({ scrollTop: 100, clientHeight: 400, scrollHeight: 1000 })).toBe(false);
  });

  it('is true when the content does not overflow', () => {
    expect(isNearBottom({ scrollTop: 0, clientHeight: 400, scrollHeight: 300 })).toBe(true);
  });
});

describe('findScrollParent', () => {
  it('returns the closest vertically scrolling ancestor', () => {
    const scroller = document.createElement('div');
    scroller.style.overflowY = 'auto';
    const wrapper = document.createElement('div');
    const child = document.createElement('div');
    scroller.append(wrapper);
    wrapper.append(child);
    document.body.append(scroller);

    expect(findScrollParent(child)).toBe(scroller);
    scroller.remove();
  });

  it('returns null when no ancestor scrolls', () => {
    const child = document.createElement('div');
    document.body.append(child);
    expect(findScrollParent(child)).toBeNull();
    child.remove();
  });

  it('returns null for a missing element', () => {
    expect(findScrollParent(null)).toBeNull();
  });
});
