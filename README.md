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

## Scope review, agreed versions and delivery tracking

Analyze the brief, review each requirement and record how it is included, priced, deferred or excluded. Edit three-point estimates for selected features or additional requirements. Phase-one budgeting drops deferred features from the build and recomputes implementation review and testing. Rates, renewal fees, running costs, effective tax and contingency are assumptions. Tax uses one blended rate on all quoted charges.

Record the agreed terms, both approval names and validity to save a local version. Expand it to log actual hours, export JSON or create a revision. Versions live in this browser on this origin. Approval names document an agreement recorded by the operator. Export a copy before clearing browser data.

## Owner-run browser journeys

Use your existing Playwright test setup on a site you are authorized to test. The helper writes a receipt even when a test assertion fails. In a Playwright test, import recordJourney from ./scripts/journey.mjs and use the page fixture, for example:

```js
await recordJourney({
  page, url: 'https://your-site.example/', file: 'contact-journey.json',
  action: 'Open the contact page from the main navigation',
  expected: 'Contact form is visible',
  run: async page => {
    await page.getByRole('link', {name: 'Contact', exact:true}).click();
    await expect(page.getByRole('form', {name: 'Contact'})).toBeVisible();
  }
});
```

Import the JSON on the matching assessment. This owner-run approach supports staging-only booking or checkout tests using the owner's fixtures.

## WebWorth Pro V2

The home page opens the URL analyzer, illustrative assessment and quote workflow. The assessment dashboard provides filters, financial scenarios and owner evidence imports. Quotes use six steps with a live first-year budget and the existing browser-local agreement history.

Run `npm run check` to rebuild and verify JavaScript syntax, Worker asset parity, the source ZIP and scanner cancellation. See the [V2 design and validation notes](docs/v2/README.md) for captures and A4 PDF examples.
