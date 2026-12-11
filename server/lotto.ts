// Live Vietlott results. Runs on the server (serverless function or the Vite dev server).
// Source 1: the official result pages on vietlott.vn (numbers, draw id, date, jackpot).
// Source 2: the open dataset github.com/vietvudanh/vietlott-data (numbers only, updated daily).
// If the official page cannot be read (vietlott.vn refuses many cloud hosts), numbers come from
// the dataset and the jackpot amount is read from a public results site:
// Source 3: xskt.com.vn (current jackpot for all three games).
// Source 4: minhngoc.net.vn (Mega 6/45 and Power 6/55 only).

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
    source: 'official' | 'dataset' | 'xskt';
    /** Where the jackpot amount came from, when it is not null. */
    jackpotSource?: 'official' | 'xskt' | 'minhngoc';
}

export interface LottoPayload {
    updatedAt: string;
    results: DrawResult[];
    errors: string[];
}

const GAMES: Record<GameId, { page: string; dataset: string; main: number; xskt: string; minhngoc: string | null }> = {
    mega: { page: '645', dataset: 'power645', main: 6, xskt: 'xsmega645', minhngoc: 'mega-6x45' },
    power: { page: '655', dataset: 'power655', main: 6, xskt: 'xspower', minhngoc: 'power-6x55' },
    lotto: { page: '535', dataset: 'power535', main: 5, xskt: 'xslotto-5-35', minhngoc: null },
};

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const two = (n: number | string) => String(n).padStart(2, '0');
const toVnd = (s: string) => parseInt(s.replace(/\./g, ''), 10);

async function fetchText(url: string, timeoutMs: number, headers: Record<string, string> = {}): Promise<string> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            headers: { 'User-Agent': UA, 'Accept': 'text/html,*/*;q=0.8', 'Accept-Language': 'vi-VN,vi;q=0.9,en;q=0.5', ...headers },
            signal: ctrl.signal,
        });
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
        ...(jackpot !== null ? { jackpotSource: 'official' as const } : {}),
    };
}

export interface JackpotAmounts { jackpot: number; jackpot2: number | null; }

// Amounts on these sites use either separator (69,861,112,500 or 69.861.112.500).
const toAmount = (s: string) => parseInt(s.replace(/[.,\s]/g, ''), 10);
// A real jackpot is at least a few billion dong; anything smaller means the page layout changed.
const plausible = (n: number, min: number) => Number.isFinite(n) && n >= min && n < 1e13;

/** xskt.com.vn game page: "Jackpot Power 6/55 hiện tại: <strong>69,861,112,500 vnđ</strong>". */
export function parseXskt(id: GameId, html: string): JackpotAmounts {
    const cur = html.match(/Jackpot[^<]{0,40}hiện tại:\s*<strong>\s*([\d.,]+)/i);
    if (!cur) throw new Error('unexpected page layout');
    const jackpot = toAmount(cur[1]);
    if (!plausible(jackpot, 1e9)) throw new Error('implausible amount');
    let jackpot2: number | null = null;
    if (id === 'power') {
        const row = html.match(/<td>Jpot2<\/td>[\s\S]{0,1500}?<td>\s*([\d.,]{9,})\s*<\/td>\s*<\/tr>/i);
        if (row && plausible(toAmount(row[1]), 1e9)) jackpot2 = toAmount(row[1]);
    }
    return { jackpot, jackpot2 };
}

/** minhngoc.net.vn game page: <b id="DT6X55_G_JACKPOT">69,861,112,500<sup ...>; the first match is the latest draw. */
export function parseMinhngoc(id: GameId, html: string): JackpotAmounts {
    const key = id === 'power' ? 'DT6X55' : 'DT6X45';
    const m1 = html.match(new RegExp(`id="${key}_G_JACKPOT"[^>]*>\\s*([\\d.,]+)`));
    if (!m1) throw new Error('unexpected page layout');
    const jackpot = toAmount(m1[1]);
    if (!plausible(jackpot, 1e9)) throw new Error('implausible amount');
    let jackpot2: number | null = null;
    if (id === 'power') {
        const m2 = html.match(/id="DT6X55_G_JACKPOT2"[^>]*>\s*([\d.,]+)/);
        if (m2 && plausible(toAmount(m2[1]), 1e9)) jackpot2 = toAmount(m2[1]);
    }
    return { jackpot, jackpot2 };
}

