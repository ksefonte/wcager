import { RGB } from './types';
import { parseColor } from './color-utils';

/**
 * Check if an element is visible to the user
 */
export function isElementVisible(element: Element): boolean {
  const computed = window.getComputedStyle(element);

  // Check display and visibility
  if (
    computed.display === 'none' ||
    computed.visibility === 'hidden' ||
    computed.opacity === '0'
  ) {
    return false;
  }

  // Check if element has dimensions
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return false;
  }

  return true;
}

/**
 * Check if text is considered "large" by WCAG standards
 * Large text is 18pt (24px) or larger, or 14pt (18.5px) bold or larger
 */
export function isLargeText(element: Element): boolean {
  const computed = window.getComputedStyle(element);
  const fontSize = parseFloat(computed.fontSize);
  const fontWeight = computed.fontWeight;

  // 18pt = 24px at default 96 DPI
  if (fontSize >= 24) {
    return true;
  }

  // 14pt = 18.66px, bold
  const isBold =
    fontWeight === 'bold' ||
    fontWeight === 'bolder' ||
    parseInt(fontWeight) >= 700;

  if (fontSize >= 18.66 && isBold) {
    return true;
  }

  return false;
}

/**
 * Get the text color of an element
 */
export function getTextColor(element: Element): RGB {
  const computed = window.getComputedStyle(element);
  const color = computed.color;

  return parseColor(color);
}

/**
 * Get all text-containing elements in the DOM
 */
export function getTextElements(root: Element = document.body): Element[] {
  const elements: Element[] = [];
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT,
    {
      acceptNode: (node) => {
        const element = node as Element;

        // Skip script, style, and non-visible elements
        if (
          element.tagName === 'SCRIPT' ||
          element.tagName === 'STYLE' ||
          element.tagName === 'NOSCRIPT'
        ) {
          return NodeFilter.FILTER_REJECT;
        }

        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  let currentNode: Node | null = walker.currentNode;

  while (currentNode) {
    const element = currentNode as Element;

    // Check if element has direct text content (not just from children)
    const hasDirectText = Array.from(element.childNodes).some(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
    );

    if (hasDirectText && isElementVisible(element)) {
      elements.push(element);
    }

    currentNode = walker.nextNode();
  }

  return elements;
}

/**
 * Get the visible text content of an element (only direct text nodes)
 */
export function getDirectTextContent(element: Element): string {
  return Array.from(element.childNodes)
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent || '')
    .join('')
    .trim();
}

/**
 * Generate a unique CSS selector for an element
 */
export function generateSelector(element: Element): string {
  if (element.id) {
    return `#${element.id}`;
  }

  const path: string[] = [];
  let current: Element | null = element;

  while (current && current !== document.body) {
    let selector = current.tagName.toLowerCase();

    if (current.className && typeof current.className === 'string') {
      const classes = current.className
        .split(/\s+/)
        .filter(Boolean)
        .join('.');
      if (classes) {
        selector += `.${classes}`;
      }
    }

    // Add nth-child if needed for uniqueness
    const parent = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(
        (el) => el.tagName === current!.tagName
      );

      if (siblings.length > 1) {
        const index = siblings.indexOf(current) + 1;
        selector += `:nth-of-type(${index})`;
      }
    }

    path.unshift(selector);
    current = current.parentElement;
  }

  return path.join(' > ');
}
