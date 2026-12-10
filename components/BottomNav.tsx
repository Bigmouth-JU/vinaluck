import React from 'react';
import { LayoutGrid, Cloud, Menu, Dices, Wand2 } from 'lucide-react';
import { GlobalTranslation } from '../contexts/LanguageContext';

type Tab = 'home' | 'fortune' | 'dream' | 'menu';

interface BottomNavProps {
    onAiPickClick: () => void;
    activeTab: Tab;
    onTabChange: (tab: Tab) => void;
    t: GlobalTranslation;
}

const BottomNav: React.FC<BottomNavProps> = ({ onAiPickClick, activeTab, onTabChange, t }) => {
    const tab = (id: Tab, label: string, Icon: typeof LayoutGrid) => (
        <button
            type="button"
            onClick={() => onTabChange(id)}
            aria-current={activeTab === id ? 'page' : undefined}
            className={`flex flex-col items-center justify-end gap-1 transition-colors h-full pb-1 ${activeTab === id ? 'text-primary' : 'text-gray-600 hover:text-gray-900'}`}
        >
            <Icon size={24} strokeWidth={activeTab === id ? 2.5 : 2} aria-hidden="true" />
            <span className="text-[11px] font-bold leading-none">{label}</span>
        </button>
    );

    return (
        <nav className="absolute bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 pb-6 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
            <div className="grid grid-cols-5 h-[60px] items-end pb-2 relative">
                {tab('home', t.nav.home, LayoutGrid)}
                {tab('fortune', t.nav.fortune, Wand2)}

                {/* Centre: one button, the round badge above it is part of the same control */}
                <button
                    type="button"
                    onClick={onAiPickClick}
                    className="relative flex flex-col items-center justify-end h-full pb-1 group"
                >
                    <span className="absolute left-1/2 -translate-x-1/2 -top-8 flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-t from-[#b01e17] to-primary shadow-[0_8px_20px_rgba(218,37,29,0.3)] border-[4px] border-white group-hover:scale-105 group-active:scale-95 transition-transform">
                        <Dices size={26} className="text-white" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-bold text-primary leading-none text-center px-0.5 w-full whitespace-nowrap overflow-hidden text-ellipsis">
                        {t.nav.aipick}
                    </span>
                </button>

                {tab('dream', t.nav.dream, Cloud)}
                {tab('menu', t.nav.menu, Menu)}
            </div>
        </nav>
    );
};

export default BottomNav;
