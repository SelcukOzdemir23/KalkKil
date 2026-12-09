import {afterEach, describe, expect, it, jest} from '@jest/globals';
import React from 'react';
import {AccessibilityInfo, Text} from 'react-native';
import renderer, {act} from 'react-test-renderer';

import {useReducedMotion} from '../../src/hooks/useReducedMotion';

function Probe() {
  return <Text>{useReducedMotion() ? 'reduced' : 'full'}</Text>;
}

async function mount() {
  let tree: renderer.ReactTestRenderer | undefined;
  await act(async () => {
    tree = renderer.create(<Probe />);
  });
  if (!tree) {
    throw new Error('render edilemedi');
  }
  return tree;
}

function text(tree: renderer.ReactTestRenderer): string {
  return String(tree.root.findByType(Text).props.children);
}

describe('useReducedMotion', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sistem ayarını okur', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    const tree = await mount();
    expect(text(tree)).toBe('reduced');
  });

  it('ayar değişince güncellenir', async () => {
    let listener: ((value: boolean) => void) | undefined;
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
    jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockImplementation((_event: string, handler: unknown) => {
        listener = handler as (value: boolean) => void;
        return {remove: () => undefined} as ReturnType<typeof AccessibilityInfo.addEventListener>;
      });
    const tree = await mount();
    expect(text(tree)).toBe('full');
    await act(async () => {
      listener?.(true);
    });
    expect(text(tree)).toBe('reduced');
  });

  it('okuma hatasında hareket açık kalır', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockRejectedValue(new Error('yok'));
    const tree = await mount();
    expect(text(tree)).toBe('full');
  });
});
