
import React, { useEffect, useState } from 'react';
import { ChevronRight, Calendar, Bot, Target, Lock, Sparkles, MessageSquare, User } from 'lucide-react';
import UnifiedJackpotCarousel from './UnifiedJackpotCarousel';
import DreamDecoder from './DreamDecoder';
import DailyLuck from './DailyLuck';
import { SavedTicket } from '../App';
import { FateInputData } from './FateCardModal';
import { LottoResult, LottoService } from '../services/lottoApi';
import { useLanguage } from '../contexts/LanguageContext';
import { formatDate } from '../utils/format';
import { isValidDate } from '../utils/sajuReport';

interface HomePageProps {
    onZodiacSelect: (id: string, year?: number) => void;
    savedCount: number;
    savedTickets: SavedTicket[];
    onNavigateToHistory: () => void;
    onOpenAiPick: () => void;
    onShowFateInput: (data: FateInputData) => void;
    onDreamSearch: (term: string, emotion: string) => void;
    onNavigateToDream: () => void;
}

const HomePage: React.FC<HomePageProps> = ({
    onZodiacSelect,
    savedCount,
    savedTickets,
    onNavigateToHistory,
    onOpenAiPick,
    onShowFateInput,
    onDreamSearch,
    onNavigateToDream
}) => {

    // Get translations from Context
    const { t, language } = useLanguage();

    // Fate Form State
    const [name, setName] = useState('');
    const [gender, setGender] = useState<'male' | 'female'>('male');
    const [day, setDay] = useState('1');
    const [month, setMonth] = useState('1');
    const [year, setYear] = useState('1990');
    const [time, setTime] = useState('unknown');
    const [topic, setTopic] = useState('money');
    const [specificConcern, setSpecificConcern] = useState('');

    // Lottery data: last saved result first, then the live result from /api/lotto
    const [lotteryData, setLotteryData] = useState<LottoResult[]>(() => LottoService.getSaved());

    useEffect(() => {
        let alive = true;
        const load = () => LottoService.getAllResults().then(list => { if (alive && list.length > 0) setLotteryData(list); });
        load();
        const timer = setInterval(load, 5 * 60 * 1000);
        return () => { alive = false; clearInterval(timer); };
    }, []);

    const [formError, setFormError] = useState('');

    // Get last 3 tickets
    const recentTickets = savedTickets.slice(0, 3);

    // Generate Arrays for Selects
    const DAYS = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
    const MONTHS = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
    const YEARS = Array.from({ length: 2010 - 1950 + 1 }, (_, i) => (2010 - i).toString());
    const HOURS = Array.from({ length: 24 }, (_, i) => `${i}:00`);

    const TOPICS = [
        { id: 'money', label: t.home.form.topics.money, icon: '💰' },
        { id: 'love', label: t.home.form.topics.love, icon: '❤️' },
        { id: 'career', label: t.home.form.topics.career, icon: '💼' },
        { id: 'health', label: t.home.form.topics.health, icon: '🏥' },
        { id: 'exam', label: t.home.form.topics.exam, icon: '🎓' },
        { id: 'relation', label: language === 'vn' ? 'Quan hệ' : language === 'kr' ? '대인관계' : 'Relationships', icon: '🤝' },
    ];

    const handleAnalyzeFate = () => {
        const pick = (vn: string, en: string, kr: string) => (language === 'vn' ? vn : language === 'kr' ? kr : en);
        if (!name.trim()) {
            setFormError(pick('Vui lòng nhập họ tên để tiếp tục.', 'Please enter your name to continue.', '이름을 입력해 주세요.'));
            return;
        }
        if (!isValidDate(parseInt(day), parseInt(month), parseInt(year))) {
            setFormError(pick('Ngày sinh không hợp lệ. Vui lòng kiểm tra lại ngày và tháng.', 'That birth date does not exist. Please check the day and month.', '없는 날짜입니다. 일과 월을 다시 확인해 주세요.'));
            return;
        }
        setFormError('');

        const topicLabel = TOPICS.find(t => t.id === topic)?.label || topic;
        onShowFateInput({
            topic,
            name,
            gender,
            day,
            month,
            year,
            time,
            category: topicLabel,
            question: specificConcern
        });
    };

    return (
        <main className="flex flex-col w-full animate-fade-in bg-[#F5F7FA] min-h-full relative">

            {/* 1. HERO BACKGROUND LAYER (Absolute) */}
            <div className="absolute top-0 left-0 w-full h-[500px] bg-[#D02622] z-0" />

            {/* 2. TOP CONTENT: LOTTERY CAROUSEL */}
            {/* Added pb-20 to push content up so the overlapping sheet doesn't cover the carousel details */}
            <div className="relative z-10 w-full pt-4 pb-20">
                <UnifiedJackpotCarousel t={t} data={lotteryData} />
            </div>

            {/* 3. OVERLAPPING CONTENT SHEET */}
            {/* 
                - rounded-t-[32px] and -mt-12 create the card effect 
                - Adjusted pb-8 to reduce whitespace (was pb-32)
            */}
            <div className="relative z-20 bg-[#F5F7FA] rounded-t-[32px] -mt-12 px-4 pt-8 pb-8 flex flex-col gap-6 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">

                {/* A. TODAY'S LUCK (Zodiac Grid) */}
                <DailyLuck onZodiacSelect={onZodiacSelect} t={t} />

                {/* B. DREAM DECODER */}
                <DreamDecoder t={t} onSearch={onDreamSearch} onNavigate={onNavigateToDream} />

                {/* C. FATE INPUT FORM */}
                <section>
                    <div className="bg-white rounded-2xl p-5 shadow-sm flex flex-col gap-4 border border-gray-100">

                        {/* Header: Unified Style - Uppercase */}
                        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                            <span className="text-xl">📜</span>
                            <h2 className="text-lg font-bold font-heading text-gray-800 uppercase tracking-tight">
                                {t.home.form.title}
                            </h2>
                        </div>

                        {/* Inputs */}
                        <div className="flex flex-col gap-4">

                            {/* Name & Gender Row */}
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder={t.home.form.namePlaceholder}
                                        aria-label={t.home.form.namePlaceholder}
                                        autoComplete="off"
                                        className="w-full h-11 bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-2 text-sm font-normal text-gray-800 focus:ring-1 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-400"
                                    />
                                </div>
                                <div className="flex bg-gray-100 p-1 rounded-xl h-11 w-32 shrink-0">
                                    <button
                                        type="button"
                                        aria-pressed={gender === 'male'}
                                        onClick={() => setGender('male')}
                                        className={`flex-1 rounded-lg text-xs font-semibold transition-all flex items-center justify-center ${gender === 'male' ? 'bg-primary text-white shadow-sm' : 'text-gray-600'}`}
                                    >
                                        {t.home.form.male}
                                    </button>
                                    <button
                                        type="button"
                                        aria-pressed={gender === 'female'}
                                        onClick={() => setGender('female')}
                                        className={`flex-1 rounded-lg text-xs font-semibold transition-all flex items-center justify-center ${gender === 'female' ? 'bg-primary text-white shadow-sm' : 'text-gray-600'}`}
                                    >
                                        {t.home.form.female}
                                    </button>
                                </div>
                            </div>

                            {/* Date Selects: Normal font weight for readability */}
                            <div className="grid grid-cols-4 gap-2" aria-label={t.home.form.dob}>
                                <label className="flex flex-col gap-1">
                                    <span className="text-[11px] font-medium text-gray-500 text-center">{language === 'vn' ? 'Ngày' : language === 'kr' ? '일' : 'Day'}</span>
                                    <select value={day} onChange={(e) => setDay(e.target.value)} className="w-full h-10 bg-gray-50 border border-gray-200 rounded-lg px-1 text-sm font-normal text-gray-700 appearance-none outline-none focus:border-primary text-center">
                                        {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </label>
                                <label className="flex flex-col gap-1">
                                    <span className="text-[11px] font-medium text-gray-500 text-center">{language === 'vn' ? 'Tháng' : language === 'kr' ? '월' : 'Month'}</span>
                                    <select value={month} onChange={(e) => setMonth(e.target.value)} className="w-full h-10 bg-gray-50 border border-gray-200 rounded-lg px-1 text-sm font-normal text-gray-700 appearance-none outline-none focus:border-primary text-center">
                                        {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                </label>
                                <label className="flex flex-col gap-1">
                                    <span className="text-[11px] font-medium text-gray-500 text-center">{language === 'vn' ? 'Năm' : language === 'kr' ? '년' : 'Year'}</span>
                                    <select value={year} onChange={(e) => setYear(e.target.value)} className="w-full h-10 bg-gray-50 border border-gray-200 rounded-lg px-1 text-sm font-normal text-gray-700 appearance-none outline-none focus:border-primary text-center">
                                        {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                                    </select>
                                </label>
                                <label className="flex flex-col gap-1">
                                    <span className="text-[11px] font-medium text-gray-500 text-center">{t.home.form.tob}</span>
                                    <select value={time} onChange={(e) => setTime(e.target.value)} className="w-full h-10 bg-gray-50 border border-gray-200 rounded-lg px-1 text-sm font-normal text-gray-700 appearance-none outline-none focus:border-primary text-center">
                                        <option value="unknown">?</option>
                                        {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                </label>
                            </div>

                            {/* Topic Chips: Medium weight, not bold */}
                            <div className="flex flex-wrap gap-2">
                                {TOPICS.map((tItem) => (
                                    <button
                                        key={tItem.id}
                                        type="button"
                                        aria-pressed={topic === tItem.id}
                                        onClick={() => setTopic(tItem.id)}
                                        className={`min-h-[44px] px-3 rounded-lg border text-xs font-medium flex items-center gap-1 transition-all ${topic === tItem.id ? 'bg-[#FFF8F0] border-[#FFCD00] text-gray-900 ring-1 ring-[#FFCD00]/50' : 'bg-white border-gray-200 text-gray-600'}`}
                                    >
                                        <span aria-hidden="true">{tItem.icon}</span>
                                        <span>{tItem.label}</span>
                                    </button>
                                ))}
                            </div>

                            {/* Specific Concern Input: Normal font, relaxed leading */}
                            <div className="relative">
                                <MessageSquare className="absolute left-3 top-3 text-gray-400" size={14} />
                                <textarea
                                    value={specificConcern}
                                    onChange={(e) => setSpecificConcern(e.target.value)}
                                    placeholder={language === 'vn' ? "Nhập nỗi lo cụ thể (Tùy chọn)..." : language === 'kr' ? "구체적인 고민을 적어 주세요 (선택)" : "Enter specific concern (Optional)..."}
                                    className="w-full h-20 bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-sm font-normal text-gray-800 leading-relaxed focus:ring-1 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-400 resize-none"
                                />
                            </div>

                            {formError && (
                                <p role="alert" className="text-xs font-medium text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{formError}</p>
                            )}

                            {/* Privacy Note */}
                            <div className="flex items-center justify-center gap-1.5 -mt-1">
                                <Lock size={10} className="text-gray-400" />
                                <span className="text-[11px] text-gray-500 font-normal">{t.home.form.privacy}</span>
                            </div>

                            {/* Analyze Button: Semibold instead of Black */}
                            <button
                                onClick={handleAnalyzeFate}
                                className="w-full h-12 bg-gradient-to-r from-[#B01E17] to-[#ED1C24] hover:opacity-90 text-white rounded-xl shadow-lg shadow-red-200 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                            >
                                <Sparkles size={18} className="text-yellow-300" fill="currentColor" />
                                <span className="font-semibold font-heading uppercase tracking-wide text-base">{t.home.form.analyze}</span>
                            </button>
                        </div>
                    </div>
                </section>

                {/* D. RECENT ACTIVITY WIDGET */}
                <section className="mb-2">
                    <div className="flex items-center justify-between px-1 mb-3">
                        {/* Unified Title Style */}
                        <h3 className="text-lg font-bold font-heading text-gray-800 uppercase tracking-tight">{t.home.recentTickets}</h3>
                        {savedCount > 0 && (
                            <button onClick={onNavigateToHistory} className="text-[11px] font-bold text-primary hover:underline flex items-center gap-0.5">
                                {t.home.viewAll} <ChevronRight size={12} />
                            </button>
                        )}
                    </div>

                    {recentTickets.length > 0 ? (
                        <div className="flex flex-col gap-2">
                            {recentTickets.map((ticket) => (
                                <div
                                    key={ticket.id}
                                    role="button"
                                    tabIndex={0}
                                    onClick={onNavigateToHistory}
                                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNavigateToHistory(); } }}
                                    className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex flex-col gap-2 relative overflow-hidden cursor-pointer hover:border-primary/30 transition-colors active:scale-[0.98]"
                                >
                                    <div className="flex justify-between items-center z-10">
                                        <div className="flex items-center gap-2">
                                            <div className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${ticket.gameType.includes('Power') ? 'bg-yellow-400 text-red-900' : ticket.gameType.includes('Mega') ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
                                                {ticket.gameType}
                                            </div>
                                            <div className="flex items-center gap-1 text-gray-600">
                                                <Calendar size={10} aria-hidden="true" />
                                                <span className="text-[11px] font-medium">{formatDate(ticket.timestamp)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5 z-10">
                                        {ticket.numbers.map((num, i) => (
                                            <div key={i} className="w-6 h-6 rounded-full bg-gray-50 border border-gray-200 text-gray-800 text-[11px] font-bold flex items-center justify-center shadow-sm">
                                                {num}
                                            </div>
                                        ))}
                                        {ticket.special && (
                                            <>
                                                <div className="w-px h-4 bg-gray-200 mx-0.5"></div>
                                                <div className="w-6 h-6 rounded-full bg-yellow-50 border border-yellow-200 text-yellow-700 text-[11px] font-bold flex items-center justify-center shadow-sm">
                                                    {ticket.special}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl p-6 border border-dashed border-gray-200 flex flex-col items-center justify-center text-center gap-2 mt-4">
                            <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center text-primary/40 mb-1">
                                <Bot size={24} />
                            </div>
                            <p className="text-[11px] text-gray-400 font-medium">{t.home.noTickets}</p>
                            <button
                                onClick={onOpenAiPick}
                                className="mt-1 flex items-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary font-bold px-4 py-2 rounded-full text-xs transition-colors active:scale-95"
                            >
                                <Target size={14} />
                                <span>{t.home.trySim}</span>
                            </button>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
};

export default HomePage;
