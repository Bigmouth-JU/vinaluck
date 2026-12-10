import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useDialog } from '../utils/useDialog';
import { Sparkles, X, Mail, Compass, Palette, Loader2, Bot } from 'lucide-react';
import { GlobalTranslation, useLanguage } from '../contexts/LanguageContext';
import { AiService, AiSaju } from '../services/ai';
import { VinaLuckEngine } from '../utils/VinaLuckEngine';

export interface FateInputData {
    name: string;
    gender: 'male' | 'female';
    day: string;
    month: string;
    year: string;
    time: string;
    /** Topic id: money, love, career, health, exam, relation */
    topic?: string;
    /** Topic label in the current language */
    category: string;
    question: string;
}

export interface FiveElements {
    kim: number;
    moc: number;
    thuy: number;
    hoa: number;
    tho: number;
}

export interface Pillar {
    stem: string;
    branch: string;
    /** Chinese characters of the pillar, e.g. 甲子 */
    han?: string;
}

export interface FourPillars {
    year: Pillar;
    month: Pillar;
    day: Pillar;
    time: Pillar;
}

export interface FateResult {
    source: 'local' | 'ai';
    name: string;
    info: string;
    /** Markdown reading calculated from the chart */
    advice: string;
    luckyNumbers?: string[];
    elementAnalysis?: string;
    luckyDirection?: string;
    luckyColor?: string;
    fiveElements?: FiveElements;
    fourPillars?: FourPillars;
}

interface FateCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    inputData?: FateInputData | null;
    localResult?: FateResult | null;
    t: GlobalTranslation;
}

type Stage = 'loading' | 'ready' | 'open';
type AiState = 'pending' | 'done' | 'none';

const TEXT = {
    vn: {
        badge: 'Lá số Bát Tự', casting: 'ĐANG LẬP LÁ SỐ...', castingSub: 'Tính tứ trụ theo tiết khí và âm lịch', ready: 'LÁ SỐ ĐÃ XONG', readySub: 'Chạm để mở',
        pillars: 'Tứ trụ', year: 'Năm', month: 'Tháng', day: 'Ngày', hour: 'Giờ', dayMaster: 'Nhật chủ', elements: 'Ngũ hành',
        reading: 'Luận giải theo lá số', ai: 'Luận giải mở rộng của AI', aiPending: 'AI đang viết phần luận giải mở rộng...', aiNote: 'AI diễn giải dựa trên lá số đã tính ở trên.',
        essence: 'Cốt cách', answer: 'Trả lời câu hỏi', todo: 'Nên làm', direction: 'Hướng hợp', color: 'Màu hợp', numbers: 'Số theo dụng thần',
        numbersNote: 'Số chọn theo Hà Đồ của hành dụng thần, mang ý nghĩa văn hóa. Xổ số là ngẫu nhiên.', close: 'Đóng',
        el: { moc: 'Mộc', hoa: 'Hỏa', tho: 'Thổ', kim: 'Kim', thuy: 'Thủy' },
    },
    en: {
        badge: 'Four Pillars chart', casting: 'CASTING YOUR CHART...', castingSub: 'Working out the pillars from solar terms and the lunar calendar', ready: 'YOUR CHART IS READY', readySub: 'Tap to open',
        pillars: 'Four pillars', year: 'Year', month: 'Month', day: 'Day', hour: 'Hour', dayMaster: 'Day master', elements: 'Five elements',
        reading: 'Reading from the chart', ai: 'Extended AI reading', aiPending: 'The AI is writing an extended reading...', aiNote: 'The AI explains the chart calculated above.',
        essence: 'Character', answer: 'Your question', todo: 'What to do', direction: 'Direction', color: 'Colour', numbers: 'Numbers of your useful element',
        numbersNote: 'Picked from the He Tu numbers of your useful element, a cultural association. Lottery draws are random.', close: 'Close',
        el: { moc: 'Wood', hoa: 'Fire', tho: 'Earth', kim: 'Metal', thuy: 'Water' },
    },
    kr: {
        badge: '사주팔자', casting: '사주를 세우는 중...', castingSub: '절기와 음력으로 네 기둥을 계산합니다', ready: '사주가 나왔습니다', readySub: '눌러서 열기',
        pillars: '사주 네 기둥', year: '년주', month: '월주', day: '일주', hour: '시주', dayMaster: '일간', elements: '오행 분포',
        reading: '사주 풀이', ai: 'AI 확장 풀이', aiPending: 'AI가 확장 풀이를 쓰는 중입니다...', aiNote: 'AI는 위에서 계산한 사주를 바탕으로 설명합니다.',
        essence: '타고난 기질', answer: '질문에 대한 답', todo: '실천할 일', direction: '맞는 방향', color: '맞는 색', numbers: '용신 오행의 숫자',
        numbersNote: '용신 오행의 하도(河圖) 수에서 고른 숫자로, 문화적 의미입니다. 복권 추첨은 무작위입니다.', close: '닫기',
        el: { moc: '목', hoa: '화', tho: '토', kim: '금', thuy: '수' },
    },
};

