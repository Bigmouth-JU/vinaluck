// Turns a calculated chart into readable text (offline reading) and into
// a fact sheet for the AI prompt. No randomness: same birth data, same reading.

import {
    Chart, Pillar, BirthInput, computeChart, STEMS, BRANCHES, ZODIAC_IDS, stemElement, tenGodGroup, today,
    dailyReading, DailyReading, branchHourRange, elementNumbers, zodiacBranchOf, ELEMENT_KEYS,
} from './bazi.js';
import {
    Lang, ELEMENT_NAMES, GROUP_NAMES, GROUP_MEANING, DAY_MASTER, STRENGTH_TEXT, ELEMENT_ADVICE, PERIOD_TEXT,
    RELATION_TEXT, HEALTH_TEXT, TOPIC_LEVEL_TEXT, LABELS, TEN_GOD_NAMES, topicGroup,
} from '../knowledge/sajuRules.js';

export const pillarLabel = (p: Pillar, lang: Lang): string =>
    lang === 'kr'
        ? `${STEMS.kr[p.stem]}${BRANCHES.kr[p.branch]}(${STEMS.han[p.stem]}${BRANCHES.han[p.branch]})`
        : lang === 'vn'
            ? `${STEMS.vn[p.stem]} ${BRANCHES.vn[p.branch]}`
            : `${STEMS.en[p.stem]}-${BRANCHES.en[p.branch]} (${STEMS.han[p.stem]}${BRANCHES.han[p.branch]})`;

const stemName = (s: number, lang: Lang) => (lang === 'kr' ? `${STEMS.kr[s]}(${STEMS.han[s]})` : lang === 'vn' ? STEMS.vn[s] : `${STEMS.en[s]} (${STEMS.han[s]})`);
const branchName = (b: number, lang: Lang) => (lang === 'kr' ? `${BRANCHES.kr[b]}(${BRANCHES.han[b]})` : lang === 'vn' ? BRANCHES.vn[b] : `${BRANCHES.en[b]} (${BRANCHES.han[b]})`);

export function parseBirth(day: string, month: string, year: string, time: string, gender: string): BirthInput {
    const h = parseInt(String(time), 10);
    return {
        year: parseInt(year, 10), month: parseInt(month, 10), day: parseInt(day, 10),
        hour: Number.isFinite(h) ? h : null,
        gender: gender === 'female' ? 'female' : 'male',
    };
}

