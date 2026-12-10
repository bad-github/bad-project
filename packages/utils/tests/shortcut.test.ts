import {expect, test} from 'vitest';
import {ShortcutProvider} from '../src/shortcut.ts';

function withNavigator(navigator: {platform: string; userAgent?: string} | undefined, callback: () => void) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  if (navigator === undefined) Reflect.deleteProperty(globalThis, 'navigator');
  else Object.defineProperty(globalThis, 'navigator', {configurable: true, value: navigator});
  try {
    callback();
  } finally {
    if (original) Object.defineProperty(globalThis, 'navigator', original);
    else Reflect.deleteProperty(globalThis, 'navigator');
  }
}

test('Windows, Linux, unknown platforms and SSR all have usable Ctrl shortcuts', () => {
  for (const navigator of [
    {platform: 'Win32'},
    {platform: 'Linux x86_64'},
    {platform: 'Unknown'},
    {platform: '', userAgent: 'Windows NT 10.0'},
    undefined,
  ]) {
    withNavigator(navigator, () => {
      const shortcuts = new ShortcutProvider();
      expect(shortcuts.getHotkey('globalSearch')).toBe('ctrl+k');
      expect(shortcuts.getShortcutLabel('globalSearch')).toBe('Ctrl+K');
      expect(shortcuts.getHotkey('decreaseInterfaceScale')).toBe('ctrl+shift+minus');
      expect(shortcuts.getHotkey('increaseInterfaceScale')).toBe('ctrl+shift+equal');
      expect(shortcuts.getShortcutLabel('decreaseInterfaceScale')).toBe('Ctrl+Shift+-');
      expect(shortcuts.getShortcutLabel('increaseInterfaceScale')).toBe('Ctrl+Shift++');
      expect(shortcuts.getHotkey('save')).toBe('ctrl+s');
      expect(shortcuts.getHotkey('signOut')).toBe('ctrl+shift+e');
    });
  }
});

test('Apple platforms keep Meta shortcuts; display replacement handles repeated and mixed-case modifiers', () => {
  for (const platform of ['MacIntel', 'iPad', 'iPhone']) {
    withNavigator({platform}, () => {
      const shortcuts = new ShortcutProvider();
      expect(shortcuts.getHotkey('decreaseInterfaceScale')).toBe('meta+shift+minus');
      expect(shortcuts.getHotkey('increaseInterfaceScale')).toBe('meta+shift+equal');
      expect(shortcuts.getShortcutLabel('decreaseInterfaceScale')).toBe('⌘+⇧+-');
      expect(shortcuts.getShortcutLabel('increaseInterfaceScale')).toBe('⌘+⇧++');
      expect(shortcuts.getHotkey('globalSearch')).toBe('meta+k');
      expect(shortcuts.getShortcutLabel('globalSearch')).toBe('⌘K');
      expect(shortcuts.replaceShortcutLabel('META+SHIFT+ALT+meta+k')).toBe('⌘ ⇧ ⌥ ⌘ k');
    });
  }
});
