import { describe, expect, test } from 'vitest';
import { wikiDefinitionForPath, wikiDefinitions } from './wiki';

describe('wiki definitions', () => {
  const definitions = wikiDefinitions([
    { id: 'kacper-hub/callout', title: 'Callout', description: 'A note in a box.' },
  ]);

  test('keys entries by their page URL', () => {
    expect(definitions['/kacper-hub/callout/']?.title).toBe('Callout');
  });

  test('finds a definition when the link omits the trailing slash', () => {
    expect(wikiDefinitionForPath(definitions, '/kacper-hub/callout')?.description).toBe('A note in a box.');
  });
});
