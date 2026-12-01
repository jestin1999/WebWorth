# WebWorth Pro

WebWorth Pro estimates the cost to reproduce a website’s public interface and produces a printable technical due-diligence report. The initial zxops.in report is an illustrative project budget with synthetic HTML evidence.

## Run

Use Node.js 20+ and run `npm start`. Open http://localhost:3000. The source ZIP download and `npm run build` use the system zip utility. The build generates a standalone Worker in dist/server/index.js. The application has no third-party runtime dependencies.

## Assessment

Select **New assessment** and enter a public HTTPS URL. WebWorth reads the page and up to two same-origin public content links selected from recognizable editorial paths. Each request is bounded to 1 MiB and four redirects. Follow-up failures are recorded individually. Reports describe the sampled HTML at the time of retrieval.

The evidence register groups search metadata, accessibility markup, document delivery, content/navigation and feature fingerprints. Pass counts include only applicable tests. Observations record evidence without assigning a score. Document duration measures the scanner request. Browser rendering, field performance and private workflows require additional testing.

## Estimate

Frontend starts at 12 hours plus two per external script (maximum 12 scripts) and four per additional page. Design starts at eight hours plus two per section/article (maximum 12) and two per additional page. Testing starts at four hours plus one per visible field (maximum 20), two per form (maximum six) and two per additional page. Deployment starts at four hours plus one per additional page. Each component uses the highest relevant element count in the sample to allow for shared templates. The upper range adds 60%. Both ends use ₹1,000/hour. Timelines use a 40-hour week. Backend and private integrations need owner evidence.

Remediation hours are planning allowances for each flagged check on each affected page. The worksheet computes hours × rate × (1 + overhead / 100). The business scenario multiplies positive annual operating profit by an owner-supplied multiple. Actual transaction value requires verified financials and comparables.

## Share

**Print / Save PDF** expands the evidence register. Use the browser print dialog to save the report. Source code and legacy illustrative PNG downloads remain available. Apache License 2.0.

## Supporting evidence

Attach a Lighthouse JSON result matching the assessed hostname to show its run date, category scores and available LCP, CLS and TBT lab metrics. Attach a package.json to summarize declared frameworks, dependency counts and test-script presence. Both files are processed locally in the browser. Use monthly invoiced service charges and recorded maintenance hours for the annual operating-cost scenario.

## Client project quotations

Open **Plan a project quote** to estimate a new build independently of website scanning. Analyze a client brief for recognized features, page count and technology keywords, then confirm or override the selections. Enter additional hours for bespoke work. Manual and AI-assisted scenarios use explicit implementation and review assumptions. The worksheet lists work by task, bills recurring support separately and compares first-year costs to the client's budget. Domain, hosting, billing rates and contingency are editable planning assumptions. The quote prints independently of the website assessment.
