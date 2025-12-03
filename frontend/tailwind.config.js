/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            // Custom color palette - deep football pitch greens with golden accents
            colors: {
                pitch: {
                    50: '#f0fdf4',
                    100: '#dcfce7',
                    200: '#bbf7d0',
                    300: '#86efac',
                    400: '#4ade80',
                    500: '#22c55e',
                    600: '#16a34a',
                    700: '#15803d',
                    800: '#166534',
                    900: '#14532d',
                    950: '#052e16',
                },
                gold: {
                    400: '#facc15',
                    500: '#eab308',
                    600: '#ca8a04',
                },
            },
            // Custom fonts
            fontFamily: {
                display: ['Outfit', 'system-ui', 'sans-serif'],
                body: ['DM Sans', 'system-ui', 'sans-serif'],
            },
            // Custom animations
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'bounce-slow': 'bounce 2s infinite',
                'spin-slow': 'spin 3s linear infinite',
                'wave': 'wave 1.5s ease-in-out infinite',
            },
            keyframes: {
                wave: {
                    '0%, 100%': { transform: 'scaleY(1)' },
                    '50%': { transform: 'scaleY(2)' },
                },
            },
            // Backdrop blur
            backdropBlur: {
                xs: '2px',
            },
        },
    },
    plugins: [],
}


