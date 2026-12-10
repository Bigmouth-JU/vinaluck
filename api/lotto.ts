// GET /api/lotto - latest Vietlott results (cached at the edge for 5 minutes).
import { getLotto } from '../server/lotto.js';

export async function GET(): Promise<Response> {
    const payload = await getLotto();
    return Response.json(payload, {
        status: payload.results.length > 0 ? 200 : 502,
        headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' },
    });
}
