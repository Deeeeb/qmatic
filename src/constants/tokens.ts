export const C = {
  ink: '#0A0F1E',
  ink2: '#1A2035',
  blue: '#1D6FEB',
  blueD: '#1558C0',
  blueL: '#EBF2FF',
  teal: '#0ABFBC',
  green: '#16A34A',
  greenL: '#DCFCE7',
  amber: '#D97706',
  red: '#DC2626',
  g50: '#F9FAFB',
  g100: '#F3F4F6',
  g200: '#E5E7EB',
  g300: '#D1D5DB',
  g400: '#9CA3AF',
  g500: '#6B7280',
  g600: '#4B5563',
  g700: '#374151',
  g800: '#1F2937',
  g900: '#111827',
  white: '#FFFFFF',
} as const;

export const FONT_STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:.5; } }
  @keyframes float { 0%,100% { transform:translateY(0px); } 50% { transform:translateY(-10px); } }
  @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
  @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  .fade-up { animation: fadeUp 0.6s ease both; }
  .fade-up-d1 { animation: fadeUp 0.6s .1s ease both; }
  .fade-up-d2 { animation: fadeUp 0.6s .2s ease both; }
  .fade-up-d3 { animation: fadeUp 0.6s .3s ease both; }
  .fade-up-d4 { animation: fadeUp 0.6s .4s ease both; }
  .float { animation: float 4s ease-in-out infinite; }
`;
