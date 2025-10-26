/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('nativewind/preset')],              // NativeWind preset
  darkMode: 'class',                                   // allow manual toggling
  content: [
    './App.{ts,tsx,js,jsx}',
    './app/**/*.{ts,tsx,js,jsx}',
    './components/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // token utilities -> support opacity: bg-bg/80, text-fg/60, etc.
        bg:       'rgb(var(--bg) / <alpha-value>)',
        fg:       'rgb(var(--fg) / <alpha-value>)',
        card:     'rgb(var(--card) / <alpha-value>)',
        border:   'rgb(var(--border) / <alpha-value>)',
        primary:  'rgb(var(--primary) / <alpha-value>)',
        'primary-fg': 'rgb(var(--primary-fg) / <alpha-value>)',
        'header-bg': 'rgb(var(--header-bg) / <alpha-value>)',
        'header-fg': 'rgb(var(--header-fg) / <alpha-value>)',
        'theme-sun': 'rgb(var(--theme-sun) / <alpha-value>)',
        'theme-moon': 'rgb(var(--theme-moon) / <alpha-value>)',
      },
    },
  },
};
