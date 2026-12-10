// Live Vietlott results. Runs on the server (serverless function or the Vite dev server).
// Source 1: the official result pages on vietlott.vn (numbers, draw id, date, jackpot).
// Source 2: the open dataset github.com/vietvudanh/vietlott-data (numbers only, updated daily).
// If the official page cannot be read, numbers still come from the dataset and the jackpot is null.

export type GameId = 'mega' | 'power' | 'lotto';

export interface DrawResult {
    id: GameId;
    drawId: string;
    /** dd/mm/yyyy */
    drawDate: string;
    numbers: string[];
    bonus: string | null;
    /** Jackpot (Jackpot 1 for Power 6/55) in VND, or null when unknown. */
    jackpot: number | null;
    jackpot2: number | null;
    source: 'official' | 'dataset';
}

export interface LottoPayload {
    updatedAt: string;
    results: DrawResult[];
    errors: string[];
}

const GAMES: Record<GameId, { page: string; dataset: string; main: number }> = {
    mega: { page: '645', dataset: 'power645', main: 6 },
    power: { page: '655', dataset: 'power655', main: 6 },
    lotto: { page: '535', dataset: 'power535', main: 5 },
};

const UA = 'Mozilla/5.0 (compatible; VinaLuck/1.0)';
const two = (n: number | string) => String(n).padStart(2, '0');
const toVnd = (s: string) => parseInt(s.replace(/\./g, ''), 10);

async function fetchText(url: string, timeoutMs: number, headers: Record<string, string> = {}): Promise<string> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
        const res = await fetch(url, { headers: { 'User-Agent': UA, ...headers }, signal: ctrl.signal });
        if (!res.ok && res.status !== 206) throw new Error(`HTTP ${res.status}`);
        return await res.text();
    } finally {
        clearTimeout(timer);
    }
}

export function parseOfficial(id: GameId, html: string): DrawResult {
    const head = html.match(/Kỳ quay thưởng\s*<b>#?(\d+)<\/b>\s*ngày\s*<b>(\d{2}\/\d{2}\/\d{4})<\/b>/i);
    const block = html.match(/day_so_ket_qua_v2[\s\S]*?<\/div>/);
    if (!head || !block) throw new Error('unexpected page layout');
    const balls = [...block[0].matchAll(/bong_tron[^>]*>\s*(\d{1,2})\s*</g)].map(m => two(m[1]));
    const main = GAMES[id].main;
    if (balls.length < main) throw new Error('numbers not found');

    let jackpot: number | null = null;
    let jackpot2: number | null = null;
    if (id === 'lotto') {
        const m = html.match(/Giải Độc Đắc<\/th>\s*<th[^>]*>\s*([\d.]+)/);
        if (m) jackpot = toVnd(m[1]);
    } else {
        const amounts = [...html.matchAll(/Giá trị Jackpot(?:\s*(\d))?<\/h5>[\s\S]*?<h3>\s*([\d.]+)\s*<\/h3>/g)];
        for (const a of amounts) {
            if (a[1] === '2') jackpot2 = toVnd(a[2]);
            else jackpot = toVnd(a[2]);
        }
    }
    return {
        id, drawId: head[1], drawDate: head[2],
        numbers: balls.slice(0, main), bonus: balls[main] ?? null,
        jackpot, jackpot2, source: 'official',
    };
}

export function parseDataset(id: GameId, tail: string): DrawResult {
    const lines = tail.trim().split('\n').filter(l => l.trim().endsWith('}'));
    const rows = lines.map(l => { try { return JSON.parse(l.slice(l.indexOf('{'))); } catch { return null; } }).filter(Boolean);
    if (rows.length === 0) throw new Error('dataset empty');
    const last = rows.sort((a: any, b: any) => Number(a.id) - Number(b.id))[rows.length - 1] as { date: string; id: string; result: number[] };
    const [y, m, d] = last.date.split('-');
    const main = GAMES[id].main;
    return {
        id, drawId: last.id, drawDate: `${d}/${m}/${y}`,
        numbers: last.result.slice(0, main).map(two),
        bonus: last.result.length > main ? two(last.result[main]) : null,
        jackpot: null, jackpot2: null, source: 'dataset',
    };
}

async function loadGame(id: GameId, errors: string[]): Promise<DrawResult | null> {
    const g = GAMES[id];
    const [official, dataset] = await Promise.allSettled([
        fetchText(`https://vietlott.vn/vi/trung-thuong/ket-qua-trung-thuong/${g.page}`, 8000).then(h => parseOfficial(id, h)),
        fetchText(`https://raw.githubusercontent.com/vietvudanh/vietlott-data/main/data/${g.dataset}.jsonl`, 8000).then(t => parseDataset(id, t.slice(-3000))),
    ]);
    if (official.status === 'rejected') errors.push(`${id} official: ${official.reason?.message ?? official.reason}`);
    if (dataset.status === 'rejected') errors.push(`${id} dataset: ${dataset.reason?.message ?? dataset.reason}`);
    const a = official.status === 'fulfilled' ? official.value : null;
    const b = dataset.status === 'fulfilled' ? dataset.value : null;
    if (a && b) return Number(b.drawId) > Number(a.drawId) ? b : a;
    return a ?? b;
}

let cache: { at: number; payload: LottoPayload } | null = null;
const CACHE_MS = 5 * 60 * 1000;

export async function getLotto(): Promise<LottoPayload> {
    if (cache && Date.now() - cache.at < CACHE_MS) return cache.payload;
    const errors: string[] = [];
    const results = (await Promise.all((Object.keys(GAMES) as GameId[]).map(id => loadGame(id, errors)))).filter(Boolean) as DrawResult[];
    const payload = { updatedAt: new Date().toISOString(), results, errors };
    if (results.length === 3) cache = { at: Date.now(), payload };
    return payload;
}
