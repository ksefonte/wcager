# Quick Start Guide

Get started with wcager in 5 minutes!

## Installation

```bash
npm install wcager
```

## Try the Demo

1. Clone or download this repository
2. Build the library:
   ```bash
   npm install
   npm run build
   ```
3. Open `demo.html` in your browser
4. Click "Run Contrast Audit" to see wcager in action!

## Basic Usage

### In the Browser

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Page</title>
</head>
<body>
  <!-- Your content -->
  <p style="color: #888; background: #aaa;">Low contrast text</p>

  <!-- Load wcager -->
  <script type="module">
    import { checkContrast, reportViolations } from './node_modules/wcager/dist/index.js';

    // Run the check
    const result = await checkContrast({
      wcagConfig: { level: 'AA' },
      highlightViolations: true
    });

    // Print to console
    reportViolations(result);
  </script>
</body>
</html>
```

### In TypeScript/JavaScript

```typescript
import { checkContrast } from 'wcager';

async function auditPage() {
  const result = await checkContrast({
    wcagConfig: { level: 'AA' }
  });

  console.log(`Found ${result.violations.length} violations`);

  result.violations.forEach(v => {
    console.log(`${v.selector}: ${v.contrastRatio.toFixed(2)}:1`);
  });
}

auditPage();
```

### In Playwright Tests

```typescript
import { test, expect } from '@playwright/test';

test('should pass WCAG AA contrast requirements', async ({ page }) => {
  await page.goto('http://localhost:3000');

  const violationCount = await page.evaluate(async () => {
    // Inject wcager
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/wcager@latest/dist/index.js';
    await new Promise(resolve => {
      script.onload = resolve;
      document.head.appendChild(script);
    });

    // Run check
    const { checkContrast } = (window as any).wcager;
    const result = await checkContrast({ wcagConfig: { level: 'AA' } });

    return result.violations.length;
  });

  expect(violationCount).toBe(0);
});
```

### In Next.js (Development Only)

Create a component in `components/ContrastDevTool.tsx`:

```tsx
'use client';

import { useEffect, useState } from 'react';

export function ContrastDevTool() {
  const [violations, setViolations] = useState([]);

  const runCheck = async () => {
    const { checkContrast } = await import('wcager');
    const result = await checkContrast({
      wcagConfig: { level: 'AA' },
      highlightViolations: true
    });
    setViolations(result.violations);
  };

  if (process.env.NODE_ENV !== 'development') return null;

  return (
    <button
      onClick={runCheck}
      style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        padding: '12px 20px',
        background: '#4f46e5',
        color: 'white',
        border: 'none',
        borderRadius: 8,
        cursor: 'pointer'
      }}
    >
      🎨 Check Contrast ({violations.length})
    </button>
  );
}
```

Then add to your layout:

```tsx
// app/layout.tsx
import { ContrastDevTool } from '@/components/ContrastDevTool';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <ContrastDevTool />
      </body>
    </html>
  );
}
```

## Configuration Options

### WCAG Levels

```typescript
// AA Level (default)
await checkContrast({
  wcagConfig: { level: 'AA' }  // 4.5:1 normal, 3:1 large
});

// AAA Level
await checkContrast({
  wcagConfig: { level: 'AAA' }  // 7:1 normal, 4.5:1 large
});

// Custom ratios
await checkContrast({
  wcagConfig: {
    level: 'custom',
    normalTextRatio: 5.0,
    largeTextRatio: 3.5
  }
});
```

### Other Options

```typescript
await checkContrast({
  wcagConfig: { level: 'AA' },
  rootElement: document.querySelector('#main'),  // Check specific section
  highlightViolations: true,                     // Add red outlines
  includeHidden: false                           // Skip hidden elements (default)
});
```

## What Gets Checked?

wcager analyzes:
- ✅ Text color vs background color
- ✅ Nested elements with transparency
- ✅ Background images and gradients (samples actual pixels)
- ✅ Large text (different requirements)
- ✅ Multiple overlapping background layers

wcager follows WCAG 2.1 guidelines:
- **Normal text**: 4.5:1 (AA) or 7:1 (AAA)
- **Large text** (18pt+ or 14pt+ bold): 3:1 (AA) or 4.5:1 (AAA)

## Common Patterns

### CI/CD Integration

```typescript
// test/accessibility.spec.ts
import { test } from '@playwright/test';

test('contrast compliance', async ({ page }) => {
  await page.goto('http://localhost:3000');

  const result = await page.evaluate(async () => {
    const { checkContrast } = await import('wcager');
    return await checkContrast({ wcagConfig: { level: 'AA' } });
  });

  if (result.violations.length > 0) {
    console.log('Violations found:');
    result.violations.forEach(v => {
      console.log(`  - ${v.selector}: ${v.contrastRatio.toFixed(2)}:1`);
    });
    throw new Error(`Found ${result.violations.length} contrast violations`);
  }
});
```

### Generate Report

```typescript
import { checkContrast } from 'wcager';
import fs from 'fs';

const result = await checkContrast({ wcagConfig: { level: 'AA' } });

const report = {
  timestamp: new Date().toISOString(),
  violations: result.violations.map(v => ({
    selector: v.selector,
    text: v.textContent,
    contrast: v.contrastRatio,
    required: v.requiredRatio
  }))
};

fs.writeFileSync('contrast-report.json', JSON.stringify(report, null, 2));
```

## Next Steps

- Read the full [README](./README.md) for detailed API documentation
- Check out [examples/](./examples/) for more integration examples
- See [CONTRIBUTING.md](./CONTRIBUTING.md) to contribute

## Troubleshooting

**Q: "wcager is not defined"**
A: Make sure to import or load the library before calling functions.

**Q: No violations detected but I see low contrast**
A: Check that elements are visible (not `display: none`) and the page is fully loaded.

**Q: Performance is slow on large pages**
A: Use `rootElement` option to check specific sections, or run checks in development only.

**Q: Works in dev but not in production build**
A: Ensure wcager is included in your production bundle or loaded from a CDN.
