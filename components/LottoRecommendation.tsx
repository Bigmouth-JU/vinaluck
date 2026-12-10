
import React, { useState, useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { Language } from './Header';
import { VinaLuckEngine } from '../utils/VinaLuckEngine';

interface LottoRecommendationProps {
    lang: Language;
    seedNumbers: string[];
    resetKey?: number;
}

const TRANSLATIONS = {
    vn: {
        title: "Bộ số gợi ý",
        refresh: "Đổi số",
        noteSeed: "Bóng vàng là số lấy từ phần luận giải, các số còn lại được chọn ngẫu nhiên. Không làm tăng khả năng trúng thưởng.",
        noteRandom: "Các số được chọn ngẫu nhiên. Không làm tăng khả năng trúng thưởng.",
        lotto: "Lotto 5/35",
        mega: "Mega 6/45",
        power: "Power 6/55"
    },
    en: {
        title: "Suggested numbers",
        refresh: "New set",
        noteSeed: "Gold balls come from the reading; the rest are random. This does not improve your odds of winning.",
        noteRandom: "These numbers are random and do not improve your odds of winning.",
        lotto: "Lotto 5/35",
        mega: "Mega 6/45",
        power: "Power 6/55"
    },
    kr: {
        title: "추천 번호",
        refresh: "다시 뽑기",
        noteSeed: "노란 공은 풀이에서 나온 숫자이고 나머지는 무작위입니다. 당첨 확률을 높이지 않습니다.",
        noteRandom: "무작위로 뽑은 번호이며 당첨 확률을 높이지 않습니다.",
        lotto: "로또 5/35",
        mega: "메가 6/45",
        power: "파워 6/55"
    }
};

const BALL = "w-9 h-9 shrink-0 rounded-full shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.3),0_4px_6px_rgba(0,0,0,0.2)] border flex items-center justify-center font-black text-sm tabular-nums";
const RED = "border-white/30 bg-[radial-gradient(circle_at_30%_25%,#ef4444,#991b1b)] text-white";
const GOLD = "border-white/30 bg-[radial-gradient(circle_at_30%_25%,#facc15,#ca8a04)] text-red-950";
const SPECIAL = "border-red-300 bg-white text-red-800";

const pad = (n: number) => n.toString().padStart(2, '0');

/** A special number that does not repeat one of the main numbers. */
const pickSpecial = (max: number, main: string[]) => {
    let value = pad(Math.floor(Math.random() * max) + 1);
    while (main.includes(value)) value = pad(Math.floor(Math.random() * max) + 1);
    return value;
};

const LottoRecommendation: React.FC<LottoRecommendationProps> = ({ lang, seedNumbers, resetKey = 0 }) => {
    const [internalRefresh, setInternalRefresh] = useState(0);
    const [results, setResults] = useState<{
        lotto: { main: string[]; special: string };
        mega: string[];
        power: { main: string[]; special: string };
    } | null>(null);

    const t = TRANSLATIONS[lang];

    useEffect(() => {
        const lottoMain = VinaLuckEngine.generateSmartLotto('lotto', seedNumbers);
        const powerMain = VinaLuckEngine.generateSmartLotto('power', seedNumbers);
        setResults({
            lotto: { main: lottoMain, special: pad(Math.floor(Math.random() * 35) + 1) },
            mega: VinaLuckEngine.generateSmartLotto('mega', seedNumbers),
            power: { main: powerMain, special: pickSpecial(55, powerMain) }
        });
    }, [seedNumbers, resetKey, internalRefresh]);

    if (!results) return null;

    const row = (label: string, main: string[], special?: string) => (
        <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-gray-700">{label}</span>
            <div className="flex flex-wrap items-center gap-2">
                {main.map((num, i) => (
                    <div key={i} className={`${BALL} ${seedNumbers.includes(num) ? GOLD : RED}`}>{num}</div>
                ))}
                {special && (
                    <>
                        <div className="w-px h-6 bg-gray-300 mx-1" aria-hidden="true"></div>
                        <div className={`${BALL} ${SPECIAL}`}>{special}</div>
                    </>
                )}
            </div>
        </div>
    );

    return (
        <div className="w-full bg-white rounded-xl border-2 border-primary/10 overflow-hidden shadow-sm mt-4">
            <div className="bg-primary/5 pl-4 pr-2 py-1.5 flex items-center justify-between border-b border-primary/10">
                <h3 className="text-sm font-bold font-heading text-primary tracking-wide">{t.title}</h3>
                <button
                    type="button"
                    onClick={() => setInternalRefresh(prev => prev + 1)}
                    className="flex items-center gap-1.5 min-h-[44px] text-xs font-bold text-primary px-3 rounded-lg active:scale-95 transition-transform hover:bg-primary/10"
                >
                    <RotateCcw size={14} aria-hidden="true" />
                    {t.refresh}
                </button>
            </div>

            <div className="p-4 space-y-4">
                {row(t.lotto, results.lotto.main, results.lotto.special)}
                <div className="h-px bg-gray-100 w-full"></div>
                {row(t.mega, results.mega)}
                <div className="h-px bg-gray-100 w-full"></div>
                {row(t.power, results.power.main, results.power.special)}
                <p className="text-xs leading-relaxed text-gray-600 pt-1">
                    {seedNumbers.length > 0 ? t.noteSeed : t.noteRandom}
                </p>
            </div>
        </div>
    );
};

export default LottoRecommendation;
