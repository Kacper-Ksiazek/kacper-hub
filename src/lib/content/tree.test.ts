import { describe, expect, test } from 'vitest';
import { buildTree, countEntries } from './tree';

const note = (id: string, title: string, order?: number) => ({ id, title, type: 'note' as const, order });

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
