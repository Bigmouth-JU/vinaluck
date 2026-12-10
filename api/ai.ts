// POST /api/ai - AI readings. The API key (Claude or Gemini) is read from the server environment only.
import { runAi } from '../server/ai.js';

export async function POST(request: Request): Promise<Response> {
    const raw = await request.text();
    if (raw.length > 4000) return Response.json({ ok: false, reason: 'bad_request' }, { status: 413 });
    let body: unknown = null;
    try { body = JSON.parse(raw); } catch { /* handled below */ }
    const ip = (request.headers.get('x-forwarded-for') ?? 'unknown').split(',')[0].trim();
    const result = await runAi(body, ip, process.env);
    const status = result.ok || result.reason === 'no_key' ? 200 : result.reason === 'rate_limited' ? 429 : result.reason === 'bad_request' ? 400 : 502;
    return Response.json(result, { status, headers: { 'Cache-Control': 'no-store' } });
}
