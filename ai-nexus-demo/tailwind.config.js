/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#f8fafc', // Light slate background
                surface: '#ffffff',
                primary: '#1677ff', // AntD Blue
                'tech-purple': '#722ed1', // AntD Purple
                'tech-blue': '#1677ff',
            },
            backdropBlur: {
                'xs': '2px',
            }
        },
    },
    plugins: [],
}
