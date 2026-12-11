// Lottery results for the UI.
// 1st choice: our own /api/lotto (official Vietlott pages + open dataset, see server/lotto.ts).
// 2nd choice: the open dataset straight from GitHub (numbers only), so a static deployment still shows real draws.
// Last resort: the most recent result saved in this browser.

export type GameId = 'power' | 'mega' | 'lotto';

export interface LottoResult {
    id: GameId;
    name: string;
    drawId: string;
    /** dd/mm/yyyy */
    drawDate: string;
    /** Formatted amount, or an empty string when the jackpot is unknown. */
    jackpot: string;
    jackpotValue: number | null;
    winningNumbers: string[];
    bonusNumber?: string | null;
    source: 'official' | 'dataset' | 'xskt' | 'saved';
    theme: {
        bg: string;
        text: string;
        subText: string;
        jackpotColor: string;
        iconBg: string;
        badgeBg: string;
        borderColor: string;
    };
}

const GAME_META: Record<GameId, { name: string; dataset: string; main: number; theme: LottoResult['theme'] }> = {
    power: {
        name: 'Power 6/55', dataset: 'power655', main: 6,
        theme: {
            bg: 'bg-[linear-gradient(135deg,#F7C51D_0%,#F9D423_100%)]', borderColor: 'border-yellow-400', text: 'text-red-900',
            subText: 'text-red-800/80', jackpotColor: 'text-red-950', iconBg: 'bg-red-900/5 border-red-900/10', badgeBg: 'bg-red-900/10 border-red-900/10',
        },
    },
    mega: {
        name: 'Mega 6/45', dataset: 'power645', main: 6,
        theme: {
            bg: 'bg-[#ED1C24]', borderColor: 'border-red-500', text: 'text-white',
            subText: 'text-white/80', jackpotColor: 'text-[#F9D423]', iconBg: 'bg-white/20 border-white/20', badgeBg: 'bg-black/20 border-white/10',
        },
    },
    lotto: {
        name: 'Lotto 5/35', dataset: 'power535', main: 5,
        theme: {
            bg: 'bg-[#00A651]', borderColor: 'border-green-500', text: 'text-white',
            subText: 'text-white/80', jackpotColor: 'text-[#F9D423]', iconBg: 'bg-white/20 border-white/20', badgeBg: 'bg-black/20 border-white/10',
        },
    },
};
const ORDER: GameId[] = ['power', 'mega', 'lotto'];
const STORE_KEY = 'vina_lotto_cache_v2';
const two = (n: number | string) => String(n).padStart(2, '0');

export const formatVnd = (value: number | null): string =>
    value === null || !Number.isFinite(value) ? '' : `${value.toLocaleString('de-DE')} VNĐ`;

interface RawDraw { id: GameId; drawId: string; drawDate: string; numbers: string[]; bonus: string | null; jackpot: number | null; source: 'official' | 'dataset' | 'xskt'; }

const toResult = (d: RawDraw): LottoResult => ({
    id: d.id,
    name: GAME_META[d.id].name,
    drawId: `#${d.drawId}`,
    drawDate: d.drawDate,
    jackpot: formatVnd(d.jackpot),
    jackpotValue: d.jackpot,
    winningNumbers: d.numbers,
    bonusNumber: d.bonus,
    source: d.source,
    theme: GAME_META[d.id].theme,
});

async function fromApi(): Promise<LottoResult[]> {
    const res = await fetch('/api/lotto');
    if (!res.ok) throw new Error(`api ${res.status}`);
    const json = await res.json();
    if (!Array.isArray(json.results) || json.results.length === 0) throw new Error('api empty');
    return (json.results as RawDraw[]).filter(r => GAME_META[r.id]).map(toResult);
}

async function fromDataset(id: GameId): Promise<LottoResult> {
    const meta = GAME_META[id];
    const res = await fetch(`https://raw.githubusercontent.com/vietvudanh/vietlott-data/main/data/${meta.dataset}.jsonl`);
    if (!res.ok) throw new Error(`dataset ${res.status}`);
    const lines = (await res.text()).trim().split('\n');
    const last = JSON.parse(lines[lines.length - 1]) as { date: string; id: string; result: number[] };
    const [y, m, d] = last.date.split('-');
    return toResult({
        id, drawId: last.id, drawDate: `${d}/${m}/${y}`,
        numbers: last.result.slice(0, meta.main).map(two),
        bonus: last.result.length > meta.main ? two(last.result[meta.main]) : null,
        jackpot: null, source: 'dataset',
    });
}

const sortGames = (list: LottoResult[]) => [...list].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

export const LottoService = {
    /** Results saved from the last successful load, shown instantly while fresh data loads. */
    getSaved: (): LottoResult[] => {
        try {
            const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]') as LottoResult[];
            return Array.isArray(saved) ? saved.filter(r => GAME_META[r.id]).map(r => ({ ...r, theme: GAME_META[r.id].theme, source: 'saved' as const })) : [];
        } catch {
            return [];
        }
    },

    getAllResults: async (): Promise<LottoResult[]> => {
        let results: LottoResult[] = [];
        try {
            results = await fromApi();
        } catch {
            const settled = await Promise.allSettled(ORDER.map(fromDataset));
            results = settled.filter((s): s is PromiseFulfilledResult<LottoResult> => s.status === 'fulfilled').map(s => s.value);
        }
        if (results.length === 0) return LottoService.getSaved();
        results = sortGames(results);
        try { localStorage.setItem(STORE_KEY, JSON.stringify(results)); } catch { /* storage full or blocked */ }
        return results;
    },
};

// ---- Draw schedule (official Vietlott times, Vietnam time UTC+7) ----

const SCHEDULES: Record<GameId, { days: number[]; times: number[]; durationMin: number }> = {
    mega: { days: [0, 3, 5], times: [18 * 60], durationMin: 30 },
    power: { days: [2, 4, 6], times: [18 * 60], durationMin: 30 },
    lotto: { days: [0, 1, 2, 3, 4, 5, 6], times: [13 * 60, 21 * 60], durationMin: 10 },
};
const VN_OFFSET_MS = 7 * 3600_000;

/** Start of the next (or currently running) draw as a real instant, whatever the viewer's timezone. */
export function nextDraw(id: GameId, now: Date = new Date()): { start: Date; end: Date } {
    const cfg = SCHEDULES[id];
    const vn = new Date(now.getTime() + VN_OFFSET_MS);
    const dayStartUtc = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate());
    for (let i = 0; i < 8; i++) {
        const dayMs = dayStartUtc + i * 86400_000;
        if (!cfg.days.includes(new Date(dayMs).getUTCDay())) continue;
        for (const minutes of cfg.times) {
            const start = new Date(dayMs + minutes * 60_000 - VN_OFFSET_MS);
            const end = new Date(start.getTime() + cfg.durationMin * 60_000);
            if (now < end) return { start, end };
        }
    }
    return { start: now, end: now };
}

export function formatCountdown(target: Date, now: Date, drawingLabel: string): string {
    const diff = target.getTime() - now.getTime();
    if (diff <= 0) return drawingLabel;
    const days = Math.floor(diff / 86400_000);
    const hours = Math.floor((diff % 86400_000) / 3600_000);
    const minutes = Math.floor((diff % 3600_000) / 60_000);
    const seconds = Math.floor((diff % 60_000) / 1000);
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    return `${two(hours)}:${two(minutes)}:${two(seconds)}`;
}
