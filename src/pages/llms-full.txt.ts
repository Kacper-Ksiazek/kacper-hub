import type { APIRoute } from 'astro';
import { loadHub } from '../lib/content/hub';
import { renderLlmsFull } from '../lib/content/llms';
import { textResponse } from '../lib/content/response';
import { SITE } from '../lib/site';

export const GET: APIRoute = async () =>
  textResponse(renderLlmsFull(await loadHub(SITE)), 'text/plain; charset=utf-8');
