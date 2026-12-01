# WebWorth

Know what your website is worth. Prove what actually works.

Run `npm start` with Node.js 20 or later and open http://localhost:3000. The project has no third-party runtime dependencies. The opening report for zxops.in uses illustrative figures.

## Try it

1. Choose **Analyze website** and enter a public HTTPS page. The scanner follows up to four redirects and reads at most 1 MiB of HTML.
2. Review the cost breakdown and feature receipts. Receipts check metadata, mobile viewport declarations, image alt attributes and same-page fragment targets. Forms and framework assets are observations. Completing sign-in, payment or form submission requires separate testing.
3. Use the calculator to change hours, rate and overhead. At 200 hours, ₹1,000/hour and 15% overhead, the total is ₹2,30,000.

## Estimation model

The live model starts at 12 frontend hours plus two per external script (up to 12 scripts), eight design hours plus two per section or article (up to 12), four testing hours plus one per field (up to 20) and two per form (up to six), and four deployment hours. The high estimate adds 60% for uncertainty, rounded up. These weights are assumptions for scoping conversations. Backend and API work are excluded from a public-page estimate. Each rebuild week assumes 40 engineering hours.

The calculator computes hours × rate × (1 + overhead / 100). Business sale valuation requires verified financial records. Hosting bills, private source, technical debt, Lighthouse performance, authenticated journeys and axe accessibility audits are outside this version.

## Project structure

The dashboard lives in dist/index.html, dist/style.css and dist/app.js. scan.mjs handles bounded public HTML requests. server.mjs serves the local app with the Node adapter in api/scan.mjs. The source download and production build use the system zip utility. Run npm run build to generate the hosted Worker in dist/server/index.js.

Apache License 2.0.

## Demonstration snapshots

![Illustrative development estimate](docs/report.png)

![Calculator example with 15 percent overhead](docs/calculator.png)
