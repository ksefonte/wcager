# Contributing to wcager

Thank you for your interest in contributing to wcager!

## Development Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/wcager.git
cd wcager
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

4. Watch mode for development:
```bash
npm run dev
```

## Project Structure

```
wcager/
├── src/
│   ├── types.ts              # TypeScript type definitions
│   ├── color-utils.ts        # Color parsing and contrast calculations
│   ├── background-detector.ts # Background color detection logic
│   ├── text-analyzer.ts      # DOM traversal and text analysis
│   ├── linter.ts            # Main linter implementation
│   └── index.ts             # Public API exports
├── examples/
│   ├── playwright-example.ts # Playwright integration
│   ├── browser-script.html   # Browser usage demo
│   ├── nextjs-integration.tsx # Next.js component
│   └── bookmarklet.js        # Bookmarklet version
└── dist/                     # Built output (generated)
```

## Testing Your Changes

### Manual Testing

1. Open `examples/browser-script.html` in a browser
2. Click "Run Contrast Audit"
3. Verify the results

### With Playwright

```bash
npm install -D playwright
npx playwright test examples/playwright-example.ts
```

## Code Style

- Use TypeScript strict mode
- Follow existing code formatting
- Add JSDoc comments for public APIs
- Keep functions focused and single-purpose

## Submitting Changes

1. Create a feature branch:
```bash
git checkout -b feature/your-feature-name
```

2. Make your changes and commit:
```bash
git add .
git commit -m "Description of changes"
```

3. Push and create a pull request:
```bash
git push origin feature/your-feature-name
```

## Areas for Contribution

- **Performance optimization**: Improve speed for large DOMs
- **Browser compatibility**: Test and fix issues in different browsers
- **Documentation**: Improve examples and guides
- **Test coverage**: Add unit and integration tests
- **Features**: Support for more complex backgrounds (SVG, filters, etc.)

## Questions?

Open an issue for any questions or clarifications!
