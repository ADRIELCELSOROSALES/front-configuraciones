module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { blue500: '#5f73dc', blue50: '#eff1fc', violet500: '#7c4be4', ink: '#111827', body: '#374151', muted: '#6b7280', line: '#e5e7eb', navy: '#28305c' },
      fontFamily: { sans: ['"Red Hat Display"', 'system-ui', 'sans-serif'], mono: ['"JetBrains Mono"', 'monospace'] },
      boxShadow: { card: '0 1px 2px -1px #121A2B0F, 0 1px 2px #121A2B1A' },
    },
  },
  plugins: [],
};
