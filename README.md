# Luminari Collective
React 19 and TypeScript agency website for luminaricollective.com. Node 24 builds the frontend. The intended Afrihost deployment serves prerendered pages and uses a same-origin PHP endpoint for project enquiries.
## Run locally
Use Node 24, then run npm ci followed by npm run dev. To review the release, run npm run lint, npm test, npm run build and npm run preview. Vite preview serves the frontend only. See docs/enquiries.md to test the PHP endpoint with a local mail sink.
## Release contents
- src contains the application, service catalogue and design system.
- public/brand contains the supplied brand and client artwork, sculpture artwork and both HTML email signatures.
- dist contains the tested build, including .htaccess. Upload only this directory's contents to the verified web root.
- docs/implementation-plan.md records the scope, decisions, journeys and acceptance criteria.
- docs/validation.md records browser tests and measured Lighthouse results.
- docs/hosting.md and docs/enquiries.md cover deployment, rollback, private configuration and mail verification.
- .github/workflows/release.yml validates pull requests and deploys the tested release to Afrihost over SSH.
## Launch status
The active Afrihost account's primary domain was renamed to luminaricollective.com, with document root /public_html and PHP 8.3. An earlier CI-validated release has been staged outside the public web root, but it is not live or web-server tested: luminaricollective.com still serves Squarespace, and Afrihost's certificate for it is self-signed after AutoSSL validation failed. Afrihost enabled jailed SSH on port 24; its host-key fingerprint matched from the local environment, but GitHub runner access and deployment credentials remain unverified. The old domain is no longer hosted on the account and its HTTPS certificate does not match. Google MX records remain in place. Do not change nameservers or mail records; test the current release and arrange valid Afrihost HTTPS before website DNS cutover.
