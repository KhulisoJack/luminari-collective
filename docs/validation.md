# Release validation — 18 November 2026

The tests below exercised the optimised, prerendered production build on a local HTTP fixture with gzip for text assets. These are staging-equivalent frontend checks. Production network latency, mail acceptance, DNS, TLS and Apache behaviour require separate host checks.

## Mobile Lighthouse

Lighthouse 13.6.0 ran with its default mobile simulated throttling and a cold navigation to each page in Chromium headless shell 153. One lab run per URL is shown. The release workflow independently requires three runs on each of these URLs and retains the reports.

| Page | Performance | Accessibility | Best practices | SEO | FCP | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| home | 99 | 100 | 100 | 100 | 0.78 s | 1.85 s | 0.000 |
| services | 100 | 100 | 100 | 100 | 0.77 s | 0.77 s | 0.000 |
| contact | 100 | 100 | 100 | 100 | 0.77 s | 0.77 s | 0.000 |

## Routes and lead journey

- All 11 sitemap routes loaded directly at 320, 390 and 1440 CSS pixels. Each showed one primary heading, a distinct title, complete loaded images and no horizontal page overflow across all 33 combinations.
- At both narrow widths, the menu opened and its Services link navigated correctly. The service CTA selected Business Advisory on the enquiry form on all three viewports.
- Empty form submission displayed required-field messages and moved focus to the first invalid field.
- A simulated transport failure displayed recovery instructions and retained the brief. A subsequent simulated HTTP 202 with the expected receipt displayed the success acknowledgement. Browser tests intercepted submissions and used synthetic data.
- No uncaught JavaScript exceptions surfaced during these traversals. Same-site asset and route references in the generated pages, error document and signature HTML resolved against the build directory.
- The browser regression can be repeated against a running local or staging build with `QA_ORIGIN=http://localhost:4173 CHROME_PATH=/usr/bin/google-chrome node ops/browser-check.mjs` from the repository root after building.

Automated accessibility scores cover the rules exercised by Lighthouse. Screen-reader user testing and live production smoke testing remain separate acceptance steps.

## Server integration
An isolated Apache 2.4.71 TLS virtual host and PHP 8.4.27 passed the release smoke checks for all 11 routes, both canonical redirects, headers, compression, caching, the branded 404 and enquiry validation. Native PHP tests exercised a local mail sink, reply routing, request validation and throttling. The deployment fixture exercised two activations, cached asset retention and rollback.
