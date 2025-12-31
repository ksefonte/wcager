import { RGB } from './types';

/**
 * Parse CSS color string to RGB object
 */
export function parseColor(colorString: string): RGB {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = colorString;
  ctx.fillRect(0, 0, 1, 1);

  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return { r, g, b, a: a / 255 };
}

/**
 * Convert RGB value to relative luminance
 * https://www.w3.org/TR/WCAG20-TECHS/G17.html
 */
function getLuminanceComponent(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

/**
 * Calculate relative luminance of a color
 */
export function getRelativeLuminance(color: RGB): number {
  const r = getLuminanceComponent(color.r);
  const g = getLuminanceComponent(color.g);
  const b = getLuminanceComponent(color.b);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Calculate contrast ratio between two colors
 * https://www.w3.org/TR/WCAG20-TECHS/G17.html
 */
export function getContrastRatio(foreground: RGB, background: RGB): number {
  const l1 = getRelativeLuminance(foreground);
  const l2 = getRelativeLuminance(background);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Blend two colors accounting for alpha transparency
 */
export function blendColors(foreground: RGB, background: RGB): RGB {
  const alpha = foreground.a;

  return {
    r: Math.round(foreground.r * alpha + background.r * (1 - alpha)),
    g: Math.round(foreground.g * alpha + background.g * (1 - alpha)),
    b: Math.round(foreground.b * alpha + background.b * (1 - alpha)),
    a: 1
  };
}

/**
 * Blend multiple color layers from top to bottom
 */
export function blendColorStack(colors: RGB[]): RGB {
  if (colors.length === 0) {
    return { r: 255, g: 255, b: 255, a: 1 }; // Default to white
  }

  let result = colors[colors.length - 1];

  for (let i = colors.length - 2; i >= 0; i--) {
    result = blendColors(colors[i], result);
  }

  return result;
}

/**
 * Convert RGB to CSS string for debugging
 */
export function rgbToString(color: RGB): string {
  return `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
}
