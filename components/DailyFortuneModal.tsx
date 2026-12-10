import React, { useMemo, useState, useEffect, useRef } from 'react';
import { ZodiacFortune } from '../types';
import LottoRecommendation from './LottoRecommendation';
import { Language } from './Header';
import { VinaLuckEngine } from '../utils/VinaLuckEngine';
import { AiService, AiFortune } from '../services/ai';
import { Loader2, Sparkles, X, ChevronDown, Calendar, Wallet, Heart, Activity, ArrowLeft, Clock, Palette } from 'lucide-react';
import { GlobalTranslation } from '../contexts/LanguageContext';
import { useDialog } from '../utils/useDialog';

interface DailyFortuneModalProps {
    isOpen: boolean;
    onBack: () => void;
    data: ZodiacFortune | null;
    birthYear?: number;
    t: GlobalTranslation;
    lang: Language;
}

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1940 + 1 }, (_, i) => THIS_YEAR - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const HOURS = Array.from({ length: 24 }, (_, i) => i);

const DailyFortuneModal: React.FC<DailyFortuneModalProps> = ({ isOpen, onBack, data, birthYear, t, lang }) => {
    const [isAnalyzed, setIsAnalyzed] = useState(false);
    const [showSheet, setShowSheet] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [deepInput, setDeepInput] = useState({ year: '1996', month: '1', day: '1', hour: '9' });
    const [aiResult, setAiResult] = useState<AiFortune | null>(null);

    // Trigger to force lottery reset/refresh
    const [resetKey, setResetKey] = useState(0);

    const scrollRef = useRef<HTMLDivElement>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const sheetRef = useRef<HTMLDivElement>(null);
    useDialog(rootRef, isOpen && !!data, onBack);
    useDialog(sheetRef, showSheet, () => setShowSheet(false));

    useEffect(() => {
        if (isOpen && data) {
            setIsAnalyzed(false);
            setShowSheet(false);
            setAiResult(null);
            let initialYear = 2008;
            if (birthYear) {
                initialYear = birthYear;
            } else {
                for (let y = 2008; y >= 1960; y--) {
                    if (VinaLuckEngine.getZodiacFromYear(y) === data.id) {
                        initialYear = y;
                        break;
                    }
                }
            }
            setDeepInput({
                year: initialYear.toString(),
                month: (new Date().getMonth() + 1).toString(),
                day: new Date().getDate().toString(),
                hour: '9'
            });
        }
    }, [isOpen, data, birthYear]);

    const handleAnalyze = async () => {
        setIsAnalyzing(true);
        setAiResult(null);

        if (data) {
            const aiData = await AiService.fortune({ zodiacId: data.id, ...deepInput }, lang);
            if (aiData) setAiResult(aiData);
        }

        setIsAnalyzed(true);
        setShowSheet(false);
        setIsAnalyzing(false);
        setResetKey(prev => prev + 1);

        if (scrollRef.current) {
            scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const dailyStats = useMemo(() => {
        if (!data) return null;
        const deepStats = isAnalyzed ? { month: parseInt(deepInput.month), day: parseInt(deepInput.day), hour: parseInt(deepInput.hour) } : undefined;
        const yearToUse = isAnalyzed ? parseInt(deepInput.year) : (birthYear || parseInt(deepInput.year));
        return VinaLuckEngine.getDailyFortune(data.id, yearToUse, deepStats, lang);
    }, [data, isAnalyzed, deepInput, birthYear, lang]);

    if (!isOpen || !data || !dailyStats) return null;

    // --- Prepare Data for Display ---
    // Numbers, colour, hours and score always come from the calendar calculation; the AI only rewrites the prose.
    const displayData = {
        summary: aiResult?.summary ?? dailyStats.fortuneText,
        career: aiResult?.career ?? dailyStats.career,
        love: aiResult?.love ?? dailyStats.love,
        health: aiResult?.health ?? dailyStats.health,
        luckyNumber: dailyStats.luckyNumber,
        luckyTime: dailyStats.luckyTime,
        luckyColor: dailyStats.luckyColor,
        score: dailyStats.score,
        action: aiResult?.action_advice ?? null,
    };
    const L = {
        vn: { score: 'Điểm', number: 'Số hợp', color: 'Màu hợp', time: 'Giờ hoàng đạo', work: 'Sự nghiệp & Tài lộc', love: 'Tình duyên & Gia đạo', health: 'Sức khỏe & Tinh thần', day: 'Ngày', month: 'Tháng', hour: 'Giờ', basis: 'Tính theo ngày ' , note: 'Tính từ can chi của ngày hôm nay so với tuổi của bạn. Chỉ để tham khảo.' },
        en: { score: 'Score', number: 'Number', color: 'Colour', time: 'Good hours', work: 'Work & Money', love: 'Love & Family', health: 'Health & Mind', day: 'Day', month: 'Month', hour: 'Hour', basis: '', note: 'Calculated from today\'s day pillar against your birth year. For reference only.' },
        kr: { score: '점수', number: '맞는 숫자', color: '맞는 색', time: '길한 시간', work: '일과 재물', love: '애정과 가정', health: '건강과 마음', day: '일', month: '월', hour: '시', basis: '', note: '오늘의 일진과 내 띠의 관계로 계산했습니다. 참고용입니다.' },
    }[lang];

    return (
        <div ref={rootRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t.fortune.modalTitle} className="absolute inset-0 z-50 flex flex-col bg-white overflow-hidden animate-slide-in-right outline-none">

            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md px-4 py-3 flex items-center gap-3 shrink-0 border-b border-gray-100 shadow-sm">
                <button
                    type="button"
                    onClick={onBack}
                    aria-label={t.common.back}
                    className="w-11 h-11 shrink-0 bg-slate-50 hover:bg-slate-100 rounded-full flex items-center justify-center text-slate-600 transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
                <div className="flex flex-col">
                    <h1 className="text-slate-800 font-bold font-heading text-lg leading-none">
                        {t.fortune.modalTitle}
                    </h1>
                    <p className="text-gray-400 text-xs font-medium mt-0.5">
                        {aiResult ? t.fortune.interpretedByAi : t.header.fortuneSub}
                    </p>
                </div>

                {/* Score Badge */}
                <div className="ml-auto flex flex-col items-end">
                    <span className="text-[11px] font-semibold text-gray-500">{L.score}</span>
                    <span className={`text-xl font-black font-heading leading-none ${displayData.score >= 80 ? 'text-emerald-600' : displayData.score >= 60 ? 'text-amber-600' : 'text-stone-500'}`}>
                        {displayData.score}
                    </span>
                </div>
            </header>

            {/* Content */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar w-full bg-slate-50">
                <main className="flex flex-col p-4 gap-4 pb-20">

                    {/* 1. IDENTITY CARD */}
                    <section className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4 relative overflow-hidden">
                        
                        <div className="relative w-20 h-20 rounded-full border-4 border-white shadow-lg overflow-hidden shrink-0">
                            <img alt={data.name} className="w-full h-full object-cover" src={data.image} />
                        </div>

                        <div className="flex flex-col z-10">
                            <h2 className="text-2xl font-bold font-heading text-slate-800 uppercase">
                                {t.zodiac[data.id as keyof typeof t.zodiac]}
                            </h2>
                            <button
                                onClick={() => setShowSheet(true)}
                                className="flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-lg mt-1 w-fit hover:bg-slate-200 transition-colors"
                            >
                                <Calendar size={12} />
                                <span>{deepInput.year}</span>
                                <ChevronDown size={12} />
                            </button>
                        </div>
                    </section>

                    {/* 2. SUMMARY SECTION */}
                    <section className="bg-[#7A120E] rounded-2xl p-5 shadow-sm text-white relative overflow-hidden">
                        <div className="relative z-10 space-y-2">
                            <div className="flex items-center justify-between gap-2 text-accent">
                                <span className="text-xs font-bold tracking-wide">{dailyStats.relationName}</span>
                                <span className="text-[11px] font-medium text-white/75 tabular-nums">{dailyStats.todayLabel}</span>
                            </div>
                            <p className="text-[15px] font-medium leading-relaxed">
                                {displayData.summary}
                            </p>

                            {/* Action Advice Chip */}
                            {displayData.action && (
                                <div className="mt-3 bg-black/20 rounded-lg p-3 border border-white/10">
                                    <span className="block text-[11px] font-bold text-accent mb-0.5">{t.fortune.coreAdvice}</span>
                                    <span className="text-xs font-semibold">{displayData.action}</span>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* 3. LUCKY GRID */}
                    <section className="grid grid-cols-3 gap-3">
                        {/* Number */}
                        <div className="bg-white rounded-xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm border border-gray-100">
                            <div className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-1">
                                <Wallet size={16} />
                            </div>
                            <span className="text-[11px] font-semibold text-gray-500">{L.number}</span>
                            <span className="text-lg font-black text-slate-800">{displayData.luckyNumber}</span>
                        </div>
                        {/* Color */}
                        <div className="bg-white rounded-xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm border border-gray-100">
                            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-1">
                                <Palette size={16} />
                            </div>
                            <span className="text-[11px] font-semibold text-gray-500">{L.color}</span>
                            <span className="text-xs font-bold text-slate-800 text-center leading-tight line-clamp-2">{displayData.luckyColor}</span>
                        </div>
                        {/* Time */}
                        <div className="bg-white rounded-xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm border border-gray-100">
                            <div className="w-8 h-8 rounded-full bg-yellow-50 text-yellow-600 flex items-center justify-center mb-1">
                                <Clock size={16} />
                            </div>
                            <span className="text-[11px] font-semibold text-gray-500">{L.time}</span>
                            <span className="text-[11px] font-bold text-slate-800 text-center leading-tight tabular-nums">{displayData.luckyTime}</span>
                        </div>
                    </section>

                    {/* 4. DETAILED CARDS (Career, Love, Health) */}
                    <div className="space-y-3">
                        {/* Career */}
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex gap-4">
                            <div className="shrink-0 w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mt-1">
                                <Wallet size={20} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-800 mb-1">{L.work}</h3>
                                <p className="text-sm text-slate-600 leading-relaxed font-normal">{displayData.career}</p>
                            </div>
                        </div>

                        {/* Love */}
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex gap-4">
                            <div className="shrink-0 w-10 h-10 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center mt-1">
                                <Heart size={20} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-800 mb-1">{L.love}</h3>
                                <p className="text-sm text-slate-600 leading-relaxed font-normal">{displayData.love}</p>
                            </div>
                        </div>

                        {/* Health */}
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex gap-4">
                            <div className="shrink-0 w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center mt-1">
                                <Activity size={20} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-800 mb-1">{L.health}</h3>
                                <p className="text-sm text-slate-600 leading-relaxed font-normal">{displayData.health}</p>
                            </div>
                        </div>
                    </div>

                    <p className="text-[11px] text-slate-500 leading-relaxed px-1">{L.note}</p>

                    {/* 5. AI LOTTO RECS */}
                    <div className="mt-2">
                        <LottoRecommendation lang={lang} seedNumbers={[displayData.luckyNumber]} resetKey={resetKey} />
                    </div>

                    {/* CTA Button */}
                    <button
                        onClick={() => setShowSheet(true)}
                        className="w-full bg-slate-900 text-white rounded-xl py-4 font-bold shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                    >
                        <Sparkles size={18} className="text-yellow-400" />
                        <span>{t.fortune.ctaTitle}</span>
                    </button>

                </main>
            </div>

            {/* BOTTOM SHEET FOR INPUT */}
            {showSheet && (
                <div className="absolute inset-0 z-50 flex flex-col justify-end">
                    <div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
                        onClick={() => setShowSheet(false)}
                    ></div>
                    <div ref={sheetRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t.fortune.deepTitle} className="relative bg-white w-full rounded-t-[32px] p-6 pb-10 shadow-[0_-10px_40px_rgba(0,0,0,0.2)] animate-sheet-up z-10 outline-none">
                        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6"></div>

                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold font-heading text-slate-900">{t.fortune.deepTitle}</h3>
                            <button type="button" onClick={() => setShowSheet(false)} aria-label={t.common.close} className="w-11 h-11 flex items-center justify-center bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                                <X size={20} className="text-gray-600" />
                            </button>
                        </div>

                        <div className="space-y-5">
                            {/* Year Input */}
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">{t.fortune.yearLabel}</label>
                                <div className="relative">
                                    <select
                                        value={deepInput.year}
                                        onChange={(e) => setDeepInput({ ...deepInput, year: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-4 text-lg font-bold text-slate-800 outline-none focus:border-primary transition-colors appearance-none"
                                    >
                                        {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                                    </select>
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                                </div>
                            </div>

                            {/* Day/Month/Hour Grid */}
                            <div className="grid grid-cols-3 gap-3">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase text-center block">{L.day}</label>
                                    <div className="relative">
                                        <select value={deepInput.day} onChange={(e) => setDeepInput({ ...deepInput, day: e.target.value })} className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 px-2 text-center font-bold text-slate-800 appearance-none outline-none focus:border-primary">
                                            {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase text-center block">{L.month}</label>
                                    <div className="relative">
                                        <select value={deepInput.month} onChange={(e) => setDeepInput({ ...deepInput, month: e.target.value })} className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 px-2 text-center font-bold text-slate-800 appearance-none outline-none focus:border-primary">
                                            {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase text-center block">{L.hour}</label>
                                    <div className="relative">
                                        <select value={deepInput.hour} onChange={(e) => setDeepInput({ ...deepInput, hour: e.target.value })} className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 px-2 text-center font-bold text-slate-800 appearance-none outline-none focus:border-primary">
                                            {HOURS.map(h => <option key={h} value={h}>{h}:00</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleAnalyze}
                                disabled={isAnalyzing}
                                className="w-full h-14 bg-primary text-white rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                            >
                                {isAnalyzing ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        <span className="font-bold">{t.fortune.analyzing}</span>
                                    </>
                                ) : (
                                    <>
                                        <Sparkles size={20} className="text-yellow-300" fill="currentColor" />
                                        <span className="font-bold uppercase tracking-wide">{t.fortune.sheetBtn}</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DailyFortuneModal;