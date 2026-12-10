import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw, Save, Dices, ArrowLeft, ChevronRight } from 'lucide-react';
import { GlobalTranslation } from '../contexts/LanguageContext';
import { useDialog } from '../utils/useDialog';

interface AiModalProps {
    isOpen: boolean;
    onBack: () => void;
    t: GlobalTranslation;
    seedNumbers?: string[];
    onSave: (data: { type: string; numbers: string[]; special?: string | null }) => void;
}

type Step = 'select' | 'result';
type GameType = 'mega' | 'power' | 'lotto';

const pad = (n: number) => n.toString().padStart(2, '0');
const roll = (max: number) => Math.floor(Math.random() * max) + 1;

// A quick pick is a plain random draw. Nothing here predicts or weights a result.
const AiModal: React.FC<AiModalProps> = ({ isOpen, onBack, t, onSave }) => {
    const [step, setStep] = useState<Step>('select');
    const [selectedGame, setSelectedGame] = useState<GameType>('mega');

    const [displayNumbers, setDisplayNumbers] = useState<string[]>([]);
    const [displaySpecial, setDisplaySpecial] = useState<string | null>(null);

    const [isSpinning, setIsSpinning] = useState(false);
    const [finalData, setFinalData] = useState<{numbers: string[], special: string | null}>({numbers: [], special: null});

    const spinInterval = useRef<ReturnType<typeof setInterval> | null>(null);
    const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    useDialog(rootRef, isOpen, onBack);

    const stopSpin = () => {
        if (spinInterval.current) { clearInterval(spinInterval.current); spinInterval.current = null; }
        if (settleTimer.current) { clearTimeout(settleTimer.current); settleTimer.current = null; }
    };

    useEffect(() => {
        if (isOpen) {
            setStep('select');
            setIsSpinning(false);
            setDisplayNumbers([]);
            setDisplaySpecial(null);
        }
        return () => stopSpin();
    }, [isOpen]);

    const startSpin = (game: GameType) => {
        setIsSpinning(true);
        setStep('result');

        const max = game === 'mega' ? 45 : game === 'power' ? 55 : 35;
        const count = game === 'lotto' ? 5 : 6;

        const nums = new Set<number>();
        while (nums.size < count) nums.add(roll(max));
        const finalNums = Array.from(nums).sort((a, b) => a - b).map(pad);

        let finalSpec: string | null = null;
        if (game === 'power') {
            // The Power special ball comes from the balls left in the same drum.
            let s = roll(55);
            while (nums.has(s)) s = roll(55);
            finalSpec = pad(s);
        } else if (game === 'lotto') {
            finalSpec = pad(roll(35));
        }

        setFinalData({ numbers: finalNums, special: finalSpec });

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        stopSpin();
        if (reduced) {
            setDisplayNumbers(finalNums);
            setDisplaySpecial(finalSpec);
            setIsSpinning(false);
            return;
        }

        spinInterval.current = setInterval(() => {
            setDisplayNumbers(Array.from({ length: count }, () => pad(roll(max))));
            setDisplaySpecial(finalSpec ? pad(roll(max)) : null);
        }, 60);

        settleTimer.current = setTimeout(() => {
            stopSpin();
            setDisplayNumbers(finalNums);
            setDisplaySpecial(finalSpec);
            setIsSpinning(false);
        }, 1200);
    };

    const handleSelectGame = (game: GameType) => {
        setSelectedGame(game);
        startSpin(game);
    };

    const handleSaveClick = () => {
        const displayType = selectedGame === 'mega' ? 'Mega 6/45'
                          : selectedGame === 'power' ? 'Power 6/55'
                          : 'Lotto 5/35';

        onSave({
            type: displayType,
            numbers: finalData.numbers,
            special: finalData.special
        });
        onBack();
    };

    if (!isOpen) return null;

    const ball = "w-10 h-10 shrink-0 rounded-full shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.3),0_4px_6px_rgba(0,0,0,0.2)] border border-white/20 font-black text-base tabular-nums flex items-center justify-center";
    const gameButton = "w-full min-h-[56px] px-4 rounded-xl flex items-center justify-between border transition-colors active:scale-[0.98]";

    return (
        <div
            ref={rootRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={t.aiPick.title}
            className="absolute inset-0 z-50 flex flex-col bg-gray-900 overflow-hidden animate-slide-in-right outline-none"
        >
            <button
                type="button"
                onClick={onBack}
                aria-label={t.common.back}
                className="absolute top-3 left-3 w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-50"
            >
                <ArrowLeft size={20} aria-hidden="true" />
            </button>

            <div className="flex-1 flex flex-col relative">
                {step === 'select' && (
                    <div className="flex flex-col items-center justify-center flex-1 p-8 gap-6 animate-fade-in">
                        <div className="text-center space-y-2">
                            <Dices className="w-14 h-14 text-accent mx-auto mb-2" strokeWidth={1.5} aria-hidden="true" />
                            <h2 className="text-2xl font-black font-heading text-white tracking-wide">{t.aiPick.title}</h2>
                            <p className="text-gray-300 text-sm">{t.aiPick.subtitle}</p>
                        </div>

                        <div className="w-full space-y-3">
                            <span className="block text-xs font-bold text-gray-400 tracking-widest ml-1">{t.aiPick.select_game}</span>

                            <button type="button" onClick={() => handleSelectGame('lotto')} className={`${gameButton} bg-green-900/40 hover:bg-green-800/60 border-green-500/40`}>
                                <span className="font-bold text-green-50">{t.aiPick.lotto}</span>
                                <ChevronRight size={18} className="text-green-300" aria-hidden="true" />
                            </button>

                            <button type="button" onClick={() => handleSelectGame('mega')} className={`${gameButton} bg-red-900/40 hover:bg-red-800/60 border-red-500/40`}>
                                <span className="font-bold text-red-50">{t.aiPick.mega}</span>
                                <ChevronRight size={18} className="text-red-300" aria-hidden="true" />
                            </button>

                            <button type="button" onClick={() => handleSelectGame('power')} className={`${gameButton} bg-yellow-900/40 hover:bg-yellow-800/50 border-yellow-500/40`}>
                                <span className="font-bold text-yellow-50">{t.aiPick.power}</span>
                                <ChevronRight size={18} className="text-yellow-300" aria-hidden="true" />
                            </button>
                        </div>

                        <p className="text-xs leading-relaxed text-gray-300 text-center">{t.aiPick.disclaimer}</p>
                    </div>
                )}

                {step === 'result' && (
                    <div className="flex flex-col items-center justify-center flex-1 p-6 gap-6 animate-fade-in bg-gradient-to-b from-gray-900 to-black h-full">

                        <h2 role="status" className="text-xl font-black font-heading tracking-wide text-white">
                            {isSpinning ? t.aiPick.spinning : t.aiPick.result}
                        </h2>

                        <div className="flex flex-wrap items-center justify-center gap-2 max-w-full min-h-[60px]" aria-hidden={isSpinning}>
                            {displayNumbers.map((num, i) => (
                                <div key={i} className={`${ball} bg-[radial-gradient(circle_at_30%_25%,#ef4444,#991b1b)] text-white`}>
                                    <span className={isSpinning ? 'blur-[1px] opacity-80' : ''}>{num}</span>
                                </div>
                            ))}
                            {displaySpecial && (
                                <>
                                    <div className="w-px h-8 bg-gray-700 mx-0.5 shrink-0"></div>
                                    <div className={`${ball} bg-[radial-gradient(circle_at_30%_25%,#facc15,#ca8a04)] text-red-950`}>
                                        <span className={isSpinning ? 'blur-[1px] opacity-80' : ''}>{displaySpecial}</span>
                                    </div>
                                </>
                            )}
                        </div>

                        <p className="text-xs leading-relaxed text-gray-300 text-center max-w-xs">{t.aiPick.disclaimer}</p>

                        <div className={`flex gap-3 w-full mt-2 transition-opacity duration-300 ${isSpinning ? 'opacity-50' : 'opacity-100'}`}>
                            <button
                                type="button"
                                onClick={() => startSpin(selectedGame)}
                                disabled={isSpinning}
                                className="flex-1 min-h-[48px] bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors active:scale-95"
                            >
                                <RefreshCw size={18} aria-hidden="true" />
                                <span>{t.aiPick.retry}</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveClick}
                                disabled={isSpinning}
                                className="flex-1 min-h-[48px] bg-primary hover:bg-red-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-colors active:scale-95"
                            >
                                <Save size={18} aria-hidden="true" />
                                <span>{t.aiPick.save}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AiModal;
