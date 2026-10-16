import type { APIRoute } from 'astro';
import { loadHub } from '../../../lib/content/hub';
import { jsonResponse } from '../../../lib/content/response';
import { SITE } from '../../../lib/site';

export async function getStaticPaths() {
  const hub = await loadHub(SITE);
  return hub.entries.map((entry) => ({ params: { id: entry.id }, props: { id: entry.id } }));
}

export const GET: APIRoute = async ({ props }) => {
  const hub = await loadHub(SITE);
  const entry = hub.byId.get(props.id as string);
  if (!entry) return new Response('Not found', { status: 404 });
  return jsonResponse(entry.detail);
};
