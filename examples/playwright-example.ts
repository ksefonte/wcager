import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Example: Using wcager with Playwright for automated testing
 */
async function runContrastAudit() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Navigate to your application
  await page.goto('http://localhost:3000');

  // Wait for page to be fully loaded
  await page.waitForLoadState('networkidle');

  // Read the wcager bundle
  const wcagerScript = fs.readFileSync(
    path.join(__dirname, '../dist/index.js'),
    'utf-8'
  );

  // Inject wcager into the page and run the check
  const result = await page.evaluate(async (script) => {
    // Inject the script
    eval(script);

    // @ts-ignore - wcager is injected
    const { checkContrast, reportViolations } = window.wcager || require('../dist/index');

    // Run the contrast check
    const result = await checkContrast({
      wcagConfig: { level: 'AA' },
      highlightViolations: true
    });

    // Log to browser console
    reportViolations(result);

    // Return serializable data
    return {
      violations: result.violations.map(v => ({
        selector: v.selector,
        textContent: v.textContent,
        contrastRatio: v.contrastRatio,
        requiredRatio: v.requiredRatio,
        isLargeText: v.isLargeText
      })),
      totalElements: result.totalElements,
      timestamp: result.timestamp
    };
  }, wcagerScript);

  console.log('\n📊 Contrast Audit Results:');
  console.log(`Total elements analyzed: ${result.totalElements}`);
  console.log(`Violations found: ${result.violations.length}\n`);

  if (result.violations.length > 0) {
    console.log('❌ Violations:');
    result.violations.forEach((v, i) => {
      console.log(`\n${i + 1}. ${v.selector}`);
      console.log(`   Text: "${v.textContent}"`);
      console.log(`   Contrast: ${v.contrastRatio.toFixed(2)}:1 (Required: ${v.requiredRatio}:1)`);
      console.log(`   Type: ${v.isLargeText ? 'Large text' : 'Normal text'}`);
    });

    // Fail the test if violations found
    await browser.close();
    process.exit(1);
  } else {
    console.log('✅ No violations found!');
  }

  await browser.close();
}

runContrastAudit().catch(console.error);
