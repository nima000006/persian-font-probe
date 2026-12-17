# Persian Font Probe

A small, offline Chromium fixture for diagnosing why a Persian interface does not use the font it declares. The intact and missing-font views keep the same CSS family stack and text. Only the font file changes.

## Run on Windows or Linux

1. Install Node.js 22.18 or later. Extract this archive and open its folder in a terminal.
2. Run `npm install` and `npx playwright install chromium` once. These downloads need Internet access; the subsequent checks do not.
3. Run `npm test`. The TypeScript runner queries Chromium's Chrome DevTools Protocol for actual font usage and prints family, glyph count, and bundled/system origin for each sample.
4. Optionally open `index.html` to see the specimens. The page itself does not inspect rendered fonts. For a manual check, inspect a specimen in Chrome DevTools and find Rendered Fonts at the bottom of the Computed tab.

To use a compatible installed Chromium, set `CHROMIUM_PATH` to its executable before running the test. In PowerShell, use `$env:CHROMIUM_PATH = 'C:\path\to\chrome.exe'`.

The sample deliberately excludes Latin from the bundled face with CSS unicode-range so the English SKU stays in a system font. Fallback family names can vary by operating system. The check targets three designated DOM samples, not arbitrary websites; it is Chromium-only and doesn't establish font quality, accessibility, or shaping correctness. Glyph counts are totals reported by Chromium, not per-character mappings.

Vazirmatn Arabic webfont comes from @fontsource-variable/vazirmatn 5.2.8 and is distributed under the enclosed SIL Open Font License.
