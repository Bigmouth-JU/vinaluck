import React, { useState, useEffect, useRef } from 'react';
import { GlobalTranslation } from '../contexts/LanguageContext';
import { Trophy, Clock } from 'lucide-react';
import { LottoResult, GameId, nextDraw, formatCountdown } from '../services/lottoApi';

interface UnifiedJackpotCarouselProps {
    t: GlobalTranslation;
    data: LottoResult[];
}

const UnifiedJackpotCarousel: React.FC<UnifiedJackpotCarouselProps> = ({ t, data }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(true);
    const [sortedResults, setSortedResults] = useState<LottoResult[]>([]);
    const [carouselData, setCarouselData] = useState<any[]>([]);
    const [timers, setTimers] = useState<Record<string, string>>({});
    const [targetDates, setTargetDates] = useState<Record<string, Date>>({});
    
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // 1. Process Passed Data & Sort (Power > Mega > Lotto)
    useEffect(() => {
        if (!data || data.length === 0) return;

        const priorityMap: Record<string, number> = { 'power': 0, 'mega': 1, 'lotto': 2 };
        const sorted = [...data].sort((a, b) => {
            return (priorityMap[a.id] ?? 99) - (priorityMap[b.id] ?? 99);
        });

        setSortedResults(sorted);
        
        if (sorted.length > 0) {
            setCarouselData([...sorted, { ...sorted[0], id: 'clone' }]);
            
            const targets: Record<string, Date> = {};
            sorted.forEach(r => {
                targets[r.id] = nextDraw(r.id as GameId).start;
            });
            setTargetDates(targets);
        }
    }, [data]);

    // 2. Real-time Countdown Timer (Client-side calculation with VN Time)
    useEffect(() => {
        if (sortedResults.length === 0) return;

        const updateTimers = () => {
            const newTimers: Record<string, string> = {};
            const newTargets = { ...targetDates };
            let needsUpdate = false;

            const now = new Date();
            sortedResults.forEach(game => {
                const draw = nextDraw(game.id as GameId, now);
                if (!targetDates[game.id] || targetDates[game.id].getTime() !== draw.start.getTime()) {
                    newTargets[game.id] = draw.start;
                    needsUpdate = true;
                }
                newTimers[game.id] = formatCountdown(draw.start, now, t.home.jackpot.drawing);
            });

            setTimers(newTimers);
            if (needsUpdate) {
                setTargetDates(newTargets);
            }
        };

        updateTimers(); 
        const interval = setInterval(updateTimers, 1000);
        return () => clearInterval(interval);
    }, [sortedResults, targetDates, t.home.jackpot.drawing]);

    // 3. Carousel Autoplay
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => prev + 1);
        }, 5000); 

        return () => clearInterval(interval);
    }, []);

    // 4. Handle Infinite Scroll Snap
    useEffect(() => {
        if (carouselData.length > 0 && currentIndex === carouselData.length - 1) {
            timeoutRef.current = setTimeout(() => {
                setIsTransitioning(false);
                setCurrentIndex(0);
                setTimeout(() => {
                    setIsTransitioning(true);
                }, 50);
            }, 500);
        }
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [currentIndex, carouselData.length]);

    const activeDot = carouselData.length > 0 
        ? (currentIndex === carouselData.length - 1 ? 0 : currentIndex)
        : 0;

    // RENDER BALL LOGIC
    const renderBalls = (gameId: string, numbers: string[], bonus: string | null | undefined) => {
        // Fallback for empty numbers
        if (!numbers || numbers.length === 0) return null;

        let displayNumbers = [...numbers];
        let displayBonus = bonus;

        // Correct Split Logic based on Game Rules if bonus not explicitly passed but potentially in array
        if (gameId === 'power') {
            // Power 6/55: 6 Main + 1 Bonus. If we have 7 numbers and no specific bonus, split it.
            if (displayNumbers.length === 7 && !displayBonus) {
                displayBonus = displayNumbers.pop() || null;
            }
        } else if (gameId === 'lotto') {
            // Lotto 5/35: 5 Main + 1 Bonus. If we have 6 numbers, split it.
            if (displayNumbers.length === 6 && !displayBonus) {
                displayBonus = displayNumbers.pop() || null;
            }
        }
        // Mega 6/45: 6 Main, No Bonus. Keep as is.

        return (
            <div className="flex items-center gap-1">
                {displayNumbers.map((num, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-[radial-gradient(circle_at_30%_25%,#ef4444,#991b1b)] shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.3),0_4px_6px_rgba(0,0,0,0.2)] border border-white/30 flex items-center justify-center text-white font-black text-xs">
                        {num}
                    </div>
                ))}
                {displayBonus && (
                    <>
                        <div className="w-px h-6 bg-gray-200 mx-0.5"></div>
                        <div className="w-8 h-8 rounded-full bg-[radial-gradient(circle_at_30%_25%,#facc15,#ca8a04)] shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.3),0_4px_6px_rgba(0,0,0,0.2)] border border-white/30 flex items-center justify-center text-black font-black text-xs ring-2 ring-yellow-100/50">
                            {displayBonus}
                        </div>
                    </>
                )}
            </div>
        );
    };

    if (sortedResults.length === 0) return <div className="px-4"><div className="w-full h-[196px] bg-white/20 animate-pulse rounded-2xl"></div></div>;

    return (
        <section className="w-full">
             <div className="w-full overflow-hidden relative pb-4">
                
                {/* Track */}
                <div 
                    className="flex"
                    style={{ 
                        transform: `translateX(-${currentIndex * 100}%)`,
                        transition: isTransitioning ? 'transform 500ms cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none'
                    }}
                >
                    {carouselData.map((item, idx) => {
                        const realId = item.id === 'clone' ? carouselData[0].id : item.id;
                        const timeLeft = timers[realId] || t.home.jackpot.loading;

                        return (
                            <div key={`${item.id}-${idx}`} className="w-full flex-shrink-0 px-4">
                                <div className="w-full rounded-2xl shadow-xl border border-gray-100 overflow-hidden flex flex-col bg-white relative">
                                    
                                    {/* 1. TOP: Colored Header */}
                                    <div className={`${item.theme.bg} ${item.theme.borderColor} border-b px-4 pt-4 pb-8 relative flex flex-col gap-3 overflow-hidden`}>
                                        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>

                                        <div className="flex justify-between items-start z-10">
                                            <div className="flex items-center gap-2">
                                                <div className={`${item.theme.iconBg} backdrop-blur-md p-1.5 rounded-lg shadow-sm border`}>
                                                    <Trophy size={14} className={item.theme.jackpotColor} fill="currentColor" />
                                                </div>
                                                <h3 className={`font-heading font-black text-lg leading-none uppercase tracking-wide drop-shadow-sm ${item.theme.text}`}>{item.name}</h3>
                                            </div>
                                            <div className={`flex items-center gap-1 backdrop-blur-md px-2 py-0.5 rounded-full border shadow-sm ${item.theme.badgeBg}`}>
                                                <Clock size={12} className={`${item.theme.jackpotColor} animate-pulse`}/>
                                                <span className={`text-[11px] font-mono font-bold tracking-wide tabular-nums ${item.theme.text}`}>{timeLeft}</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-col justify-center items-center z-10">
                                            <span className={`text-[11px] font-bold uppercase tracking-[0.16em] mb-1 opacity-90 ${item.theme.text}`}>
                                                {item.jackpot ? t.home.jackpot.current : item.name}
                                            </span>
                                            <div className={`font-black font-heading tracking-tight text-center leading-none tabular-nums whitespace-nowrap ${item.theme.jackpotColor}`}>
                                                <span className="text-[26px] min-[400px]:text-3xl">{item.jackpot ? item.jackpot.replace(' VNĐ', '') : '—'}</span>
                                                {item.jackpot && <span className="text-sm font-bold ml-1.5">VNĐ</span>}
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2. BOTTOM: Slim White Body */}
                                    <div className="bg-white px-3 pt-3 pb-3 flex flex-col items-center justify-center gap-2 relative z-10 -mt-4 rounded-t-2xl shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                                        
                                        {/* Render Balls with Logic */}
                                        {renderBalls(realId, item.winningNumbers, item.bonusNumber)}
                                        
                                        <div className="text-[11px] text-gray-500 font-medium text-center w-full truncate">
                                            {item.drawId} • {item.drawDate}
                                        </div>
                                    </div>

                                </div>
                            </div>
                        );
                    })}
                </div>
                 
                 {/* Indicators */}
                 <div className="flex justify-center gap-1.5 mt-4">
                     {sortedResults.map((_, idx) => (
                        <div 
                            key={idx} 
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                                activeDot === idx 
                                    ? 'bg-white w-6 opacity-100 shadow-sm' 
                                    : 'bg-white w-1.5 opacity-40'
                            }`}
                        ></div>
                     ))}
                 </div>
             </div>
        </section>
    );
};

export default UnifiedJackpotCarousel;