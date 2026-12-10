// Four Pillars (Bát Tự / 사주팔자) calculation.
// Everything here is computed from the calendar and the sun's position:
//  - year pillar changes at Lập Xuân (sun longitude 315°), not on 1 January or Tết
//  - month pillar follows the 12 "tiết" (every 30° of sun longitude from 315°)
//  - day pillar comes from the Julian day number (continuous 60-day cycle)
//  - hour pillar comes from the 2-hour branch and the day stem (ngũ thử độn)
// Interpretation rules (ten gods, strength, useful element) follow the mainstream
// Tử Bình school in a simplified, documented form. See 00_기획/02_사주_근거자료.md.

import { jdFromDate, jdUT, sunLongitudeDeg, solveSunLongitude, solarToLunar, nowInTz, VN_TZ, LunarDate } from './astro.js';

export type ElementKey = 'moc' | 'hoa' | 'tho' | 'kim' | 'thuy';
export const ELEMENT_KEYS: ElementKey[] = ['moc', 'hoa', 'tho', 'kim', 'thuy'];

export const STEMS = {
    han: ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
    vn: ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'],
    kr: ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'],
    en: ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'],
};
export const BRANCHES = {
    han: ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'],
    vn: ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'],
    kr: ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'],
    en: ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'],
};
// Vietnamese zodiac ids used by the app (Mão = cat, Sửu = buffalo).
export const ZODIAC_IDS = ['rat', 'ox', 'tiger', 'cat', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'];

const BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
// Hidden stems (tàng can / 지장간): main qi first.
const HIDDEN: number[][] = [
    [9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 6, 4],
    [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0],
];
const HIDDEN_WEIGHTS: Record<number, number[]> = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.3, 0.1] };

export const stemElement = (stem: number) => Math.floor(stem / 2);
export const branchElement = (branch: number) => BRANCH_ELEMENT[branch];

export interface Pillar { stem: number; branch: number; }

export type TenGodKey =
    | 'biGyeon' | 'geopJae' | 'sikSin' | 'sangGwan' | 'pyeonJae'
    | 'jeongJae' | 'pyeonGwan' | 'jeongGwan' | 'pyeonIn' | 'jeongIn';
const TEN_GOD_TABLE: TenGodKey[][] = [
    ['biGyeon', 'geopJae'], ['sikSin', 'sangGwan'], ['pyeonJae', 'jeongJae'],
    ['pyeonGwan', 'jeongGwan'], ['pyeonIn', 'jeongIn'],
];
export type TenGodGroup = 'companion' | 'output' | 'wealth' | 'officer' | 'resource';
const GROUPS: TenGodGroup[] = ['companion', 'output', 'wealth', 'officer', 'resource'];

/** Ten god of `stem` seen from day master `dayStem`. */
export function tenGod(dayStem: number, stem: number): TenGodKey {
    const rel = (stemElement(stem) - stemElement(dayStem) + 5) % 5;
    const samePolarity = dayStem % 2 === stem % 2;
    return TEN_GOD_TABLE[rel][samePolarity ? 0 : 1];
}
export function tenGodGroup(dayStem: number, stem: number): TenGodGroup {
    return GROUPS[(stemElement(stem) - stemElement(dayStem) + 5) % 5];
}

export interface BirthInput {
    year: number;
    month: number;
    day: number;
    /** 0-23, or null when the birth hour is unknown */
    hour: number | null;
    minute?: number;
    gender: 'male' | 'female';
    /** UTC offset of the birthplace clock. Default Vietnam (UTC+7). */
    tz?: number;
}

export interface LuckCycle { startAge: number; startYear: number; pillar: Pillar; }

export interface Chart {
    input: BirthInput;
    pillars: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null };
    lunar: LunarDate;
    /** Zodiac by lunar new year (Tết), the way people usually say "tuổi". */
    zodiacBranch: number;
    dayMaster: number;
    /** Percent share per element, sums to 100. Order: moc, hoa, tho, kim, thuy. */
    elements: number[];
    tenGods: { year: TenGodKey; month: TenGodKey; hour: TenGodKey | null; yearBranch: TenGodKey; monthBranch: TenGodKey; dayBranch: TenGodKey; hourBranch: TenGodKey | null };
    groupShare: Record<TenGodGroup, number>;
    strength: 'strong' | 'balanced' | 'weak';
    supportRatio: number;
    monthSupports: boolean;
    /** Useful element (dụng thần / 용신) and its helper (hỷ thần / 희신), element index 0-4. */
    useful: number;
    helper: number;
    luck: { forward: boolean; startAge: number; cycles: LuckCycle[] };
    /** True when the birth moment is within ~2 hours of a solar-term boundary. */
    nearBoundary: boolean;
}

