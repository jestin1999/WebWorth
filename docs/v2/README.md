# WebWorth Pro V2

![WebWorth Pro by ZXOPS](../../dist/assets/banner.svg)

The redesign starts from audited commit `56b3c7784b7a971acbfbad8e95d56a464c13b054`. It uses native HTML, CSS and JavaScript, a Node server and a generated standalone Worker. The application has no third-party runtime dependencies.

## Design system

| Element | System |
| --- | --- |
| Dark surfaces | Ink backdrop `#090e14`, panel `#101822`, elevated controls `#16232e` |
| Light surfaces | Pale backdrop `#f0f4f4`, white panels, pale teal elevation |
| Accent | Emerald actions. Semantic amber, red and blue have paired text labels. |
| Typography | System sans for titles and controls, local monospace for URLs and technical labels, tabular figures for costs |
| Structure | Compact product navigation, section rail that wraps below 1000px, six quote steps, single-column content at 760px |
| Motion | 160 ms interaction feedback, 300 ms report and step reveals, and a browser-timed scan indicator. Reduced-motion preference disables motion. |
| Print | Light A4 treatment, ZXOPS wordmark, full findings and quote agreement. Screen navigation and upload controls are hidden. |

The calibration motif references the scanner's limited field of view. The shared assets include an original symbol, two wordmarks, PNG app icon and social image, SVG banner, scan graphic, inline-use icon sprite, and file illustration.

## Captures and print samples

| Area | Evidence |
| --- | --- |
| Original app | [Assessment](before/assessment.jpg) · [Scan dialog](before/scan-dialog.jpg) · [Quote](before/quote.jpg) |
| Homepage | [Dark](after/01-landing-dark.jpg) · [Light](after/02-landing-light.jpg) · [Mobile](after/16-mobile-landing.jpg) |
| Report | [Dark overview](after/03-sample-overview.jpg) · [Light overview](after/03c-report-light.jpg) · [Full report](after/03b-sample-full.jpg) · [Mobile](after/16-mobile-assessment.jpg) |
| Financial scenario | [Worksheet](after/03d-valuation-scenarios.jpg) |
| Technical evidence | [Filtered findings](after/04-filtered-findings.jpg) · [Owner imports](after/08-owner-evidence.jpg) · [Journey receipt](after/09-browser-receipt.jpg) |
| Live Worker scan | [Retrieval in progress](after/17a-live-worker-progress.jpg) · [Example.com report](after/17-live-worker-report.jpg) · [Evidence](after/18-live-worker-evidence.jpg) |
| Other scan states | [Live Node connection failure](after/05-scan-live-error.jpg) · [Fixture in progress](after/06-scan-progress-fixture.jpg) · [Partial fixture report](after/07-partial-report-fixture.jpg) |
| Quotation | [Brief](after/10-quote-brief.jpg) · [Scope](after/11-quote-scope.jpg) · [Delivery](after/12-quote-delivery.jpg) · [Pricing](after/13-quote-pricing.jpg) · [Review](after/14-quote-review.jpg) · [Agreement](after/15-quote-agreement.jpg) · [Light](after/10b-quote-light.jpg) · [Mobile](after/16-mobile-quote.jpg) |
| Print | [Assessment and full findings PDF](after/assessment.pdf) · [Quotation and agreement PDF](after/quotation-agreement.pdf) |

## Validation

- The original assessment and quotation passed their DOM baseline scenarios. Chromium axe checks using WCAG A/AA tags reported zero findings on the original two pages. The initial desktop navigation timings were 360 ms for the assessment and 39 ms for the quote.
- Chromium verified layout widths of 320, 375, 390, 430, 768, 1024, 1440, 1920 and 2560 pixels. The sweep covered the landing page, dashboard and every quote step. A populated scope step also fit at 320 px.
- Automated axe checks reported zero violations for the landing page in both themes, the assessment overview and quote agreement. A keyboard check confirmed that Tab moved from the brief to analysis. The check represents sampled coverage and does not certify WCAG conformance.
- Local landing DOMContentLoaded ranged from 141 to 261 ms across two desktop Chromium runs. This is a local navigation timing, with no throttling or Core Web Vitals inference.
- Tested URL validation, cancellation and retry, partial results, filters, three evidence input types, hostname mismatch, import removal, known financial scenarios, saved versions, legacy records, actual hours and JSON export. Chromium observed zero uncaught page errors or failed asset responses in the main run.
- Checked actual PDFs with PDF metadata, text extraction and first-page review. Both are A4. The assessment contains the full evidence register even when printed from a filtered view.
- A live scan of example.com passed through the generated Worker in a local HTTP harness using the environment's outbound HTTPS proxy. The progress capture used a short browser response delay for readability. The Node server's direct public HTTPS connection was refused in this environment. Node-hosted success and partial scan UI used explicit HTTPS response fixtures.
- Run `npm run check` for source syntax, Worker asset bytes and MIME types, ZIP and scan cancellation checks. For the browser suite, start the rebuilt app with `npm start` and run `npm --prefix qa ci` then `npm --prefix qa test`. Set `CHROMIUM_PATH` if Chromium is installed outside `/usr/bin/chromium`. The suite writes captures to a temporary directory.

## Code map

- `dist/index.html` introduces the product and starts the live scan. `dist/assessment.html`, `dist/app.js` and `dist/style.css` implement the report, evidence explorer, scan workflow and PDFs.
- `dist/quote.html` and `dist/quote.js` add guided navigation and compact work items. Pricing formulas and browser storage keys use the existing implementation.
- `dist/ui.js` and `dist/assets/` provide persistent theme selection, the sample illustration controls and local brand assets.
- `server.mjs`, `scripts/assets.mjs`, `scripts/build.mjs` and `scripts/downloads.mjs` serve matching routes in both runtimes and include them in the source archive.
- `scan.mjs` and `api/scan.mjs` propagate request cancellation and keep the established URL, redirect and response size rules.

## Scope limits

Assessment findings cover sampled public HTML. Browser journeys and Lighthouse results are supplied by the owner. The illustrative report uses synthetic HTML. Agreements and history stay in browser storage, and names are operator-recorded approvals. The standalone Worker was verified locally. This branch is a review build with no hosted production rollout. Astra and UI/UX Pro Max were absent from the available skill catalogs and local skill directories.
