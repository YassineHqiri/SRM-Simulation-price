/** Colour and font tokens for the SRM simulator (same values as the former CDN config). */
module.exports = {
  content: ['../V2.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Asap', 'system-ui', 'sans-serif'],
        display: ['Asap', 'system-ui', 'sans-serif'],
      },
      colors: {
        surface: '#F5F7F9',
        line: '#E5E7EB',
        ink: '#222222',
        muted: '#5F6368',
        brand: { DEFAULT: '#17729A', hover: '#125E80', tint: '#E8F4FA', bright: '#2090C0' },
        accent: { DEFAULT: '#B34A12', tint: '#FDF0E7', bright: '#E06020' },
        green: { DEFAULT: '#2F7A33', tint: '#EDF7EE', bright: '#50B040' },
        navy: { DEFAULT: '#14506B', tint: '#E6EEF2' },
      },
    },
  },
  plugins: [],
};