export function isValidDate(day: number, month: number, year: number): boolean {
    const d = new Date(Date.UTC(year, month - 1, day));
    return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

function currentLuck(chart: Chart, nowYear: number) {
    const age = nowYear - chart.input.year;
    let found = null as Chart['luck']['cycles'][number] | null;
    for (const c of chart.luck.cycles) if (age >= c.startAge) found = c;
    return { age, cycle: found };
}

export interface SajuReport {
    chart: Chart;
    markdown: string;
    luckyNumbers: string[];
    luckyColor: string;
    luckyDirection: string;
    elementSummary: string;
}

/** Full offline reading for the fate form. */
export function buildSajuReport(input: BirthInput, topic: string, lang: Lang, at: Date = new Date()): SajuReport {
    const chart = computeChart(input);
    const L = LABELS[lang];
    const el = ELEMENT_NAMES[lang];
    const t = today(at);
    const dm = chart.dayMaster;

    const maxEl = chart.elements.indexOf(Math.max(...chart.elements));
    const minEl = chart.elements.indexOf(Math.min(...chart.elements));
    const elementLine = ELEMENT_KEYS.map((_, i) => `${el[i]} ${chart.elements[i]}%`).join(' · ');
    const usefulAdvice = ELEMENT_ADVICE[lang][chart.useful];

    const group = topicGroup(topic, chart.input.gender);
    const pct = chart.groupShare[group];
    const level = pct >= 26 ? 'high' : pct <= 10 ? 'low' : 'mid';
    const topicText = TOPIC_LEVEL_TEXT[level][lang].replace('{group}', `**${GROUP_NAMES[group][lang]}**`).replace('{pct}', String(pct));

    const { age, cycle } = currentLuck(chart, t.solar.year);
    const yearGroup = tenGodGroup(dm, t.yearPillar.stem);
    const luckLine = cycle
        ? `**${L.luckCycle} ${pillarLabel(cycle.pillar, lang)}** (${Math.floor(cycle.startAge)}–${Math.floor(cycle.startAge) + 9}${L.ageUnit}): ${PERIOD_TEXT[tenGodGroup(dm, cycle.pillar.stem)][lang]}`
        : `**${L.luckCycle}**: ${L.notYet} (${L.startsAt} ${chart.luck.startAge}${L.ageUnit}).`;

    const notes: string[] = [];
    if (!chart.pillars.hour) notes.push(L.unknownHour);
    if (chart.nearBoundary) notes.push(L.boundary);

    const lunar = chart.lunar;
    const lunarText = `${lunar.day}/${lunar.month}${lunar.leap ? ` (${L.leap})` : ''}/${lunar.year}`;

    const markdown = [
        `## ${L.overview}`,
        `**${L.dayMaster}: ${stemName(dm, lang)} · ${el[stemElement(dm)]}.** ${DAY_MASTER[lang][dm]}`,
        `${L.lunarBirth}: ${lunarText} · ${branchName(chart.zodiacBranch, lang)}`,
        '',
        `## ${L.structure}`,
        elementLine,
        STRENGTH_TEXT[chart.strength][lang],
        groupOf(chart, maxEl) !== group ? GROUP_MEANING[groupOf(chart, maxEl)][lang] : '',
        '',
        `## ${L.topic}`,
        topicText,
        GROUP_MEANING[group][lang],
        '',
        `## ${L.timing}`,
        luckLine,
        `**${L.thisYear} ${pillarLabel(t.yearPillar, lang)}**: ${PERIOD_TEXT[yearGroup][lang]}`,
        '',
        `## ${L.advice}`,
        `* **${L.useful}: ${el[chart.useful]}** · ${L.helper}: ${el[chart.helper]}`,
        `* ${L.color}: ${usefulAdvice.color} · ${L.direction}: ${usefulAdvice.direction} · ${L.numbers}: ${usefulAdvice.numbers}`,
        `* ${capitalize(usefulAdvice.act)}.`,
        ...notes.map(n => `* ${n}`),
        '',
        L.disclaimer,
    ].filter(line => line !== undefined).join('\n');

    const seed = chart.pillars.day.stem * 1000 + chart.pillars.day.branch * 77 + input.year + input.month * 31 + input.day;
    const luckyNumbers = elementNumbers([chart.useful, chart.helper], 55, 6, seed).map(n => String(n).padStart(2, '0'));

    return {
        chart,
        markdown,
        luckyNumbers,
        luckyColor: usefulAdvice.color,
        luckyDirection: usefulAdvice.direction,
        elementSummary: `${STRENGTH_TEXT[chart.strength][lang]}`,
    };
}

function groupOf(chart: Chart, element: number) {
    const order = ['companion', 'output', 'wealth', 'officer', 'resource'] as const;
    return order[(element - stemElement(chart.dayMaster) + 5) % 5];
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Compact, language-neutral fact sheet the server gives to the AI model. */
export function chartFacts(chart: Chart, at: Date = new Date()): Record<string, unknown> {
    const t = today(at);
    const han = (p: Pillar | null) => (p ? `${STEMS.han[p.stem]}${BRANCHES.han[p.branch]} (${STEMS.vn[p.stem]} ${BRANCHES.vn[p.branch]})` : 'unknown');
    const { age, cycle } = currentLuck(chart, t.solar.year);
    const E = ELEMENT_NAMES.en;
    return {
        gender: chart.input.gender,
        birthSolar: `${chart.input.year}-${chart.input.month}-${chart.input.day}${chart.pillars.hour ? ` ${chart.input.hour}:00` : ' (hour unknown)'}`,
        birthLunarVN: `${chart.lunar.day}/${chart.lunar.month}${chart.lunar.leap ? ' leap' : ''}/${chart.lunar.year}`,
        zodiac: ZODIAC_IDS[chart.zodiacBranch],
        pillars: { year: han(chart.pillars.year), month: han(chart.pillars.month), day: han(chart.pillars.day), hour: han(chart.pillars.hour) },
        dayMaster: `${STEMS.han[chart.dayMaster]} ${E[stemElement(chart.dayMaster)]}`,
        elementPercent: Object.fromEntries(E.map((n, i) => [n, chart.elements[i]])),
        tenGodStems: {
            year: TEN_GOD_NAMES[chart.tenGods.year].en, month: TEN_GOD_NAMES[chart.tenGods.month].en,
            hour: chart.tenGods.hour ? TEN_GOD_NAMES[chart.tenGods.hour].en : null,
        },
        tenGodGroupPercent: chart.groupShare,
        strength: chart.strength,
        monthBranchSupportsDayMaster: chart.monthSupports,
        usefulElement: E[chart.useful],
        helperElement: E[chart.helper],
        luckCycles: { direction: chart.luck.forward ? 'forward' : 'backward', startAge: chart.luck.startAge, current: cycle ? han(cycle.pillar) : null, age },
        currentYearPillar: han(t.yearPillar),
        // The year pillar changes at Lap Xuan (early February), not on 1 January.
        nextYearPillar: `${han({ stem: (t.yearPillar.stem + 1) % 10, branch: (t.yearPillar.branch + 1) % 12 })}, begins at the next Lap Xuan (early February)`,
        nextYearGroup: tenGodGroup(chart.dayMaster, (t.yearPillar.stem + 1) % 10),
        todayPillar: han(t.dayPillar),
        nearSolarTermBoundary: chart.nearBoundary,
    };
}

export interface DailyFortune {
    reading: DailyReading;
    summary: string;
    career: string;
    love: string;
    health: string;
    luckyNumber: string;
    luckyTime: string;
    luckyColor: string;
    score: number;
    stars: number;
    todayLabel: string;
    relationName: string;
}

/** Daily reading text for a zodiac sign, refined by the birth chart when the date is known. */
export function buildDailyFortune(
    zodiacId: string,
    lang: Lang,
    birth?: { year: number; month: number; day: number; hour: number | null } | null,
    at: Date = new Date(),
): DailyFortune {
    let chart: Chart | null = null;
    let branch = Math.max(0, ZODIAC_IDS.indexOf(zodiacId));
    if (birth && isValidDate(birth.day, birth.month, birth.year)) {
        chart = computeChart({ ...birth, gender: 'male' });
        branch = zodiacBranchOf(birth.year, birth.month, birth.day);
    }
    const reading = dailyReading(branch, chart, at);
    const rel = RELATION_TEXT[reading.relation];
    const advice = ELEMENT_ADVICE[lang][reading.luckyElement];
    const t = reading.today;

    const firstHours = reading.luckyHours.filter(h => h >= 3 && h <= 10).slice(0, 2);
    const luckyTime = (firstHours.length ? firstHours : reading.luckyHours.slice(0, 2)).map(branchHourRange).join(', ');
    const seed = t.solar.year * 372 + t.solar.month * 31 + t.solar.day + branch * 7 + (chart ? chart.dayMaster * 13 : 0);
    const luckyNumber = String(elementNumbers([reading.luckyElement], 55, 1, seed)[0] ?? 8).padStart(2, '0');

    const themeText = reading.theme ? ` ${PERIOD_TEXT[reading.theme][lang]}` : '';
    const lunarLabel = `${t.lunar.day}/${t.lunar.month}${t.lunar.leap ? '+' : ''}`;
    const todayLabel = lang === 'kr'
        ? `${t.solar.month}월 ${t.solar.day}일 · 음력 ${lunarLabel} · ${pillarLabel(t.dayPillar, lang)}일`
        : lang === 'vn'
            ? `${t.solar.day}/${t.solar.month} · Âm lịch ${lunarLabel} · Ngày ${pillarLabel(t.dayPillar, lang)}`
            : `${t.solar.day}/${t.solar.month} · Lunar ${lunarLabel} · ${pillarLabel(t.dayPillar, lang)} day`;

    return {
        reading,
        summary: rel.summary[lang],
        career: `${rel.work[lang]}${themeText}`,
        love: rel.love[lang],
        health: HEALTH_TEXT[lang].replace('{body}', advice.body).replace('{act}', advice.act),
        luckyNumber,
        luckyTime,
        luckyColor: advice.color,
        score: reading.score,
        stars: reading.stars,
        todayLabel,
        relationName: rel.name[lang],
    };
}