export function dayPillarFromJd(jd: number): Pillar {
    return { stem: (jd + 9) % 10, branch: (jd + 1) % 12 };
}

export function hourBranch(hour: number): number {
    return Math.floor((hour + 1) / 2) % 12;
}

function yearMonthPillars(jd: number, calYear: number, calMonth: number): { year: Pillar; month: Pillar; lon: number } {
    const lon = sunLongitudeDeg(jd);
    const baziYear = calMonth <= 2 && lon >= 270 && lon < 315 ? calYear - 1 : calYear;
    const yearStem = (((baziYear - 4) % 10) + 10) % 10;
    const yearBranch = (((baziYear - 4) % 12) + 12) % 12;
    const idx = Math.floor((((lon - 315) % 360) + 360) % 360 / 30);
    const firstMonthStem = ((yearStem % 5) * 2 + 2) % 10;
    return {
        year: { stem: yearStem, branch: yearBranch },
        month: { stem: (firstMonthStem + idx) % 10, branch: (2 + idx) % 12 },
        lon,
    };
}

function toPercent(scores: number[]): number[] {
    const total = scores.reduce((a, b) => a + b, 0) || 1;
    const raw = scores.map(s => (s / total) * 100);
    const floors = raw.map(Math.floor);
    let rest = 100 - floors.reduce((a, b) => a + b, 0);
    const order = raw.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac);
    for (const o of order) {
        if (rest <= 0) break;
        floors[o.i]++;
        rest--;
    }
    return floors;
}

