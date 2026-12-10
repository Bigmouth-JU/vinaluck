// Client side of the AI readings. The browser only talks to our own /api/ai endpoint;
// the Gemini key lives on the server. Every call returns null on any failure so the UI
// can fall back to the calculated offline reading without showing an error.

export type AiLang = 'vn' | 'en' | 'kr';

async function ask<T>(payload: Record<string, unknown>): Promise<T | null> {
    try {
        const res = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) return null;
        const json = await res.json();
        return json && json.ok && json.data ? (json.data as T) : null;
    } catch {
        return null;
    }
}

export interface AiSaju { element_analysis: string; main_prediction: string; advice: string; }
export interface AiFortune { summary: string; career: string; love: string; health: string; action_advice: string; }
export interface AiDream { summary: string; detailed_analysis: string; action_advice: string; }

export const AiService = {
    saju: ({ name: _name, ...input }: { name: string; gender: string; day: string; month: string; year: string; time: string; topic: string; question: string }, lang: AiLang) =>
        ask<AiSaju>({ kind: 'saju', lang, ...input }),

    fortune: (input: { zodiacId: string; year?: string; month?: string; day?: string; hour?: string }, lang: AiLang) =>
        ask<AiFortune>({ kind: 'fortune', lang, ...input }),

    dream: (dream: string, emotion: string, lang: AiLang) =>
        ask<AiDream>({ kind: 'dream', lang, dream, emotion }),
};
