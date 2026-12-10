import React from 'react';
import { Star } from 'lucide-react';

export type Language = 'vn' | 'en' | 'kr';

interface HeaderProps {
    title?: string;
    subtitle?: string;
    currentLang: Language;
    onLangChange: (lang: Language) => void;
    langLabels?: Record<Language, string>;
}

const Header: React.FC<HeaderProps> = ({ 
    title = "VinaLuck", 
    subtitle = "Today's Fortune",
    currentLang,
    onLangChange,
    langLabels
}) => {
    
    const getButtonClass = (lang: Language) => {
        const isActive = currentLang === lang;
        return isActive 
            ? "min-w-[36px] min-h-[36px] px-2 rounded text-xs font-bold text-white bg-primary shadow-sm transition-colors" 
            : "min-w-[36px] min-h-[36px] px-2 rounded text-xs font-bold text-gray-600 hover:bg-white transition-colors";
    };

    return (
        <header className="sticky top-0 z-40 bg-background-light/95 backdrop-blur-md border-b border-gray-200 px-4 py-3 flex items-center justify-between transition-colors shrink-0 min-h-[70px]">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                    <Star size={20} fill="currentColor" aria-hidden="true" />
                </div>
                <div className="flex flex-col justify-center">
                    <h1 className="text-primary font-extrabold font-heading text-2xl leading-none tracking-tight">
                        {title}
                    </h1>
                    <p className="text-gray-500 text-sm font-medium leading-none mt-1">
                        {subtitle}
                    </p>
                </div>
            </div>
            <div className="flex items-center bg-gray-100 rounded-lg p-1 border border-gray-200 gap-0.5 self-center">
                <button type="button" onClick={() => onLangChange('kr')} aria-pressed={currentLang === 'kr'} aria-label={langLabels?.kr} className={getButtonClass('kr')}>KR</button>
                <button type="button" onClick={() => onLangChange('vn')} aria-pressed={currentLang === 'vn'} aria-label={langLabels?.vn} className={getButtonClass('vn')}>VN</button>
                <button type="button" onClick={() => onLangChange('en')} aria-pressed={currentLang === 'en'} aria-label={langLabels?.en} className={getButtonClass('en')}>EN</button>
            </div>
        </header>
    );
};

export default Header;