export function computeChart(input: BirthInput): Chart {
    const tz = input.tz ?? VN_TZ;
    const hourKnown = input.hour !== null && input.hour !== undefined;
    const hour = hourKnown ? (input.hour as number) : 12;
    const minute = input.minute ?? 0;

    const jdMoment = jdUT(input.day, input.month, input.year, hour, minute, tz);
    const ym = yearMonthPillars(jdMoment, input.year, input.month);

    // The day changes at 23:00 (start of the Tý hour), the traditional convention.
    let jdn = jdFromDate(input.day, input.month, input.year);
    if (hourKnown && hour >= 23) jdn += 1;
    const day = dayPillarFromJd(jdn);

    let hourPillar: Pillar | null = null;
    if (hourKnown) {
        const hb = hourBranch(hour);
        hourPillar = { stem: ((day.stem % 5) * 2 + hb) % 10, branch: hb };
    }

    // Five-element weights: each stem 1.0; branches spread over their hidden stems,
    // with the month branch doubled because the season dominates (nguyệt lệnh).
    const scores = [0, 0, 0, 0, 0];
    const addStem = (s: number, w: number) => { scores[stemElement(s)] += w; };
    const addBranch = (b: number, w: number) => {
        const hs = HIDDEN[b];
        const ws = HIDDEN_WEIGHTS[hs.length];
        hs.forEach((s, i) => addStem(s, w * ws[i]));
    };
    addStem(ym.year.stem, 1); addStem(ym.month.stem, 1); addStem(day.stem, 1);
    addBranch(ym.year.branch, 1); addBranch(ym.month.branch, 2); addBranch(day.branch, 1.2);
    if (hourPillar) { addStem(hourPillar.stem, 1); addBranch(hourPillar.branch, 1); }
    const elements = toPercent(scores);

    const dm = day.stem;
    const eD = stemElement(dm);
    const share = (offset: number) => elements[(eD + offset) % 5];
    const groupShare: Record<TenGodGroup, number> = {
        companion: share(0), output: share(1), wealth: share(2), officer: share(3), resource: share(4),
    };

    const monthMain = stemElement(HIDDEN[ym.month.branch][0]);
    const monthSupports = monthMain === eD || monthMain === (eD + 4) % 5;
    const supportRatio = (groupShare.companion + groupShare.resource) / 100;
    const adjusted = supportRatio + (monthSupports ? 0.05 : -0.05);
    const strength: Chart['strength'] = adjusted >= 0.52 ? 'strong' : adjusted <= 0.44 ? 'weak' : 'balanced';

    let useful: number;
    let helper: number;
    if (strength === 'strong') {
        if (groupShare.resource > groupShare.companion) { useful = (eD + 2) % 5; helper = (eD + 1) % 5; }
        else { useful = (eD + 3) % 5; helper = (eD + 2) % 5; }
    } else if (strength === 'weak') {
        const drains = [groupShare.output, groupShare.wealth, groupShare.officer];
        const worst = drains.indexOf(Math.max(...drains));
        if (worst === 1) { useful = eD; helper = (eD + 4) % 5; }
        else { useful = (eD + 4) % 5; helper = eD; }
    } else {
        useful = elements.indexOf(Math.min(...elements));
        helper = (useful + 4) % 5;
    }

    // Luck cycles (đại vận / 대운): forward for yang-year men and yin-year women.
    const yangYear = ym.year.stem % 2 === 0;
    const forward = (yangYear && input.gender === 'male') || (!yangYear && input.gender === 'female');
    const pos = (((ym.lon - 315) % 30) + 30) % 30;
    const boundaryDeg = forward ? ym.lon - pos + 30 : ym.lon - pos;
    const guess = jdMoment + (forward ? (30 - pos) : -pos) / 0.98564736;
    const jdBoundary = solveSunLongitude(((boundaryDeg % 360) + 360) % 360, guess);
    const startAge = Math.round((Math.abs(jdBoundary - jdMoment) / 3) * 10) / 10;
    const cycles: LuckCycle[] = [];
    for (let i = 1; i <= 8; i++) {
        const step = forward ? i : -i;
        cycles.push({
            startAge: Math.round((startAge + (i - 1) * 10) * 10) / 10,
            startYear: input.year + Math.round(startAge) + (i - 1) * 10,
            pillar: { stem: (((ym.month.stem + step) % 10) + 10) % 10, branch: (((ym.month.branch + step) % 12) + 12) % 12 },
        });
    }

    const lunar = solarToLunar(input.day, input.month, input.year, tz);
    const mainOf = (b: number) => tenGod(dm, HIDDEN[b][0]);

    return {
        input,
        pillars: { year: ym.year, month: ym.month, day, hour: hourPillar },
        lunar,
        zodiacBranch: (((lunar.year - 4) % 12) + 12) % 12,
        dayMaster: dm,
        elements,
        tenGods: {
            year: tenGod(dm, ym.year.stem),
            month: tenGod(dm, ym.month.stem),
            hour: hourPillar ? tenGod(dm, hourPillar.stem) : null,
            yearBranch: mainOf(ym.year.branch),
            monthBranch: mainOf(ym.month.branch),
            dayBranch: mainOf(day.branch),
            hourBranch: hourPillar ? mainOf(hourPillar.branch) : null,
        },
        groupShare,
        strength,
        supportRatio,
        monthSupports,
        useful,
        helper,
        luck: { forward, startAge, cycles },
        nearBoundary: Math.min(pos, 30 - pos) < 0.08,
    };
}

// ---------- Branch relations (used for the daily reading) ----------

export type BranchRelation = 'lucHop' | 'tamHop' | 'same' | 'none' | 'hinh' | 'hai' | 'xung';

const LUC_HOP: Record<number, number> = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
const LUC_HAI: Record<number, number> = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
const HINH: Record<number, number[]> = { 2: [5, 8], 5: [2, 8], 8: [2, 5], 1: [10, 7], 10: [1, 7], 7: [1, 10], 0: [3], 3: [0] };

export function branchRelation(a: number, b: number): BranchRelation {
    if ((a + 6) % 12 === b) return 'xung';
    if (LUC_HOP[a] === b) return 'lucHop';
    if (a !== b && a % 4 === b % 4) return 'tamHop';
    if (LUC_HAI[a] === b) return 'hai';
    if (HINH[a]?.includes(b)) return 'hinh';
    if (a === b) return 'same';
    return 'none';
}

// Auspicious hours (giờ hoàng đạo) by day branch, the table printed in Vietnamese almanacs.
const HOANG_DAO: number[][] = [
    [0, 1, 3, 6, 8, 9], [2, 3, 5, 8, 10, 11], [0, 1, 4, 5, 7, 10],
    [0, 2, 3, 6, 7, 9], [2, 4, 5, 8, 9, 11], [1, 4, 6, 7, 10, 11],
];
export function hoangDaoHours(dayBranch: number): number[] {
    return HOANG_DAO[dayBranch % 6];
}
export function branchHourRange(branch: number): string {
    const start = (branch * 2 + 23) % 24;
    const end = (start + 2) % 24;
    return `${start}:00 - ${end}:00`;
}