const ELEMENT_STYLE: Record<keyof FiveElements, { bar: string; dot: string }> = {
    moc: { bar: 'bg-emerald-600', dot: 'bg-emerald-600' },
    hoa: { bar: 'bg-red-600', dot: 'bg-red-600' },
    tho: { bar: 'bg-amber-600', dot: 'bg-amber-600' },
    kim: { bar: 'bg-slate-400', dot: 'bg-slate-400' },
    thuy: { bar: 'bg-sky-700', dot: 'bg-sky-700' },
};
const ELEMENT_ORDER: (keyof FiveElements)[] = ['moc', 'hoa', 'tho', 'kim', 'thuy'];

function renderMarkdown(text: string) {
    return text.split('\n').map((line, index) => {
        const bold = (s: string) => s.split(/(\*\*.*?\*\*)/g).map((part, i) =>
            part.startsWith('**') && part.endsWith('**')
                ? <strong key={i} className="text-stone-900 font-semibold">{part.slice(2, -2)}</strong>
                : part);
        if (line.startsWith('## ')) return <h4 key={index} className="text-[15px] font-bold text-primary mt-5 first:mt-0 mb-2">{line.slice(3)}</h4>;
        if (line.startsWith('* ')) return <li key={index} className="ml-4 text-sm text-stone-700 leading-relaxed mb-1 list-disc">{bold(line.slice(2))}</li>;
        if (line.trim() === '') return <div key={index} className="h-1.5" />;
        return <p key={index} className="text-sm text-stone-700 leading-relaxed mb-1.5">{bold(line)}</p>;
    });
}