/**
 * Latest Lotto 5/35 draw on the xskt.com.vn page. The game draws twice a day (13h, 21h) and the
 * dataset is refreshed only every 12 hours, so this page is usually one draw ahead of it.
 * Layout: <b>#01060 (21h)</b> inside a link ending in /ngay-10-12-2026, then
 * <em>05 10 14 23 25 <span>02</span></em>. Draw ids match the official numbering for this game.
 */
export function parseXsktLottoDraw(html: string): Pick<DrawResult, 'drawId' | 'drawDate' | 'numbers' | 'bonus'> {
    const m = html.match(/\/ngay-(\d{1,2})-(\d{1,2})-(\d{4})"[^>]*>\s*<b>#(\d{4,6})[^<]*<\/b>[\s\S]{0,200}?<em>\s*((?:\d{1,2}\s+){5})<span>\s*(\d{1,2})\s*<\/span>/);
    if (!m) throw new Error('unexpected draw layout');
    const numbers = m[5].trim().split(/\s+/).map(two);
    const all = [...numbers, two(m[6])].map(Number);
    if (numbers.length !== 5 || new Set(numbers).size !== 5 || all.some(n => n < 1 || n > 35)) throw new Error('implausible numbers');
    return { drawId: m[4], drawDate: `${two(m[1])}/${two(m[2])}/${m[3]}`, numbers, bonus: two(m[6]) };
}

type XsktDraw = ReturnType<typeof parseXsktLottoDraw>;

/** Jackpot amount from the public results sites, tried in order. Null when none can be read. */
async function loadJackpot(id: GameId, errors: string[]): Promise<(JackpotAmounts & { from: 'xskt' | 'minhngoc'; draw?: XsktDraw }) | null> {
    const g = GAMES[id];
    try {
        const html = await fetchText(`https://xskt.com.vn/${g.xskt}`, 6000);
        const amounts = parseXskt(id, html);
        let draw: XsktDraw | undefined;
        if (id === 'lotto') {
            try { draw = parseXsktLottoDraw(html); } catch (e: any) { errors.push(`lotto xskt draw: ${e?.message ?? e}`); }
        }
        return { ...amounts, from: 'xskt', draw };
    } catch (e: any) {
        errors.push(`${id} xskt: ${e?.message ?? e}`);
    }
    if (!g.minhngoc) return null;
    try {
        const html = await fetchText(`https://www.minhngoc.net.vn/ket-qua-xo-so/dien-toan-vietlott/${g.minhngoc}.html`, 6000);
        return { ...parseMinhngoc(id, html), from: 'minhngoc' };
    } catch (e: any) {
        errors.push(`${id} minhngoc: ${e?.message ?? e}`);
    }
    return null;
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
    const draw = a && b ? (Number(b.drawId) > Number(a.drawId) ? b : a) : (a ?? b);
    if (!draw || draw.jackpot !== null) return draw;
    const amounts = await loadJackpot(id, errors);
    if (!amounts) return draw;
    const withJackpot = { ...draw, jackpot: amounts.jackpot, jackpot2: amounts.jackpot2, jackpotSource: amounts.from };
    // Only a draw that directly follows ours is accepted, so a misread id cannot replace good data.
    const ahead = amounts.draw ? Number(amounts.draw.drawId) - Number(draw.drawId) : 0;
    if (amounts.draw && ahead >= 1 && ahead <= 3) return { ...withJackpot, ...amounts.draw, source: 'xskt' };
    return withJackpot;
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
