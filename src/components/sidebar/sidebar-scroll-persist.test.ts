/// <reference types="bun-types/test" />
import { beforeEach, describe, expect, test } from 'bun:test';
import { readMobileNavScroll, readTreeScroll, writeMobileNavScroll, writeTreeScroll } from './sidebar-scroll-persist';

const memory = new Map<string, string>();

beforeEach(() => {
  memory.clear();
  globalThis.sessionStorage = {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => {
      memory.set(key, value);
    },
    removeItem: (key) => {
      memory.delete(key);
    },
  } as Storage;
});

describe('sidebar-scroll-persist', () => {
  test('round-trips tree scroll in sessionStorage', () => {
    writeTreeScroll(420.5);
    expect(readTreeScroll()).toBe(420.5);
  });

  test('round-trips mobile nav scroll in sessionStorage', () => {
    writeMobileNavScroll({ key: 'react-native', scrollTop: 128 });
    expect(readMobileNavScroll()).toEqual({ key: 'react-native', scrollTop: 128 });
  });
});
