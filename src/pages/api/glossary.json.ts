import type { APIRoute } from 'astro';
import { loadHub } from '../../lib/content/hub';
import { jsonResponse } from '../../lib/content/response';
import { SITE } from '../../lib/site';

export const GET: APIRoute = async () => jsonResponse((await loadHub(SITE)).glossary);
