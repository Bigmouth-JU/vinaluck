import { DreamInterpretation } from '../types';
import { FateResult } from '../components/FateCardModal';
import { STEMS, BRANCHES, ZODIAC_IDS, today, hoangDaoHours, branchHourRange, stemElement, elementNumbers } from './bazi';
import { buildSajuReport, buildDailyFortune, parseBirth, isValidDate } from './sajuReport';
import { ELEMENT_ADVICE } from '../knowledge/sajuRules';
import { findDream, dreamNumbers } from '../knowledge/dreamBook';

// --- VinaLuck Logic Engine ---
// Offline readings. Every result is calculated from the calendar (Four Pillars, lunar date,
// day pillar) or looked up in the dream book. Nothing here is a random "fortune".

type Lang = 'vn' | 'en' | 'kr';

const DREAM_IMAGES: Record<string, string> = {
    animal: 'https://cdn-icons-png.flaticon.com/512/1998/1998610.png',
    money: 'https://cdn-icons-png.flaticon.com/512/2489/2489756.png',
    water: 'https://cdn-icons-png.flaticon.com/512/414/414974.png',
    fire: 'https://cdn-icons-png.flaticon.com/512/785/785116.png',
    default: 'https://cdn-icons-png.flaticon.com/512/1251/1251559.png',
};

const UNKNOWN_DREAM: Record<Lang, { summary: string; body: string[] }> = {
    vn: {
        summary: 'Hình ảnh này chưa có trong Sổ Mơ, nên phần dưới chỉ là gợi ý chung.',
        body: [
            'Sổ Mơ dân gian chưa ghi hình ảnh này. Theo cách hiểu truyền thống, giấc mơ phản chiếu điều bạn đang bận lòng nhiều nhất trong những ngày qua.',
            'Hãy nhớ lại cảm giác khi tỉnh dậy: nhẹ nhõm thường ứng với việc sắp được gỡ, nặng nề là lời nhắc nên chậm lại.',
            'Thử mô tả bằng một hình ảnh cụ thể hơn (con vật, đồ vật, người) để tra được số và ý nghĩa trong Sổ Mơ.',
        ],
    },
    en: {
        summary: 'This image is not in the dream book yet, so what follows is only a general reading.',
        body: [
            'The folk dream book has no entry for this image. In the traditional view, a dream mirrors what has been weighing on you most these past days.',
            'Recall how you felt on waking: relief usually goes with a matter about to ease, heaviness is a reminder to slow down.',
            'Try a more concrete image (an animal, an object, a person) to look up its numbers and meaning.',
        ],
    },
    kr: {
        summary: '이 꿈은 아직 해몽 자료에 없어 아래는 일반적인 풀이입니다.',
        body: [
            '전통 해몽 자료에 이 장면은 실려 있지 않습니다. 옛 풀이에서는 꿈을 요즘 가장 마음에 걸린 일이 비친 것으로 봅니다.',
            '깨어났을 때의 기분을 떠올려 보세요. 홀가분했다면 일이 풀릴 조짐, 무거웠다면 속도를 늦추라는 뜻으로 봅니다.',
            '동물, 물건, 사람처럼 더 구체적인 장면으로 입력하면 숫자와 뜻을 찾을 수 있습니다.',
        ],
    },
};

const DREAM_NOTE: Record<Lang, string> = {
    vn: 'Con số theo bảng Sổ Mơ dân gian: {nums}. Đây là tín ngưỡng dân gian để tham khảo cho vui; kết quả xổ số là ngẫu nhiên.',
    en: 'Numbers from the folk dream book: {nums}. This is folklore for fun; lottery draws are random.',
    kr: '베트남 민간 해몽 숫자표(Sổ Mơ)의 숫자: {nums}. 재미로 보는 민속 자료이며 복권 추첨은 무작위입니다.',
};

function hashString(text: string): number {
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = text.charCodeAt(i) + ((hash << 5) - hash);
    return Math.abs(hash);
}

