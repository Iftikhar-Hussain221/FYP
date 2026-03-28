/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#F0FDF4',
                    100: '#DCFCE7',
                    200: '#BBF7D0',
                    300: 'var(--primary-xxlight)',
                    400: 'var(--primary-xlight)',
                    500: 'var(--primary)',
                    600: 'var(--primary-light)',
                    700: 'var(--primary-dark)',
                    800: '#166534',
                    900: '#14532D',
                    950: '#052e16',
                },
                luxury: {
                    gold: '#D4AF37',
                    silver: '#C0C0C0',
                    black: '#1A1A1A',
                    charcoal: '#333333',
                    emerald: '#065F46',
                }
            },
            fontFamily: {
                heading: ['Outfit', 'sans-serif'],
                body: ['Inter', 'sans-serif'],
            },
            backdropBlur: {
                xs: '2px',
            }
        },
    },
    plugins: [],
}
