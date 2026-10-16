import type { APIRoute } from 'astro';
import { loadHub } from '../lib/content/hub';
import { textResponse } from '../lib/content/response';
import { SITE } from '../lib/site';

export async function getStaticPaths() {
  const hub = await loadHub(SITE);
  return hub.entries.map((entry) => ({ params: { id: entry.id } }));
}

export const GET: APIRoute = async ({ params }) => {
  const hub = await loadHub(SITE);
  const entry = params.id ? hub.byId.get(params.id) : undefined;
  if (!entry) return new Response('Not found', { status: 404 });
  return textResponse(entry.source, 'text/markdown; charset=utf-8');
};
