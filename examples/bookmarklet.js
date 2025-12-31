/**
 * Bookmarklet version of wcager
 *
 * To use:
 * 1. Build wcager: npm run build
 * 2. Host the dist/index.js file on a CDN or local server
 * 3. Create a bookmark with this code as the URL (minified)
 * 4. Click the bookmark on any page to run the contrast check
 *
 * Minified bookmarklet URL format:
 * javascript:(function(){/* minified code */})();
 */

(function() {
  // Check if wcager is already loaded
  if (window.wcagerLoaded) {
    runAudit();
    return;
  }

  // Load wcager library
  const script = document.createElement('script');
  script.src = 'https://unpkg.com/wcager@latest/dist/index.js'; // Update with your CDN URL
  script.onload = function() {
    window.wcagerLoaded = true;
    runAudit();
  };
  script.onerror = function() {
    alert('Failed to load wcager library. Please check your connection.');
  };
  document.head.appendChild(script);

  async function runAudit() {
    // Create overlay
    const overlay = document.createElement('div');
    overlay.id = 'wcager-overlay';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      right: 0;
      width: 400px;
      height: 100vh;
      background: white;
      box-shadow: -2px 0 10px rgba(0, 0, 0, 0.2);
      z-index: 999999;
      overflow: auto;
      padding: 20px;
      font-family: Arial, sans-serif;
    `;

    overlay.innerHTML = '<h2>Checking contrast...</h2>';
    document.body.appendChild(overlay);

    try {
      const { checkContrast } = window.wcager || {};

      if (!checkContrast) {
        overlay.innerHTML = '<h2>Error</h2><p>wcager library not loaded correctly.</p>';
        return;
      }

      const result = await checkContrast({
        wcagConfig: { level: 'AA' },
        highlightViolations: true
      });

      let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <h2 style="margin: 0;">Contrast Report</h2>
          <button onclick="document.getElementById('wcager-overlay').remove()" style="font-size: 24px; background: none; border: none; cursor: pointer;">×</button>
        </div>
        <p><strong>Elements analyzed:</strong> ${result.totalElements}</p>
        <p><strong>Violations found:</strong> ${result.violations.length}</p>
      `;

      if (result.violations.length === 0) {
        html += '<p style="color: green; font-weight: bold;">✅ No violations found!</p>';
      } else {
        html += '<div style="margin-top: 20px;">';
        result.violations.forEach((v, i) => {
          html += `
            <div style="padding: 15px; margin-bottom: 15px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; cursor: pointer;" onclick="document.querySelectorAll('${v.selector.replace(/'/g, "\\'")}')[0]?.scrollIntoView({behavior: 'smooth', block: 'center'})">
              <h4 style="margin: 0 0 10px 0; font-size: 14px; font-family: monospace;">${v.selector}</h4>
              <p style="font-size: 12px; margin: 5px 0;"><strong>Text:</strong> "${v.textContent}"</p>
              <p style="font-size: 12px; margin: 5px 0;">
                <strong>Contrast:</strong> ${v.contrastRatio.toFixed(2)}:1<br>
                <strong>Required:</strong> ${v.requiredRatio}:1
              </p>
              <p style="font-size: 12px; margin: 5px 0; color: #666;">${v.isLargeText ? 'Large text' : 'Normal text'}</p>
            </div>
          `;
        });
        html += '</div>';
      }

      overlay.innerHTML = html;
    } catch (error) {
      overlay.innerHTML = `<h2>Error</h2><p>${error.message}</p>`;
      console.error('Contrast check error:', error);
    }
  }
})();
