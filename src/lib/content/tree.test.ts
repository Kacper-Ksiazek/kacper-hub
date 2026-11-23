import { describe, expect, test } from 'vitest';
import { buildTree, countEntries } from './tree';

const note = (id: string, title: string, order?: number) => ({ id, title, type: 'note' as const, order });
const cheatsheet = (id: string, title: string, order?: number) => ({
  id,
  title,
  type: 'cheatsheet' as const,
  order,
});

const caseStudy = (id: string, title: string, order?: number) => ({
  id,
  title,
  type: 'case-study' as const,
  order,
});

describe('buildTree', () => {
  test('nests entries under folders and sorts by order, then title', () => {
    const { root, errors } = buildTree(
      [
        note('web/zeta', 'Zeta', 2),
        note('web/alpha', 'Alpha'),
        note('web/beta', 'Beta', 1),
        note('crypto/tls', 'TLS'),
      ],
      [{ path: 'crypto', title: 'Cryptography', order: 0 }],
    );

    expect(errors).toEqual([]);
    expect(root.folders.map((folder) => folder.path)).toEqual(['crypto', 'web']);
    expect(root.folders[0]?.icon).toBeUndefined();
    expect(root.folders[1]!.entries).toEqual(['web/beta', 'web/zeta', 'web/alpha']);
    expect(countEntries(root)).toBe(4);
  });

  test('lists case studies after notes', () => {
    const { root } = buildTree(
      [caseStudy('mobile/lesson', 'Lesson', 0), note('mobile/gestures', 'Gestures', 5)],
      [{ path: 'mobile', title: 'Mobile', order: 0 }],
    );

    expect(root.folders[0]!.entries).toEqual(['mobile/gestures', 'mobile/lesson']);
  });

  test('lists cheatsheets before notes, then order, then title', () => {
    const { root, errors } = buildTree(
      [
        note('mobile/expo', 'Expo guide', 1),
        cheatsheet('mobile/expo-commands', 'Expo commands', 2),
        cheatsheet('mobile/reanimated-api', 'Reanimated API', 1),
        note('mobile/gestures', 'Gestures'),
      ],
      [{ path: 'mobile', title: 'Mobile', order: 0 }],
    );

    expect(errors).toEqual([]);
    expect(root.folders[0]!.entries).toEqual([
      'mobile/reanimated-api',
      'mobile/expo-commands',
      'mobile/expo',
      'mobile/gestures',
    ]);
  });

  test('rejects entries at the content root, colliding paths, and reserved names', () => {
    const { errors } = buildTree(
      [
        note('loose', 'Loose'),
        note('api/index', 'Index'),
        note('web/xss', 'XSS'),
        note('web/xss/stored', 'Stored'),
      ],
      [{ path: 'empty', title: 'Empty' }],
    );

    expect(errors).toEqual([
      'loose: entries must live inside a topic folder, not at the content root',
      'empty/_meta.yml: folder has no entries',
      'web/xss: an entry and a folder share the same URL',
      'api: top-level folder name is reserved by the app',
    ]);
  });

  test('keeps a topic icon on a top-level folder and rejects one on a nested folder', () => {
    const { root, errors } = buildTree(
      [note('security/web/xss', 'XSS'), note('mobile/bridge', 'Bridge')],
      [
        { path: 'security', title: 'Security', icon: 'Shield' },
        { path: 'security/web', title: 'Web', icon: 'Smartphone' },
      ],
    );

    expect(root.folders.find((folder) => folder.path === 'security')?.icon).toBe('Shield');
    expect(errors).toContain('security/web/_meta.yml: icon is only allowed on a top-level topic');
  });

  test('rejects path segments that are not kebab-case', () => {
    const { errors } = buildTree([note('Web/XSS_Attack', 'XSS')], []);
    expect(errors.some((error) => error.includes('kebab-case'))).toBe(true);
  });
});
