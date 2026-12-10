
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useDialog } from '../utils/useDialog';
import { DreamInterpretation } from '../types';
import LottoRecommendation from './LottoRecommendation';
import { Language } from './Header';
import { VinaLuckEngine } from '../utils/VinaLuckEngine';
import { AiService, AiDream } from '../services/ai';
import { GlobalTranslation } from '../contexts/LanguageContext';
import { BookOpen, Sparkles, ArrowLeft, Bot, Moon } from 'lucide-react';

const EMOTION_LABEL: Record<string, Record<string, string>> = {
    fear: { vn: 'Sợ hãi', en: 'Afraid', kr: '무서움' },
    joy: { vn: 'Vui vẻ', en: 'Happy', kr: '기쁨' },
    anxiety: { vn: 'Lo lắng', en: 'Worried', kr: '걱정' },
    neutral: { vn: 'Bình thường', en: 'Neutral', kr: '보통' },
    confused: { vn: 'Kỳ lạ', en: 'Strange', kr: '이상함' },
};

interface DreamResultModalProps {
    isOpen: boolean;
    onBack: () => void;
    data: DreamInterpretation | null;
    userZodiacId?: string;
    t: GlobalTranslation;
    lang: Language;
    inputEmotion?: string; // Passed from parent
}

const DreamResultModal: React.FC<DreamResultModalProps> = ({ isOpen, onBack, data, userZodiacId, t, lang, inputEmotion = 'neutral' }) => {

    const [isLoading, setIsLoading] = useState(false);
    const [aiResult, setAiResult] = useState<AiDream | null>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    useDialog(rootRef, isOpen && !!data && !isLoading, onBack);

    // Effect: When Modal opens with new data, trigger API call
    useEffect(() => {
        if (isOpen && data) {
            let alive = true;
            setIsLoading(true);
            setAiResult(null);
            AiService.dream(data.keyword, inputEmotion, lang).then(result => {
                if (!alive) return;
                setAiResult(result);
                setIsLoading(false);
            });
            return () => { alive = false; };
        }
    }, [isOpen, data, inputEmotion, lang]);

    // Fallback Logic (Local Engine)
    const localTranslatedData = useMemo(() => {
        if (!data) return null;
        return VinaLuckEngine.interpretDream(data.keyword, lang);
    }, [data, lang]);

    const localNumbers = useMemo(() => {
        if (!data) return [];
        return VinaLuckEngine.analyzeDream(data.keyword, userZodiacId);
    }, [data, userZodiacId]);


    if (!isOpen || !data) return null;

    const L = {
        vn: { loading: 'Đang tra Sổ Mơ...', loadingSub: 'Đang giải mã giấc mơ', aiTitle: 'Giải mã có AI hỗ trợ', aiSub: 'Dựa trên Sổ Mơ và cảm xúc của bạn', feeling: 'Cảm xúc', good: 'Điềm lành', mixed: 'Điềm trung bình', caution: 'Nên thận trọng', numbers: 'Con số từ Sổ Mơ', note: 'Số theo bảng Sổ Mơ dân gian và hành của ngày hôm nay. Chỉ để giải trí; xổ số là ngẫu nhiên.' },
        en: { loading: 'Looking up the dream book...', loadingSub: 'Reading your dream', aiTitle: 'AI-assisted reading', aiSub: 'Based on the dream book and how you felt', feeling: 'Feeling', good: 'Good omen', mixed: 'Mixed omen', caution: 'Take care', numbers: 'Dream-book numbers', note: 'Numbers follow the folk dream book and the element of today. For fun only; lottery draws are random.' },
        kr: { loading: '해몽 자료를 찾는 중...', loadingSub: '꿈을 풀이하고 있습니다', aiTitle: 'AI 보조 해몽', aiSub: '해몽 자료와 꿈에서 느낀 감정을 바탕으로', feeling: '감정', good: '길몽', mixed: '보통', caution: '조심', numbers: '해몽 숫자', note: '베트남 민간 해몽 숫자표와 오늘의 오행에 따른 숫자입니다. 재미로만 보세요. 복권 추첨은 무작위입니다.' },
    }[lang];


    // --- RENDER LOGIC ---

    // 1. Loading State
    if (isLoading) {
        return (
            <div role="status" className="absolute inset-0 z-50 flex flex-col bg-white animate-fade-in items-center justify-center">
                <div className="flex flex-col items-center gap-4 text-center p-8">
                    <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center relative">
                        <Bot size={40} className="text-primary animate-pulse" />
                        <div className="absolute inset-0 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-xl font-bold font-heading text-gray-800">{L.loading}</h3>
                        <p className="text-sm text-gray-500 font-normal max-w-[250px]">{L.loadingSub}: "{data.keyword}"</p>
                    </div>
                </div>
            </div>
        );
    }

    // 2. Decide Source (AI vs Local)
    // Numbers always come from the dream book; the AI only adds prose.
    const isAi = !!aiResult;
    const local = localTranslatedData!;
    const displayData = {
        keyword: data.keyword,
        description: isAi ? aiResult!.detailed_analysis : local.description,
        omen: isAi ? aiResult!.summary : (local.summary ?? ''),
        luckyNumbers: localNumbers.map(n => n.toString().padStart(2, '0')),
        advice: isAi ? aiResult!.action_advice : local.advice.do,
        direction: local.direction,
        time: local.time,
        imageUrl: local.imageUrl,
    };
    const omenLevel = local.omenLevel ?? 'mixed';
    const omenStyle = omenLevel === 'good' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : omenLevel === 'caution' ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-stone-50 border-stone-200 text-stone-800';

    const narrativeSegments = displayData.description.split('\n\n');
    const displayNumbers = Array.isArray(displayData.luckyNumbers) ? displayData.luckyNumbers : [];

    return (
        <div ref={rootRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t.dream.modalTitle} className="absolute inset-0 z-50 flex flex-col bg-white overflow-hidden animate-slide-in-right outline-none">

            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200 px-4 py-2 flex items-center gap-3 h-14">
                <button
                    type="button"
                    onClick={onBack}
                    aria-label={t.common.back}
                    className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl bg-gray-50 text-gray-500 hover:text-primary hover:bg-gray-100 transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-gray-900 font-bold font-heading text-base leading-none tracking-tight">
                        {isAi ? L.aiTitle : t.dream.modalTitle}
                    </h1>
                    <p className="text-[11px] text-text-sub font-normal">
                        {isAi ? L.aiSub : t.dream.detailSub}
                    </p>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto no-scrollbar pb-32 w-full bg-white">
                <main className="flex flex-col gap-4 p-4 w-full">
                    <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col items-center relative overflow-hidden">

                        {/* Image */}
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 border ${omenStyle}`} aria-hidden="true">
                            <Moon size={36} strokeWidth={1.5} />
                        </div>

                        {/* Title: H2 Style */}
                        <h2 className="text-2xl font-bold font-heading text-gray-900 mb-1 text-center capitalize">{displayData.keyword}</h2>

                        {/* Emotion Context Badge */}
                        <div className="flex items-center gap-2 mb-4 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                            <span className="text-xs text-gray-500 font-normal">{L.feeling}: </span>
                            <span className="text-xs font-semibold text-gray-800">{EMOTION_LABEL[inputEmotion]?.[lang] ?? inputEmotion}</span>
                        </div>

                        {/* Summary / Omen: H3 Style */}
                        <div className={`w-full border p-4 rounded-xl text-center mb-6 ${omenStyle}`}>
                            <span className="block text-[11px] font-bold tracking-wide mb-1">{L[omenLevel]}</span>
                            <p className="font-semibold text-sm leading-relaxed">{displayData.omen}</p>
                        </div>

                        {/* Detailed Analysis: Body Style */}
                        <div className="space-y-4 text-left w-full px-1">
                            {isAi ? (
                                <p className="text-sm leading-loose text-gray-600 font-normal whitespace-pre-line">
                                    {displayData.description}
                                </p>
                            ) : (
                                narrativeSegments.map((segment, idx) => (
                                    <div key={idx} className="flex gap-4">
                                        <div className="mt-1 shrink-0 w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                                            {idx === 0 ? <BookOpen size={16} /> : <Sparkles size={16} />}
                                        </div>
                                        <p className="text-sm leading-relaxed text-gray-600 font-normal">{segment}</p>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Lotto Recommendation */}
                        <div className="w-full mt-6">
                            <LottoRecommendation lang={lang} seedNumbers={displayNumbers} />
                        </div>
                    </section>

                    {/* Lucky Numbers Hero */}
                    <section className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center">
                        <span className="text-[11px] font-bold text-gray-500 tracking-wide">{L.numbers}</span>
                        <div className="flex flex-wrap justify-center gap-2 py-4">
                            {displayNumbers.map((num, i) => (
                                <div key={i} className="w-11 h-11 rounded-full bg-primary text-white font-bold text-base flex items-center justify-center tabular-nums">
                                    {num}
                                </div>
                            ))}
                        </div>
                        <p className="text-[11px] text-gray-500 leading-relaxed mt-1">{L.note}</p>
                    </section>

                    {/* Action Advice */}
                    <section className="bg-white rounded-xl p-5 border border-gray-100">
                        <h3 className="text-sm font-semibold font-heading text-gray-800 uppercase mb-4">{t.dream.advice}</h3>
                        <div className="flex gap-3 p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 items-start">
                            <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0 mt-0.5">
                                <Sparkles size={14} fill="currentColor" />
                            </div>
                            <span className="font-semibold text-green-900 text-sm">{displayData.advice}</span>
                        </div>
                    </section>

                </main>
            </div>
        </div>
    );
};

export default DreamResultModal;
