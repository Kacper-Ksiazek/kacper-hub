import { describe, expect, test } from 'bun:test';
import { faviconUrl, hostnameFromUrl } from './favicon';

describe('hostnameFromUrl', () => {
  test('parses https URLs', () => {
    expect(hostnameFromUrl('https://cheatsheetseries.owasp.org/path')).toBe('cheatsheetseries.owasp.org');
  });

  test('returns null for invalid URLs', () => {
    expect(hostnameFromUrl('not a url')).toBeNull();
  });
});

describe('faviconUrl', () => {
  test('builds a Google favicon URL', () => {
    expect(faviconUrl('https://example.com/docs', 32)).toBe(
      'https://www.google.com/s2/favicons?domain=example.com&sz=32',
    );
  });

  test('returns null when hostname cannot be parsed', () => {
    expect(faviconUrl('')).toBeNull();
  });
});