export interface TodayInfo {
    solar: { year: number; month: number; day: number };
    lunar: LunarDate;
    dayPillar: Pillar;
    yearPillar: Pillar;
    monthPillar: Pillar;
}

/** Pillars and lunar date of "today" in Vietnam time. */
export function today(at: Date = new Date(), tz: number = VN_TZ): TodayInfo {
    const n = nowInTz(tz, at);
    const ym = yearMonthPillars(jdUT(n.day, n.month, n.year, n.hour, n.minute, tz), n.year, n.month);
    return {
        solar: { year: n.year, month: n.month, day: n.day },
        lunar: solarToLunar(n.day, n.month, n.year, tz),
        dayPillar: dayPillarFromJd(jdFromDate(n.day, n.month, n.year)),
        yearPillar: ym.year,
        monthPillar: ym.month,
    };
}

/** Zodiac branch of a birth date by lunar new year. Falls back to the plain year rule without a date. */
export function zodiacBranchOf(year: number, month?: number, day?: number, tz: number = VN_TZ): number {
    const y = month && day ? solarToLunar(day, month, year, tz).year : year;
    return (((y - 4) % 12) + 12) % 12;
}

export interface DailyReading {
    relation: BranchRelation;
    /** 0-100 */
    score: number;
    stars: number;
    /** Ten-god group of today's stem seen from the user's day master, when the birth date is known. */
    theme: TenGodGroup | null;
    luckyHours: number[];
    /** Element (0-4) that supports the user today. */
    luckyElement: number;
    today: TodayInfo;
}

const RELATION_SCORE: Record<BranchRelation, number> = {
    lucHop: 88, tamHop: 84, same: 70, none: 66, hinh: 50, hai: 48, xung: 38,
};
const THEME_BONUS: Record<TenGodGroup, number> = { wealth: 6, resource: 5, output: 3, companion: 0, officer: -3 };

/**
 * Daily reading from the day pillar (nhật thần / 일진):
 * the relation between today's branch and the person's birth-year branch sets the base,
 * the ten god of today's stem (when the day master is known) sets the theme.
 */
export function dailyReading(zodiacBranch: number, chart?: Chart | null, at: Date = new Date()): DailyReading {
    const t = today(at);
    const relation = branchRelation(zodiacBranch, t.dayPillar.branch);
    let score = RELATION_SCORE[relation];
    let theme: TenGodGroup | null = null;
    let luckyElement = (branchElement(zodiacBranch) + 4) % 5;
    if (chart) {
        theme = tenGodGroup(chart.dayMaster, t.dayPillar.stem);
        score += THEME_BONUS[theme];
        const dayEl = stemElement(t.dayPillar.stem);
        if (dayEl === chart.useful) score += 6;
        else if (dayEl === chart.helper) score += 3;
        luckyElement = chart.useful;
    }
    score = Math.max(20, Math.min(96, score));
    return {
        relation,
        score,
        stars: Math.max(1, Math.min(5, Math.round(score / 20))),
        theme,
        luckyHours: hoangDaoHours(t.dayPillar.branch),
        luckyElement,
        today: t,
    };
}

// Hà Đồ (河圖) numbers of each element: wood 3·8, fire 2·7, earth 5·0, metal 4·9, water 1·6.
export const HETU_DIGITS: number[][] = [[3, 8], [2, 7], [5, 0], [4, 9], [1, 6]];

/**
 * Number suggestions tied to the chart: numbers ending in the Hà Đồ digits of the given elements.
 * This is a cultural association only. Lottery draws are random and no method improves the odds.
 */
export function elementNumbers(elements: number[], max: number, count: number, seed: number): number[] {
    const pool: number[] = [];
    for (const el of elements) {
        for (let n = 1; n <= max; n++) {
            if (HETU_DIGITS[el].includes(n % 10) && !pool.includes(n)) pool.push(n);
        }
    }
    let s = Math.abs(seed) % 2147483647 || 1;
    const rand = () => (s = (s * 48271) % 2147483647) / 2147483647;
    const picked: number[] = [];
    const src = [...pool];
    while (picked.length < count && src.length > 0) {
        picked.push(src.splice(Math.floor(rand() * src.length), 1)[0]);
    }
    return picked.sort((a, b) => a - b);
}
