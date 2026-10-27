import { pageUrl } from '../../lib/content/paths';

export interface WikiDefinition {
  title: string;
  description: string;
}

export function wikiDefinitions(
  entries: readonly { id: string; title: string; description: string }[],
): Record<string, WikiDefinition> {
  return Object.fromEntries(
    entries.map((item) => [pageUrl(item.id), { title: item.title, description: item.description }]),
  );
}

/** Match a link pathname with or without the trailing slash the hub pages use. */
export function wikiDefinitionForPath(
  definitions: Record<string, WikiDefinition>,
  pathname: string,
): WikiDefinition | undefined {
  return (
    definitions[pathname] ?? definitions[pathname.endsWith('/') ? pathname.slice(0, -1) : `${pathname}/`]
  );
}
