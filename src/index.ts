// Main exports
export { checkContrast, clearHighlights, reportViolations, formatViolation } from './linter';

// Types
export type {
  WCAGConfig,
  RGB,
  ContrastViolation,
  LinterOptions,
  LinterResult
} from './types';

// Utilities (for advanced usage)
export {
  parseColor,
  getRelativeLuminance,
  getContrastRatio,
  blendColors,
  rgbToString
} from './color-utils';

export { getEffectiveBackground } from './background-detector';

export {
  isElementVisible,
  isLargeText,
  getTextColor,
  getTextElements,
  generateSelector
} from './text-analyzer';