const two = (n: number) => n.toString().padStart(2, '0');

export const VinaLuckEngine = {
    /** Zodiac by calendar year only. Use getZodiacFromDate when the full birth date is known. */
    getZodiacFromYear: (year: number): string => ZODIAC_IDS[(((year - 4) % 12) + 12) % 12],

    getDreamImage: (keyword: string): string => {
        const entry = findDream(keyword);
        if (!entry) return DREAM_IMAGES.default;
        if (['wealthgod', 'blood', 'excrement'].includes(entry.id)) return DREAM_IMAGES.money;
        if (['water', 'fish', 'blackfish'].includes(entry.id)) return DREAM_IMAGES.water;
        if (entry.id === 'kitchengod') return DREAM_IMAGES.fire;
        return entry.type === 'animal' ? DREAM_IMAGES.animal : DREAM_IMAGES.default;
    },

    /** Six numbers (1-55): the dream-book family first, then numbers of today's element. Same dream, same day, same result. */
    analyzeDream: (input: string, zodiacId: string = 'generic'): number[] => {
        const keyword = input.toLowerCase().trim();
        const entry = findDream(keyword);
        const t = today();
        const results = new Set<number>(entry ? dreamNumbers(entry, 55) : []);
        const seed = hashString(`${keyword}-${t.solar.year}-${t.solar.month}-${t.solar.day}-${zodiacId}`);
        const dayEl = stemElement(t.dayPillar.stem);
        for (const n of elementNumbers([dayEl, (dayEl + 1) % 5, (dayEl + 4) % 5], 55, 12, seed)) {
            if (results.size >= 6) break;
            results.add(n);
        }
        return Array.from(results).sort((a, b) => a - b);
    },

    interpretDream: (input: string, lang: Lang = 'vn'): DreamInterpretation => {
        const keyword = input.trim();
        const lowerKey = keyword.toLowerCase();
        const entry = findDream(lowerKey);
        const t = today();
        const advice = ELEMENT_ADVICE[lang][stemElement(t.dayPillar.stem)];
        const hour = hoangDaoHours(t.dayPillar.branch).find(h => h >= 3 && h <= 10) ?? hoangDaoHours(t.dayPillar.branch)[0];

        const family = entry ? dreamNumbers(entry, 99) : [];
        const description = entry
            ? `${entry.meaning[lang]}\n\n${DREAM_NOTE[lang].replace('{nums}', family.map(two).join(' - '))}`
            : UNKNOWN_DREAM[lang].body.join('\n\n');
        const numbers = entry ? family : VinaLuckEngine.analyzeDream(keyword).slice(0, 3);

        const doText = { vn: `Nên: ${advice.act}`, en: `Do: ${advice.act}`, kr: `권장: ${advice.act}` }[lang];
        const avoidText = { vn: 'Tránh quyết định tiền bạc chỉ vì một giấc mơ', en: 'Avoid money decisions based on a dream alone', kr: '꿈만 믿고 돈과 관련된 결정을 내리지 마세요' }[lang];

        return {
            id: `dream-${hashString(lowerKey)}`,
            keyword: keyword.charAt(0).toUpperCase() + keyword.slice(1),
            vietnameseKeyword: lowerKey,
            type: entry?.type ?? 'abstract',
            imageUrl: VinaLuckEngine.getDreamImage(lowerKey),
            icon: 'auto_awesome',
            omen: entry?.omen === 'caution' ? 'Bad' : 'Good',
            omenLevel: entry?.omen ?? 'mixed',
            summary: entry ? entry.meaning[lang].split(/(?<=[.。!?])\s/)[0] : UNKNOWN_DREAM[lang].summary,
            known: !!entry,
            description,
            luckyNumbers: numbers.map(two).join(' - '),
            direction: advice.direction,
            time: branchHourRange(hour),
            advice: { do: doText, avoid: avoidText },
            luckyItem: {
                name: advice.color,
                action: lang === 'vn' ? 'Mua' : lang === 'kr' ? '구매' : 'Buy',
                color: advice.color.toUpperCase(),
            },
        };
    },

    /** Daily reading from today's day pillar against the birth-year branch (and the day master when the date is known). */
    getDailyFortune: (zodiacId: string, birthYear?: number, deepStats?: { month: number; day: number; hour: number }, lang: Lang = 'vn') => {
        const birth = birthYear && deepStats && isValidDate(deepStats.day, deepStats.month, birthYear)
            ? { year: birthYear, month: deepStats.month, day: deepStats.day, hour: deepStats.hour }
            : null;
        const f = buildDailyFortune(zodiacId, lang, birth);
        const colorCodes = ['#22c55e', '#ef4444', '#ca8a04', '#94a3b8', '#3b82f6'];
        return {
            luckyNumber: f.luckyNumber,
            stars: f.stars,
            score: f.score,
            fortuneText: f.summary,
            career: f.career,
            love: f.love,
            health: f.health,
            luckyColor: f.luckyColor,
            luckyColorCode: colorCodes[f.reading.luckyElement],
            luckyTime: f.luckyTime,
            todayLabel: f.todayLabel,
            relationName: f.relationName,
            forYear: birthYear,
            isDeep: !!birth,
        };
    },

    /** A random quick pick that keeps any seed numbers that fit the game. */
    generateSmartLotto: (type: 'mega' | 'power' | 'lotto', seedNumbers: string[]): string[] => {
        const max = type === 'mega' ? 45 : type === 'power' ? 55 : 35;
        const count = type === 'lotto' ? 5 : 6;
        const resultPool = new Set<number>();
        for (const seed of seedNumbers) {
            const num = parseInt(seed);
            if (!isNaN(num) && num > 0 && num <= max) {
                resultPool.add(num);
                if (resultPool.size >= count) break;
            }
        }
        while (resultPool.size < count) resultPool.add(Math.floor(Math.random() * max) + 1);
        return Array.from(resultPool).sort((a, b) => a - b).map(two);
    },

    /** Four Pillars reading calculated from the birth data. */
    analyzeFate: (name: string, gender: string, day: string, month: string, year: string, time: string, topic: string, _specificConcern?: string, lang: Lang = 'vn'): FateResult => {
        const input = parseBirth(day, month, year, time, gender);
        const report = buildSajuReport(input, topic, lang);
        const c = report.chart;
        const names = lang === 'kr' ? { s: STEMS.kr, b: BRANCHES.kr } : lang === 'en' ? { s: STEMS.en, b: BRANCHES.en } : { s: STEMS.vn, b: BRANCHES.vn };
        const cell = (p: { stem: number; branch: number } | null) => p
            ? { stem: names.s[p.stem], branch: names.b[p.branch], han: `${STEMS.han[p.stem]}${BRANCHES.han[p.branch]}` }
            : { stem: '?', branch: '?', han: '' };
        const genderLabel = input.gender === 'male'
            ? (lang === 'vn' ? 'Nam' : lang === 'kr' ? '남성' : 'Male')
            : (lang === 'vn' ? 'Nữ' : lang === 'kr' ? '여성' : 'Female');

        return {
            source: 'local',
            name,
            info: `${genderLabel} • ${day}/${month}/${year}${input.hour !== null ? ` • ${input.hour}:00` : ''}`,
            advice: report.markdown,
            luckyNumbers: report.luckyNumbers,
            luckyDirection: report.luckyDirection,
            luckyColor: report.luckyColor,
            fiveElements: { moc: c.elements[0], hoa: c.elements[1], tho: c.elements[2], kim: c.elements[3], thuy: c.elements[4] },
            fourPillars: { year: cell(c.pillars.year), month: cell(c.pillars.month), day: cell(c.pillars.day), time: cell(c.pillars.hour) },
        };
    },
};
