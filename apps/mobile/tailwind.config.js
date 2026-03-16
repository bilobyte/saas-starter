/** @type {import('tailwindcss').Config} */
const { palette, Spacing, BorderRadius } = require("./src/constants/tokens");

// Helper to convert unitless numbers to px strings (which NativeWind prefers for consistency)
const toPx = (obj) => Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, typeof v === 'number' ? `${v}px` : v])
);

/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/app/**/*.{js,jsx,ts,tsx}",
        "./src/components/**/*.{js,jsx,ts,tsx}",
        "./src/modules/**/*.{js,jsx,ts,tsx}",
        "./src/screens/**/*.{js,jsx,ts,tsx}",
    ],
    presets: [require("nativewind/preset")],
    theme: {
        extend: {
            colors: {
                primary: palette.primary,
                secondary: palette.secondary,
                accent: palette.accent,
                surface: palette.neutral,
                test: "var(--color-test)"
            },
            fontFamily: {
                sans: ['System'],
                display: ['System'],
            },
            borderRadius: {
                ...toPx(BorderRadius),
                '2.5xl': '20px', // Keeping specific overrides if needed, or rely on tokens
                '3xl': '24px',
                '4xl': '32px',
            },
            spacing: toPx(Spacing),
        },
    },
    plugins: [],
}
