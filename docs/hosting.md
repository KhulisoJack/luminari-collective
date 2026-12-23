# Afrihost release guide

## Account findings and scope

The authenticated ClientZone account lists an active Silver Home Linux Hosting package for luminarimarketing.com. The document root, active PHP version, Node availability, certificate and SSH permissions still require confirmation in Website Manager. Add luminaricollective.com to this hosting account and configure it to use the same document root before deploying the new canonical site. Keep luminarimarketing.com attached so its requests can permanently redirect to luminaricollective.com. Afrihost documents cPanel and CentOS Web Panel hosting, PHP selection and certificate installation. An FTP account advertised by the control panel does not establish SSH shell access. This release uses Node 24 in CI only. The deployed application requires static file serving plus PHP 8.1 or newer for enquiries. Use a currently supported PHP branch offered by the host.

- [Identify the control panel](https://help.afrihost.com/entry/how-do-i-know-if-i-have-cpanel-or-cwp/)
- [Check the domain PHP version](https://help.afrihost.com/entry/how-to-update-your-domain-php-version/)
- [Enable or review AutoSSL](https://help.afrihost.com/entry/how-to-install-an-autossl-certificate-for-your-domain-in-cwp/)
- [Open cPanel from ClientZone](https://help.afrihost.com/entry/how-to-log-into-cpanel/)

## Prepare the account

1. In ClientZone, open Hosting → the exact Luminari product → Website Manager. Add luminaricollective.com as a domain/alias on the hosting package and point it to the intended document root. Record the package, domain aliases, document root, web server and effective PHP handler. Check the existing site's files, redirects, backups and certificate renewal. Retain a restorable backup before switching the document root. Leave Google Workspace MX, SPF, DKIM and other mail records in place.
2. Set the DNS records for luminaricollective.com to Afrihost's website destination as provided by Afrihost. Do not change nameservers or mail records unless Afrihost explicitly confirms that is necessary. Obtain valid HTTPS certificates for both domains before testing the permanent redirect: HTTPS must connect before the server can send a redirect. Check that HTTPS works for the apex and www hostnames. Confirm Apache 2.4 (or a tested compatible server) accepts Options, DirectoryIndex, RewriteRule, ErrorDocument, AddOutputFilterByType and Header overrides. Enable mod_rewrite, mod_headers, mod_filter and mod_deflate plus gzip support on the web-facing proxy. If TLS terminates upstream, configure the trusted proxy/vhost to expose the real HTTPS scheme to Apache and verify HTTP redirection. Never trust an arbitrary client-supplied forwarding header.
3. Confirm the PHP settings, private directory and verified outbound sender documented in [Enquiry operations](enquiries.md). Configure runtime settings in the account, outside Git and the public document root. Send a labelled, approved test brief to verify inbox receipt, sender identity, reply routing and delivery time. Automated smoke tests use an invalid body and send no mail.
4. For the supplied atomic workflow, confirm authenticated SSH with Bash, tar, standard GNU utilities, same-owner symlink support and a configurable document root. Choose a **dedicated** directory outside all document roots, e.g. /home/ACCOUNT/luminari-production, mode 0755 or equivalent for the web-server user. Create its releases subdirectory and empty .luminari-production marker. Restrict write access to the release account. The domain must serve this directory's current symlink, never the release parent.
5. Bootstrap the first release **before** switching traffic from a live site. Unpack the verified CI archive into releases/COMMIT-RUN-ATTEMPT and use ops/activate-release.sh with the root and release ID. Test it behind the intended vhost with a hosts override or a staging vhost with environment-specific canonical rules. Keep the old hosting configuration for first-cutover rollback. Switch the document root once both certificates and mail transport are ready. Later workflow runs update the symlink atomically.

If this package offers only a control panel or file transfer, use File Manager or certificate-verified FTPS to stage a complete CI release beside the active site. Switch the panel document root once, test and retain the previous directory. If the panel cannot switch roots or honour application headers, have Afrihost configure an equivalent vhost/cutover. The SSH workflow specifically requires shell access and compatible document-root handling.

## GitHub configuration and release

Treat the application directory as the repository root. Protect main and require the validate job. Limit the production environment to main. Configure these environment variables and secrets:

| Name | Kind | Value |
| --- | --- | --- |
| DEPLOY_HOST | Variable | Account's SSH hostname |
| DEPLOY_PORT | Variable | SSH port, default 22 |
| DEPLOY_USER | Variable | Dedicated release user |
| DEPLOY_ROOT | Variable | Absolute, dedicated release parent containing the marker |
| DEPLOY_KEY | Secret | Restricted deployment private key with corresponding public key installed on the account |
| DEPLOY_KNOWN_HOSTS | Secret | Verified OpenSSH known_hosts entry, including bracketed host and port for a non-default port |

Obtain the server fingerprint from Afrihost via a trusted channel before storing known_hosts. Keep the key out of build-time Vite variables. Every pull request and main push runs installation, lint, unit tests, PHP syntax, type checking and static build, followed by mobile Lighthouse budgets. The Actions run retains audit evidence and a tarball containing dotfiles. Dispatch **Validate and release Luminari** on main to deploy that run's tested tarball to Afrihost. A failed gate leaves the current release active.

The workflow uploads to a new directory, verifies release structure and switches current via atomic rename. It carries the previous build's hashed assets for active browser tabs. It then runs ops/smoke.py against https://luminaricollective.com. Checks cover permanent redirects from luminarimarketing.com and noncanonical host/scheme variants, sitemap routes, rendered headings, canonical URLs, HSTS, CSP, MIME sniffing protection, compression, hashed-asset caching, branded 404 and PHP request validation. The smoke check reports failures through the Actions job. To repeat it from an external monitor, run python3 ops/smoke.py. Alert the on-call contact for consecutive failures and monitor delivery rejection/bounce logs separately. Automated accessibility scoring supplements keyboard, screen-reader and contrast checks.

## Rollback

A failed smoke check restores previous when present and still fails the deployment job. For a manual rollback run bash ops/rollback.sh /absolute/release/root ACTIVE-COMMIT-RUN-ATTEMPT on the host. It checks the active release before changing it. Run the smoke test again and investigate the failed revision. For first-cutover failure, restore the saved domain document-root setting and verify the prior site. Retain current, previous and a known-good backup when pruning earlier release directories and their private asset inventories. The deployment never prunes releases by itself.

## Local release verification on 18 November 2026

The built site and shipped .htaccess were exercised on a local TLS virtual host running Apache 2.4.71 and PHP 8.4.27. ops/smoke.py passed all 11 sitemap routes, rendered page headings and canonical URLs, gzip, the immutable JavaScript cache policy, HSTS, CSP, MIME sniffing protection, HTTP and apex redirects, the branded 404, and enquiry GET/invalid POST responses. A separate filesystem fixture confirmed two successive release activations, continued access to the previous bundle and rollback. These results cover the application release; public DNS, the Afrihost virtual host, certificates and inbox delivery require their own acceptance results.
