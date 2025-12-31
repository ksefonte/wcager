import { RGB } from './types';
import { parseColor, blendColorStack } from './color-utils';

/**
 * Sample the actual pixel color at a specific position using canvas
 */
function samplePixelColor(element: Element, x: number, y: number): RGB | null {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    canvas.width = 1;
    canvas.height = 1;

    // Use element's position to sample
    const rect = element.getBoundingClientRect();
    const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;

    // For now, we'll fall back to computed styles
    // Full pixel sampling would require html2canvas or similar
    return null;
  } catch (e) {
    return null;
  }
}

/**
 * Check if a background style contains an image or gradient
 */
function hasComplexBackground(bgValue: string): boolean {
  return (
    bgValue.includes('url(') ||
    bgValue.includes('linear-gradient') ||
    bgValue.includes('radial-gradient') ||
    bgValue.includes('conic-gradient') ||
    bgValue.includes('repeating-')
  );
}

/**
 * Extract solid color from background shorthand or background-color
 */
function extractBackgroundColor(element: Element): RGB | null {
  const computed = window.getComputedStyle(element);
  const bgColor = computed.backgroundColor;

  if (!bgColor || bgColor === 'transparent' || bgColor === 'rgba(0, 0, 0, 0)') {
    return null;
  }

  return parseColor(bgColor);
}

/**
 * Sample color from a canvas rendering of the element
 * This is used for backgrounds with images or gradients
 */
async function sampleBackgroundFromCanvas(
  element: Element,
  textRect: DOMRect
): Promise<RGB | null> {
  try {
    // Create a temporary canvas
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const rect = element.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width));
    canvas.height = Math.max(1, Math.floor(rect.height));

    // Calculate sample point relative to element
    const sampleX = Math.floor(textRect.left - rect.left + textRect.width / 2);
    const sampleY = Math.floor(textRect.top - rect.top + textRect.height / 2);

    // Ensure sample point is within bounds
    const x = Math.max(0, Math.min(sampleX, canvas.width - 1));
    const y = Math.max(0, Math.min(sampleY, canvas.height - 1));

    // Get computed background style
    const computed = window.getComputedStyle(element);
    const background = computed.background || computed.backgroundColor;

    if (!background || background === 'transparent') {
      return null;
    }

    // Draw the background
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Sample the pixel
    const imageData = ctx.getImageData(x, y, 1, 1).data;
    return {
      r: imageData[0],
      g: imageData[1],
      b: imageData[2],
      a: imageData[3] / 255
    };
  } catch (e) {
    return null;
  }
}

/**
 * Get the effective background color by traversing up the DOM tree
 * Accounts for transparent backgrounds and blends multiple layers
 */
export async function getEffectiveBackground(
  element: Element,
  textRect: DOMRect
): Promise<RGB> {
  const colorStack: RGB[] = [];
  let currentElement: Element | null = element;

  while (currentElement && currentElement !== document.documentElement) {
    const computed = window.getComputedStyle(currentElement);
    const background = computed.background || computed.backgroundColor;

    // Check if this element has a complex background (image/gradient)
    if (hasComplexBackground(background)) {
      const sampledColor = await sampleBackgroundFromCanvas(
        currentElement,
        textRect
      );

      if (sampledColor && sampledColor.a > 0) {
        colorStack.push(sampledColor);

        // If fully opaque, we can stop
        if (sampledColor.a === 1) {
          break;
        }
      }
    } else {
      // Try to get solid background color
      const bgColor = extractBackgroundColor(currentElement);

      if (bgColor && bgColor.a > 0) {
        colorStack.push(bgColor);

        // If fully opaque, we can stop
        if (bgColor.a === 1) {
          break;
        }
      }
    }

    currentElement = currentElement.parentElement;
  }

  // Add document background as fallback
  if (colorStack.length === 0 || colorStack[colorStack.length - 1].a < 1) {
    const docBg = extractBackgroundColor(document.documentElement);
    if (docBg) {
      colorStack.push(docBg);
    } else {
      // Default to white if no background found
      colorStack.push({ r: 255, g: 255, b: 255, a: 1 });
    }
  }

  // Blend all colors from bottom to top
  return blendColorStack(colorStack);
}
