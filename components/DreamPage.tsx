import React, { useState } from 'react';
import { Cloud, Sparkles } from 'lucide-react';
import { GlobalTranslation, useLanguage } from '../contexts/LanguageContext';

interface DreamPageProps {
    onSearch: (term: string, emotion: string) => void;
    t: GlobalTranslation;
}

const EMOTIONS = [
    { id: 'fear', icon: '😨' },
    { id: 'joy', icon: '😊' },
    { id: 'anxiety', icon: '😟' },
    { id: 'neutral', icon: '😐' },
    { id: 'confused', icon: '😕' }
] as const;

const POPULAR_SEARCHES = {
    vn: ["Rắn", "Lửa", "Tiền", "Rơi", "Nước", "Bay", "Rụng răng", "Ma", "Người chết", "Máu", "Chó", "Mèo", "Ăn uống", "Cãi nhau", "Khóc"],
    kr: ["뱀", "불", "돈", "추락", "물", "비행", "이빨 빠짐", "귀신", "죽은 사람", "피", "개", "고양이", "식사", "싸움", "울음"],
    en: ["Snake", "Fire", "Money", "Falling", "Water", "Flying", "Teeth", "Ghost", "Dead Person", "Blood", "Dog", "Cat", "Eating", "Fighting", "Crying"]
};

const DreamPage: React.FC<DreamPageProps> = ({ onSearch, t }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedEmotion, setSelectedEmotion] = useState('neutral');
    const { language } = useLanguage();
    const currentChips = POPULAR_SEARCHES[language];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            onSearch(searchTerm, selectedEmotion);
        }
    };

    return (
        <main className="flex flex-col gap-6 p-5 w-full animate-fade-in">
            <section className="flex flex-col items-center text-center gap-3 pt-4">
                <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center text-primary" aria-hidden="true">
                    <Cloud size={32} />
                </div>
                <p className="text-sm text-gray-600 max-w-[30ch]">{t.dream.heroDesc}</p>
            </section>

            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <textarea
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder={t.dream.searchPlaceholder}
                        aria-label={t.dream.searchPlaceholder}
                        className="w-full h-24 px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl text-base font-medium placeholder:text-gray-500 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none"
                    />

                    <div role="group" aria-label={t.common.emotion} className="flex flex-wrap gap-2">
                        {EMOTIONS.map((emo) => (
                            <button
                                key={emo.id}
                                type="button"
                                aria-pressed={selectedEmotion === emo.id}
                                onClick={() => setSelectedEmotion(emo.id)}
                                className={`flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl border transition-colors ${selectedEmotion === emo.id ? 'bg-primary/5 border-primary/40 text-primary' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                            >
                                <span className="text-lg" aria-hidden="true">{emo.icon}</span>
                                <span className="text-xs font-bold">{t.emotions[emo.id]}</span>
                            </button>
                        ))}
                    </div>

                    <button
                        type="submit"
                        className="w-full min-h-[48px] bg-primary hover:bg-red-700 text-white px-3 rounded-xl transition-colors flex items-center justify-center gap-2 font-bold shadow-md active:scale-[0.98]"
                    >
                        <Sparkles size={18} aria-hidden="true" />
                        <span>{t.dream.action}</span>
                    </button>
                </form>
            </section>

            <section className="space-y-3">
                <div className="flex items-center gap-2">
                    <h2 className="text-xs font-bold tracking-wider text-gray-600">{t.dream.popularTags}</h2>
                    <div className="h-px bg-gray-200 flex-1"></div>
                </div>
                <div className="flex flex-wrap gap-2">
                    {currentChips.map((tag) => (
                        <button
                            key={tag}
                            type="button"
                            onClick={() => onSearch(tag, 'neutral')}
                            className="min-h-[44px] px-4 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:border-primary/30 hover:bg-primary/5 hover:text-primary transition-colors active:scale-95"
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            </section>
        </main>
    );
};

export default DreamPage;
