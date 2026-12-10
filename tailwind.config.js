/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './*.{ts,tsx}', './components/**/*.{ts,tsx}', './pages/**/*.{ts,tsx}', './contexts/**/*.{ts,tsx}', './services/**/*.ts', './utils/**/*.ts'],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: '#DA251D', // Vietnam red
                accent: '#FFCD00', // Gold
                'background-light': '#f8f6f6',
                'card-light': '#ffffff',
                'text-main': '#1b0f0e',
                'text-sub': '#96534f',
            },
            fontFamily: {
                vn: ['"Be Vietnam Pro"', '"Noto Sans KR"', 'sans-serif'],
                en: ['"Be Vietnam Pro"', '"Noto Sans KR"', 'sans-serif'],
                kr: ['"Noto Sans KR"', '"Be Vietnam Pro"', 'sans-serif'],
                heading: ['"Be Vietnam Pro"', '"Noto Sans KR"', 'sans-serif'],
            },
            animation: {
                'fade-in': 'fadeIn 0.3s ease-out',
                'bounce-in': 'bounceIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                'slide-in-right': 'slideInRight 0.3s ease-out',
                'sheet-up': 'sheetUp 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            },
            keyframes: {
                fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
                sheetUp: { '0%': { transform: 'translateY(100%)' }, '100%': { transform: 'translateY(0)' } },
                bounceIn: {
                    '0%': { transform: 'scale(0.8)', opacity: '0' },
                    '80%': { transform: 'scale(1.05)', opacity: '1' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                popIn: {
                    '0%': { transform: 'scale(0)', opacity: '0' },
                    '80%': { transform: 'scale(1.1)', opacity: '1' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                slideInRight: { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'translateX(0)' } },
            },
        },
    },
    plugins: [],
};
