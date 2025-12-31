# wcager Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         wcager Linter                           │
│                                                                 │
│  ┌────────────────┐    ┌──────────────┐    ┌────────────────┐ │
│  │ DOM Traversal  │───▶│  Background  │───▶│   Contrast     │ │
│  │   (TreeWalk)   │    │  Detection   │    │  Calculation   │ │
│  └────────────────┘    └──────────────┘    └────────────────┘ │
│         │                      │                     │          │
│         ▼                      ▼                     ▼          │
│  ┌────────────────────────────────────────────────────────┐   │
│  │              Violation Reporter                        │   │
│  └────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

```
User calls checkContrast()
        │
        ▼
┌───────────────────┐
│ Get all text      │
│ elements (DOM)    │────────┐
└───────────────────┘        │
                             ▼
                    ┌─────────────────────┐
                    │ For each element:   │
                    │                     │
                    │ 1. Get text color   │
                    │ 2. Find background  │
                    │ 3. Calc contrast    │
                    │ 4. Check threshold  │
                    └─────────────────────┘
                             │
                    ┌────────┴────────┐
                    │                 │
                   Pass              Fail
                    │                 │
                    │                 ▼
                    │        ┌─────────────────┐
                    │        │ Add to          │
                    │        │ violations[]    │
                    │        └─────────────────┘
                    │                 │
                    └────────┬────────┘
                             ▼
                    ┌─────────────────┐
                    │ Return result:  │
                    │ {               │
                    │   violations,   │
                    │   totalElements │
                    │ }               │
                    └─────────────────┘
```

## Module Dependencies

```
┌──────────────────────────────────────────────────────────┐
│                        index.ts                          │
│                    (Public API)                          │
└──────────────────────┬───────────────────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         │             │             │
         ▼             ▼             ▼
    ┌────────┐   ┌─────────┐   ┌──────────────┐
    │ types  │   │ linter  │   │ color-utils  │
    └────────┘   └─────────┘   └──────────────┘
                      │               │
         ┌────────────┼───────────────┤
         │            │               │
         ▼            ▼               ▼
┌──────────────┐ ┌────────────┐ ┌──────────┐
│ background-  │ │   text-    │ │  types   │
│  detector    │ │  analyzer  │ └──────────┘
└──────────────┘ └────────────┘
         │            │
         └──────┬─────┘
                │
                ▼
         ┌────────────┐
         │color-utils │
         └────────────┘
```

## Background Detection Algorithm

```
getEffectiveBackground(element, textRect)
│
├─▶ Initialize colorStack = []
│
├─▶ currentElement = element
│
└─▶ While currentElement exists:
    │
    ├─▶ Get computed background style
    │
    ├─▶ Is complex (image/gradient)?
    │   │
    │   ├─▶ Yes: Sample pixel from canvas
    │   │         │
    │   │         ├─▶ Create canvas
    │   │         ├─▶ Draw background
    │   │         ├─▶ getImageData(x, y)
    │   │         └─▶ Extract RGBA
    │   │
    │   └─▶ No:  Extract backgroundColor
    │
    ├─▶ If color has alpha > 0:
    │   └─▶ Add to colorStack
    │
    ├─▶ If color is opaque (alpha = 1):
    │   └─▶ BREAK (no need to go further)
    │
    └─▶ currentElement = parent

┌─▶ Add document background as fallback

└─▶ Blend all colors bottom-to-top:
    │
    └─▶ For each layer from bottom:
        result = blend(current, result)
        
    Return final blended color
```

## Contrast Calculation

```
getContrastRatio(foreground, background)
│
├─▶ Convert foreground to luminance (L1)
│   │
│   └─▶ For each R, G, B:
│       ├─▶ Normalize: value / 255
│       ├─▶ If ≤ 0.03928: val / 12.92
│       └─▶ Else: ((val + 0.055) / 1.055) ^ 2.4
│
├─▶ Convert background to luminance (L2)
│
├─▶ lighter = max(L1, L2)
│
├─▶ darker = min(L1, L2)
│
└─▶ Return (lighter + 0.05) / (darker + 0.05)
```

## Component Interaction Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                         Browser/App                          │
└────────────────────────┬─────────────────────────────────────┘
                         │ import { checkContrast }
                         ▼
┌──────────────────────────────────────────────────────────────┐
│                      wcager Library                          │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ linter.ts                                              │ │
│  │   checkContrast(options)                               │ │
│  └──┬────────────────┬────────────────┬──────────────────┘ │
│     │                │                │                     │
│     │ getTextElements│ getTextColor   │ getEffectiveBackground
│     │                │                │                     │
│  ┌──▼────────────┐ ┌─▼──────────┐ ┌──▼──────────────────┐ │
│  │text-analyzer  │ │color-utils │ │background-detector  │ │
│  └───────────────┘ └────────────┘ └─────────────────────┘ │
│                         │                                   │
│                         │ Uses DOM APIs:                    │
│                         │ - getComputedStyle()              │
│                         │ - getBoundingClientRect()         │
│                         │ - Canvas 2D Context               │
│                         │ - TreeWalker                      │
│                         ▼                                   │
└──────────────────────────────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│                      Browser DOM                             │
└──────────────────────────────────────────────────────────────┘
```

## Performance Characteristics

### Time Complexity
- **DOM Traversal**: O(n) - where n = number of DOM nodes
- **Background Detection**: O(d) - where d = depth of element nesting
- **Contrast Calculation**: O(1) - constant time per element
- **Overall**: O(n × d) - typically linear for most pages

### Space Complexity
- **Color Stack**: O(d) - depth of nesting
- **Violations Array**: O(v) - where v = number of violations
- **Element Array**: O(n) - cached text elements
- **Overall**: O(n + v + d) - linear in page size

### Optimization Points
1. **Early termination** when opaque background found
2. **Caching** of computed styles
3. **Filtering** invisible elements before processing
4. **Lazy evaluation** of background sampling

## Extension Points

The architecture supports extension through:

1. **Custom WCAG Config**
   ```typescript
   interface WCAGConfig {
     level: 'AA' | 'AAA' | 'custom';
     normalTextRatio?: number;
     largeTextRatio?: number;
   }
   ```

2. **Custom Reporting**
   ```typescript
   function customReporter(result: LinterResult) {
     // Custom violation handling
   }
   ```

3. **Filtered Checking**
   ```typescript
   checkContrast({
     rootElement: specificSection,
     includeHidden: false
   })
   ```

## Error Handling

```
Try-catch boundaries:
│
├─▶ Main checkContrast()
│   └─▶ Catches: DOM access errors, API errors
│
├─▶ getEffectiveBackground()
│   └─▶ Catches: Canvas errors, sampling failures
│       └─▶ Fallback: Default to white background
│
└─▶ parseColor()
    └─▶ Catches: Invalid color strings
        └─▶ Fallback: Return transparent
```

## Testing Strategy

```
Unit Tests (Planned)
├─▶ color-utils.ts
│   ├─▶ Test contrast calculations
│   ├─▶ Test color parsing
│   └─▶ Test blending algorithm
│
├─▶ text-analyzer.ts
│   ├─▶ Test large text detection
│   ├─▶ Test visibility checks
│   └─▶ Test selector generation
│
└─▶ background-detector.ts
    ├─▶ Test simple backgrounds
    ├─▶ Test nested transparency
    └─▶ Test gradient sampling

Integration Tests
├─▶ Playwright/Puppeteer
│   ├─▶ Test on known pages
│   └─▶ Verify violation counts
│
└─▶ Browser testing
    ├─▶ demo.html validation
    └─▶ Cross-browser checks
```
