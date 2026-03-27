import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: '#0a0a0f',
        'dark-card': '#12121a',
        'dark-border': '#1e1e2e',
        accent: '#ef4444',
        'accent-hover': '#dc2626',
        'accent-glow': 'rgba(239, 68, 68, 0.15)',
        based: '#22c55e',
        'based-hover': '#16a34a',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