const FateCardModal: React.FC<FateCardModalProps> = ({ isOpen, onClose, inputData, localResult, t }) => {
    const [stage, setStage] = useState<Stage>('loading');
    const [ai, setAi] = useState<AiSaju | null>(null);
    const [aiState, setAiState] = useState<AiState>('pending');
    const { language } = useLanguage();
    const T = TEXT[language];
    const rootRef = useRef<HTMLDivElement>(null);

    // The chart itself is always calculated locally; the AI only adds prose on top of it.
    const result = useMemo<FateResult | null>(() => {
        if (localResult) return localResult;
        if (!inputData) return null;
        return VinaLuckEngine.analyzeFate(
            inputData.name, inputData.gender, inputData.day, inputData.month, inputData.year,
            inputData.time, inputData.topic ?? 'money', inputData.question, language,
        );
    }, [inputData, localResult, language]);

    useEffect(() => {
        if (!isOpen) return;
        setStage('loading');
        const timer = setTimeout(() => setStage('ready'), 1200);
        return () => clearTimeout(timer);
    }, [isOpen, inputData, localResult]);

    useEffect(() => {
        if (!isOpen || !inputData) { setAiState('none'); return; }
        let alive = true;
        setAi(null);
        setAiState('pending');
        AiService.saju({
            name: inputData.name, gender: inputData.gender, day: inputData.day, month: inputData.month, year: inputData.year,
            time: inputData.time, topic: inputData.topic ?? 'money', question: inputData.question,
        }, language).then(res => {
            if (!alive) return;
            setAi(res);
            setAiState(res ? 'done' : 'none');
        });
        return () => { alive = false; };
    }, [isOpen, inputData, language]);

    useDialog(rootRef, isOpen && !!result, onClose);

    if (!isOpen || !result) return null;

    const pillars = result.fourPillars;
    const elements = result.fiveElements;

    return (
        <div ref={rootRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={T.badge} className="absolute inset-0 z-[60] flex items-end sm:items-center justify-center bg-stone-950/85 backdrop-blur-sm animate-fade-in sm:p-4 overflow-hidden outline-none">
            <span role="status" className="sr-only">{stage === 'loading' ? T.casting : stage === 'ready' ? T.ready : ''}</span>

            {/* Envelope: the chart is being cast, then waits for a tap */}
            <button
                type="button"
                inert={stage === 'open'}
                onClick={() => stage === 'ready' && setStage('open')}
                aria-label={stage === 'ready' ? T.readySub : T.casting}
                className={`absolute inset-0 flex flex-col items-center justify-center gap-6 transition-all duration-500 ${stage === 'open' ? 'scale-90 opacity-0 pointer-events-none' : 'opacity-100'}`}
            >
                <div className="relative">
                    {stage === 'ready' && <div className="absolute inset-0 bg-accent blur-3xl opacity-30 rounded-full" />}
                    <div className={`relative w-32 h-32 flex items-center justify-center transition-colors duration-500 ${stage === 'ready' ? 'text-accent' : 'text-stone-600'}`}>
                        <Mail size={112} strokeWidth={1} fill="currentColor" className={stage === 'ready' ? 'text-accent' : 'text-stone-700'} />
                        {stage === 'loading' && <Loader2 className="absolute animate-spin text-white" size={30} />}
                    </div>
                </div>
                <div className="text-center space-y-2 px-8">
                    <h3 className={`text-xl font-bold font-heading tracking-[0.12em] transition-colors duration-500 ${stage === 'ready' ? 'text-accent' : 'text-stone-300'}`}>
                        {stage === 'ready' ? T.ready : T.casting}
                    </h3>
                    <p className={`text-sm transition-colors duration-500 ${stage === 'ready' ? 'text-white' : 'text-stone-400'}`}>
                        {stage === 'ready' ? T.readySub : T.castingSub}
                    </p>
                </div>
            </button>

            {/* Report sheet */}
            <div inert={stage !== 'open'} className={`w-full h-[94%] sm:h-auto sm:max-h-[92vh] sm:max-w-lg bg-[#FBF7F0] rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 flex flex-col ${stage === 'open' ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 absolute pointer-events-none'}`}>

                <header className="bg-[#7A120E] text-white px-5 pt-5 pb-4 relative shrink-0">
                    <button type="button" onClick={onClose} aria-label={T.close} className="absolute top-2 right-2 w-11 h-11 rounded-full bg-black/20 hover:bg-black/35 flex items-center justify-center text-white/90 transition-colors">
                        <X size={20} />
                    </button>
                    <span className="text-accent text-[11px] font-bold uppercase tracking-[0.14em]">{T.badge}</span>
                    <h2 className="text-2xl font-bold font-heading mt-1 tracking-tight pr-10 break-words">{result.name}</h2>
                    <p className="text-white/70 text-xs mt-1 tabular-nums">{result.info}</p>
                </header>

                <div className="flex-1 overflow-y-auto no-scrollbar">
                    <div className="p-4 flex flex-col gap-4">

                        {pillars && (
                            <section aria-label={T.pillars}>
                                <div className="grid grid-cols-4 gap-2">
                                    {([
                                        { label: T.hour, val: pillars.time, main: false },
                                        { label: T.day, val: pillars.day, main: true },
                                        { label: T.month, val: pillars.month, main: false },
                                        { label: T.year, val: pillars.year, main: false },
                                    ]).map(item => (
                                        <div key={item.label} className={`rounded-xl border flex flex-col items-center text-center py-3 px-1 ${item.main ? 'bg-white border-primary/40 ring-1 ring-primary/20' : 'bg-white border-stone-200'}`}>
                                            <span className={`text-[11px] font-semibold mb-1.5 ${item.main ? 'text-primary' : 'text-stone-500'}`}>{item.label}</span>
                                            <span className={`text-[26px] leading-none font-semibold ${item.val.han ? 'text-stone-900' : 'text-stone-300'}`} lang="zh-Hant">{item.val.han ? item.val.han[0] : '–'}</span>
                                            <span className={`text-[26px] leading-none font-semibold mt-1 ${item.val.han ? 'text-stone-900' : 'text-stone-300'}`} lang="zh-Hant">{item.val.han ? item.val.han[1] : '–'}</span>
                                            {item.val.han && <span className="text-[11px] text-stone-600 mt-2 leading-tight">{item.val.stem} {item.val.branch}</span>}
                                            {item.main && <span className="text-[11px] font-semibold text-primary mt-1">{T.dayMaster}</span>}
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {elements && (
                            <section className="bg-white p-4 rounded-2xl border border-stone-200">
                                <h3 className="text-sm font-bold text-stone-900 mb-3">{T.elements}</h3>
                                <div className="space-y-2.5">
                                    {ELEMENT_ORDER.map(key => (
                                        <div key={key} className="flex items-center gap-3">
                                            <span className="text-xs font-semibold text-stone-700 w-10">{T.el[key]}</span>
                                            <div className="flex-1 h-2.5 bg-stone-100 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full ${ELEMENT_STYLE[key].bar} transition-all duration-1000`} style={{ width: stage === 'open' ? `${elements[key]}%` : '0%' }} />
                                            </div>
                                            <span className="text-xs font-semibold text-stone-600 w-9 text-right tabular-nums">{elements[key]}%</span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        <section className="bg-white p-5 rounded-2xl border border-stone-200">
                            <h3 className="sr-only">{T.reading}</h3>
                            {renderMarkdown(result.advice)}
                        </section>

                        {(result.luckyDirection || result.luckyColor) && (
                            <section className="grid grid-cols-2 gap-3">
                                <div className="bg-white p-4 rounded-xl border border-stone-200 flex flex-col gap-1">
                                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-500"><Compass size={14} /> {T.direction}</span>
                                    <span className="font-semibold text-stone-900 text-sm">{result.luckyDirection}</span>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-stone-200 flex flex-col gap-1">
                                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-500"><Palette size={14} /> {T.color}</span>
                                    <span className="font-semibold text-stone-900 text-sm">{result.luckyColor}</span>
                                </div>
                            </section>
                        )}

                        {aiState === 'pending' && (
                            <section className="bg-white p-4 rounded-2xl border border-dashed border-stone-300 flex items-center gap-3 text-stone-600">
                                <Loader2 size={18} className="animate-spin shrink-0 text-primary" />
                                <span className="text-sm">{T.aiPending}</span>
                            </section>
                        )}

                        {ai && (
                            <section className="bg-white p-5 rounded-2xl border border-stone-200">
                                <div className="flex items-center gap-2 mb-1">
                                    <Bot size={18} className="text-primary" />
                                    <h3 className="text-sm font-bold text-stone-900">{T.ai}</h3>
                                </div>
                                <p className="text-[11px] text-stone-500 mb-3">{T.aiNote}</p>
                                <h4 className="text-[13px] font-bold text-primary mb-1">{T.essence}</h4>
                                <p className="text-sm text-stone-700 leading-relaxed mb-4 whitespace-pre-line">{ai.element_analysis}</p>
                                <h4 className="text-[13px] font-bold text-primary mb-1">{T.answer}</h4>
                                <p className="text-sm text-stone-700 leading-relaxed mb-4 whitespace-pre-line">{ai.main_prediction}</p>
                                <h4 className="text-[13px] font-bold text-primary mb-1">{T.todo}</h4>
                                <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">{ai.advice}</p>
                            </section>
                        )}

                        {result.luckyNumbers && result.luckyNumbers.length > 0 && (
                            <section className="bg-[#7A120E] rounded-2xl p-5 text-center">
                                <span className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-accent uppercase tracking-[0.12em] mb-3">
                                    <Sparkles size={14} /> {T.numbers}
                                </span>
                                <div className="flex justify-center gap-2 flex-wrap">
                                    {result.luckyNumbers.map(num => (
                                        <div key={num} className="w-10 h-10 rounded-full bg-white text-stone-900 font-bold text-sm flex items-center justify-center tabular-nums">{num}</div>
                                    ))}
                                </div>
                                <p className="text-[11px] text-white/70 mt-3 leading-relaxed">{T.numbersNote}</p>
                            </section>
                        )}

                        <div className="h-2" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FateCardModal;
