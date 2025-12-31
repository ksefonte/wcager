import { WCAGConfig, LinterOptions, LinterResult, ContrastViolation } from './types';
import { getContrastRatio } from './color-utils';
import { getEffectiveBackground } from './background-detector';
import {
  getTextElements,
  getTextColor,
  isLargeText,
  getDirectTextContent,
  generateSelector
} from './text-analyzer';

/**
 * Default WCAG configuration (AA level)
 */
const DEFAULT_WCAG_CONFIG: WCAGConfig = {
  level: 'AA',
  normalTextRatio: 4.5,
  largeTextRatio: 3.0
};

/**
 * Get required contrast ratio based on WCAG config and text size
 */
function getRequiredRatio(
  isLarge: boolean,
  config: WCAGConfig
): number {
  if (config.level === 'AA') {
    return isLarge ? 3.0 : 4.5;
  } else if (config.level === 'AAA') {
    return isLarge ? 4.5 : 7.0;
  } else {
    // Custom
    return isLarge
      ? config.largeTextRatio || 3.0
      : config.normalTextRatio || 4.5;
  }
}

/**
 * Highlight violations on the page
 */
function highlightViolation(element: Element, contrastRatio: number): void {
  const htmlElement = element as HTMLElement;
  htmlElement.style.outline = '3px solid red';
  htmlElement.style.outlineOffset = '2px';
  htmlElement.setAttribute('data-wcager-violation', contrastRatio.toFixed(2));
}

/**
 * Remove all violation highlights
 */
export function clearHighlights(root: Element = document.body): void {
  const highlighted = root.querySelectorAll('[data-wcager-violation]');
  highlighted.forEach((el) => {
    const htmlEl = el as HTMLElement;
    htmlEl.style.outline = '';
    htmlEl.style.outlineOffset = '';
    htmlEl.removeAttribute('data-wcager-violation');
  });
}

/**
 * Main linter function - analyzes DOM for contrast violations
 */
export async function checkContrast(
  options: LinterOptions = {}
): Promise<LinterResult> {
  const {
    wcagConfig = DEFAULT_WCAG_CONFIG,
    includeHidden = false,
    rootElement = document.body,
    highlightViolations = false
  } = options;

  const violations: ContrastViolation[] = [];
  const elements = getTextElements(rootElement);

  for (const element of elements) {
    const textContent = getDirectTextContent(element);

    // Skip empty elements
    if (!textContent) {
      continue;
    }

    const isLarge = isLargeText(element);
    const requiredRatio = getRequiredRatio(isLarge, wcagConfig);

    try {
      const rect = element.getBoundingClientRect();
      const foregroundColor = getTextColor(element);
      const backgroundColor = await getEffectiveBackground(element, rect);

      const contrastRatio = getContrastRatio(foregroundColor, backgroundColor);

      // Check if it's a violation
      if (contrastRatio < requiredRatio) {
        const violation: ContrastViolation = {
          element,
          selector: generateSelector(element),
          textContent: textContent.substring(0, 100), // Limit length
          foregroundColor,
          backgroundColor,
          contrastRatio,
          requiredRatio,
          isLargeText: isLarge,
          wcagLevel: wcagConfig.level === 'AAA' ? 'AAA' : 'AA',
          boundingRect: rect
        };

        violations.push(violation);

        if (highlightViolations) {
          highlightViolation(element, contrastRatio);
        }
      }
    } catch (error) {
      console.warn('Error analyzing element:', element, error);
    }
  }

  return {
    violations,
    totalElements: elements.length,
    timestamp: Date.now()
  };
}

/**
 * Format a violation for console output
 */
export function formatViolation(violation: ContrastViolation): string {
  const { selector, contrastRatio, requiredRatio, textContent, isLargeText } = violation;

  return [
    `Selector: ${selector}`,
    `Text: "${textContent}"`,
    `Contrast: ${contrastRatio.toFixed(2)}:1 (Required: ${requiredRatio}:1)`,
    `Type: ${isLargeText ? 'Large text' : 'Normal text'}`,
    `Foreground: rgba(${violation.foregroundColor.r}, ${violation.foregroundColor.g}, ${violation.foregroundColor.b}, ${violation.foregroundColor.a})`,
    `Background: rgba(${violation.backgroundColor.r}, ${violation.backgroundColor.g}, ${violation.backgroundColor.b}, ${violation.backgroundColor.a})`
  ].join('\n  ');
}

/**
 * Print violations to console
 */
export function reportViolations(result: LinterResult): void {
  console.group(`🎨 WCAG Contrast Report - ${result.violations.length} violations found`);
  console.log(`Total elements analyzed: ${result.totalElements}`);
  console.log(`Timestamp: ${new Date(result.timestamp).toISOString()}`);

  if (result.violations.length === 0) {
    console.log('✅ No contrast violations found!');
  } else {
    result.violations.forEach((violation, index) => {
      console.group(`${index + 1}. ${violation.selector}`);
      console.log(formatViolation(violation));
      console.log('Element:', violation.element);
      console.groupEnd();
    });
  }

  console.groupEnd();
}
