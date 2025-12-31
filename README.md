# wcager

**W**eb **C**ontrast **A**ccessibility **G**uard**er** - A visual contrast linter that detects WCAG violations by analyzing the actual rendered DOM.

## Features

- **Visual Background Detection**: Accurately detects the true background color as seen by users, not just CSS relationships
- **Nested Element Support**: Traverses through multiple layers of `<div>`s and components to find the effective background
- **Transparency Handling**: Properly blends semi-transparent backgrounds to calculate actual contrast
- **Image & Gradient Support**: Samples pixel colors from background images and gradients using canvas API
- **WCAG Compliant**: Supports both AA and AAA conformance levels
- **Framework Agnostic**: Works with React, Next.js, Vue, vanilla JS, or any web framework
- **Multiple Usage Modes**: Use in browser, Playwright/Puppeteer tests, or as a bookmarklet

## Installation

```bash
npm install wcager
# or
yarn add wcager
# or
pnpm add wcager
```

## Quick Start

### Browser Usage

```typescript
import { checkContrast, reportViolations } from 'wcager';

// Run contrast check on the current page
const result = await checkContrast({
  wcagConfig: { level: 'AA' },
  highlightViolations: true
});

// Print results to console
reportViolations(result);

// Access violations programmatically
result.violations.forEach(violation => {
  console.log(`${violation.selector}: ${violation.contrastRatio.toFixed(2)}:1`);
});
```

### Playwright/Puppeteer Testing

```typescript
import { test, expect } from '@playwright/test';
import { checkContrast } from 'wcager';

test('should have no contrast violations', async ({ page }) => {
  await page.goto('http://localhost:3000');

  const violations = await page.evaluate(async () => {
    const { checkContrast } = await import('wcager');
    const result = await checkContrast({ wcagConfig: { level: 'AA' } });
    return result.violations;
  });

  expect(violations).toHaveLength(0);
});
```

### Next.js Development Tool

Add a floating contrast checker to your Next.js app during development:

```tsx
// components/ContrastDevTool.tsx
import { ContrastDevTool } from 'wcager/examples/nextjs-integration';

// In your _app.tsx or layout.tsx
export default function App({ Component, pageProps }) {
  return (
    <>
      <Component {...pageProps} />
      {process.env.NODE_ENV === 'development' && <ContrastDevTool />}
    </>
  );
}
```

Press `Ctrl+Shift+C` to run the contrast check!

## API Reference

### `checkContrast(options?): Promise<LinterResult>`

Main function to analyze the DOM for contrast violations.

**Options:**

```typescript
interface LinterOptions {
  wcagConfig?: WCAGConfig;      // WCAG conformance configuration
  includeHidden?: boolean;       // Check hidden elements (default: false)
  rootElement?: Element;         // Root element to start from (default: document.body)
  highlightViolations?: boolean; // Highlight violations with red outline (default: false)
}

interface WCAGConfig {
  level: 'AA' | 'AAA' | 'custom';
  normalTextRatio?: number;  // Custom ratio for normal text
  largeTextRatio?: number;   // Custom ratio for large text (18pt+ or 14pt+ bold)
}
```

**Returns:**

```typescript
interface LinterResult {
  violations: ContrastViolation[];
  totalElements: number;
  timestamp: number;
}

interface ContrastViolation {
  element: Element;
  selector: string;
  textContent: string;
  foregroundColor: RGB;
  backgroundColor: RGB;
  contrastRatio: number;
  requiredRatio: number;
  isLargeText: boolean;
  wcagLevel: 'AA' | 'AAA';
  boundingRect: DOMRect;
}
```

### `reportViolations(result: LinterResult): void`

Prints a formatted report to the browser console.

### `clearHighlights(root?: Element): void`

Removes all violation highlights from the page.

### Utility Functions

```typescript
// Color utilities
parseColor(colorString: string): RGB
getContrastRatio(foreground: RGB, background: RGB): number
getRelativeLuminance(color: RGB): number
blendColors(foreground: RGB, background: RGB): RGB

// Text analysis
isLargeText(element: Element): boolean
getTextColor(element: Element): RGB
getEffectiveBackground(element: Element, textRect: DOMRect): Promise<RGB>
```

## How It Works

### 1. DOM Traversal
wcager walks through the DOM tree and identifies all elements containing text. It filters out invisible elements and non-text content.

### 2. Visual Background Detection
For each text element, wcager:
1. Traverses up the DOM tree from the text element to the document root
2. Collects all background layers (colors, images, gradients)
3. Accounts for transparency and alpha channels
4. Blends layers from top to bottom to get the actual visible background

### 3. Image & Gradient Sampling
When a background image or gradient is detected:
1. Creates a temporary canvas element
2. Renders the background onto the canvas
3. Samples the pixel color at the text position
4. Uses the sampled color for contrast calculation

### 4. Contrast Calculation
Uses the WCAG 2.1 formula:
```
contrast = (lighter + 0.05) / (darker + 0.05)
```

Where luminance is calculated as:
```
L = 0.2126 * R + 0.7152 * G + 0.0722 * B
```

### 5. WCAG Compliance
- **AA Normal Text**: 4.5:1 minimum
- **AA Large Text**: 3:1 minimum (18pt+ or 14pt+ bold)
- **AAA Normal Text**: 7:1 minimum
- **AAA Large Text**: 4.5:1 minimum

## Examples

### Custom WCAG Configuration

```typescript
const result = await checkContrast({
  wcagConfig: {
    level: 'custom',
    normalTextRatio: 5.0,  // Stricter than AA
    largeTextRatio: 3.5
  }
});
```

### Check Specific Section

```typescript
const section = document.querySelector('#main-content');
const result = await checkContrast({
  rootElement: section,
  highlightViolations: true
});
```

### CI/CD Integration

```typescript
// test/contrast.spec.ts
import { test } from '@playwright/test';
import * as fs from 'fs';

test('contrast audit', async ({ page }) => {
  await page.goto('http://localhost:3000');

  const result = await page.evaluate(async () => {
    const { checkContrast } = await import('wcager');
    return await checkContrast({ wcagConfig: { level: 'AA' } });
  });

  // Save results
  fs.writeFileSync(
    'contrast-report.json',
    JSON.stringify(result, null, 2)
  );

  // Fail if violations found
  if (result.violations.length > 0) {
    throw new Error(`Found ${result.violations.length} contrast violations`);
  }
});
```

## Browser Compatibility

wcager works in all modern browsers that support:
- `window.getComputedStyle()`
- `Canvas API`
- `getBoundingClientRect()`
- `TreeWalker API`

Tested in:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Limitations

1. **Dynamic Content**: Run wcager after content has fully loaded
2. **iframes**: Cross-origin iframes cannot be analyzed due to browser security
3. **Canvas Rendering**: Some complex CSS effects may not render perfectly in canvas
4. **Performance**: Large DOMs (10,000+ elements) may take a few seconds to analyze

## Contributing

Contributions welcome! Please open an issue or PR.

## License

MIT

## Related Projects

- [axe-core](https://github.com/dequelabs/axe-core) - Comprehensive accessibility testing
- [pa11y](https://github.com/pa11y/pa11y) - Automated accessibility testing
- [color-contrast-checker](https://www.npmjs.com/package/color-contrast-checker) - Simple contrast calculation

## Why "wcager"?

**W**eb **C**ontrast **A**ccessibility **G**uard**er** - A tool that guards your web applications against contrast accessibility violations.
