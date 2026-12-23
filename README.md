# Luminari Collective
React 19 and TypeScript agency website for luminaricollective.com. The previous luminarimarketing.com hostname permanently redirects to the canonical domain. Node 24 builds the frontend. Afrihost Apache serves prerendered pages and a same-origin PHP endpoint handles project enquiries.
## Run locally
Use Node 24, then run npm ci followed by npm run dev. To review the release, run npm run lint, npm test, npm run build and npm run preview. Vite preview serves the frontend only. See docs/enquiries.md to test the PHP endpoint with a local mail sink.
## Release contents
- src contains the application, service catalogue and design system.
- public/brand contains the original logo lockups, sculpture artwork and both HTML email signatures.
- dist contains the tested build, including .htaccess. Upload only this directory's contents to the verified web root.
- docs/implementation-plan.md records the scope, decisions, journeys and acceptance criteria.
- docs/validation.md records browser tests and measured Lighthouse results.
- docs/hosting.md and docs/enquiries.md cover deployment, rollback, private configuration and mail verification.
- .github/workflows/release.yml validates pull requests and deploys the tested release to Afrihost over SSH.
## Launch status
Afrihost hosting was documented for luminarimarketing.com. The new domain must be added to the same hosting account and document root, with DNS and HTTPS verified before cutover. Production document root, PHP handler, SSH access, outbound mail configuration and public release remain unverified. Do not change Google Workspace mail records during the website cutover.
