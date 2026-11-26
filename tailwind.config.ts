import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: { 1: '#f6f9fe', 2: '#7f51f9', 3: '#6936f2' },
        accent: {
          DEFAULT: '#8b5cf6',
          foreground: '#ffffff',
          red: '#d9206e',
          green: '#079455',
          yellow: '#fdb022',
        },
      },
      fontFamily: {
        sans: ['var(--font-sf-pro)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
