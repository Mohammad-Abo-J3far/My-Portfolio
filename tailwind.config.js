/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  // Keep: with important: true the custom `.animate-slide-up` / `.animate-scale-in` / `.animate-fade-in`
  // utilities get `animation: ... !important`, whose shorthand resets animation-delay and beats the inline
  // `style={{ animationDelay }}` on the section/portfolio cards. Without it those delays apply to
  // keyframes that have no fill-mode, so a card shows, jumps to opacity 0, then fades in (flicker).
  // First element that changed: the first About card on "/" (AboutSection `animate-slide-up`, inline delay 0.1s).
  // Removing this also needs an animation-fill-mode / delay decision (outside T-05's no-visual-change scope).
  important: true,
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: {
      xxs: '340px',
      xs: '440px',
      xsm: '540px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      xxl: '1536px',
    },
  },
}