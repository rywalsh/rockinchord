export const FONTS = {
  'JetBrains Mono': '"JetBrains Mono", monospace',
  Arial: 'Arial, sans-serif',
  Helvetica: 'Helvetica, Arial, sans-serif',
  Verdana: 'Verdana, sans-serif',
  Georgia: 'Georgia, serif',
  'Times New Roman': '"Times New Roman", serif',
  'Courier New': '"Courier New", monospace',
};

export const SIZES = [6.75, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 24];
export const DEFAULT_TYPOGRAPHY = { font: 'Verdana', lyricSize: 10, chordSize: 8 };

export function isTypography(value) {
  return value !== null && typeof value === 'object' &&
    Object.hasOwn(FONTS, value.font) &&
    SIZES.includes(value.lyricSize) && SIZES.includes(value.chordSize);
}
