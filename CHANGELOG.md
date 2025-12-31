# Changelog

All notable changes to wcager will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2024-12-31

### Added
- Initial release of wcager
- Core contrast checking functionality using WCAG 2.1 guidelines
- Visual background detection that handles nested elements
- Support for transparent and semi-transparent backgrounds
- Background image and gradient color sampling using canvas API
- WCAG AA and AAA level support
- Custom contrast ratio configuration
- DOM traversal to find all text-containing elements
- Text size detection for large text rules (18pt+ or 14pt+ bold)
- Violation highlighting with visual outlines
- Console reporting with formatted output
- TypeScript type definitions
- Programmatic API for browser and Node.js usage
- Examples for:
  - Playwright/Puppeteer integration
  - Next.js development tool
  - Browser script injection
  - Bookmarklet usage
- Comprehensive documentation and quick start guide

### Features
- ✅ Analyzes actual rendered colors, not just CSS
- ✅ Handles multiple layers of transparency
- ✅ Samples from gradients and background images
- ✅ Framework-agnostic (works with any web framework)
- ✅ TypeScript support with full type definitions
- ✅ Configurable WCAG levels (AA, AAA, custom)
- ✅ Element highlighting for easy debugging
- ✅ Detailed violation reports with selectors

### Known Limitations
- Canvas rendering may not perfectly replicate all CSS effects
- Cross-origin iframes cannot be analyzed
- Large DOMs (10,000+ elements) may take several seconds
- Some complex CSS filters are not supported

## [Unreleased]

### Planned
- Unit test suite
- Performance optimizations for large pages
- Support for CSS filters and backdrop-filter
- SVG text analysis
- Batch processing mode
- HTML report generation
- Browser extension version
- Integration with popular testing frameworks
