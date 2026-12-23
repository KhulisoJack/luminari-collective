# Project enquiries

The form sends JSON to the same-origin PHP endpoint. Enquiries are addressed to Sibahle and Nondumiso. Only the visitor's validated email is placed in Reply-To. The subject, recipients and sender cannot be set by the visitor. Project descriptions go in a plain-text email. The API logs transport results and infrastructure error categories. The frontend keeps failed enquiries in the open page so that visitors can retry or open their brief in an email draft addressed to both recipients; the visitor must send that draft themselves. A static Vite preview cannot execute the PHP endpoint. The success acknowledgement represents handoff to the configured mail transport, not confirmation of inbox delivery.

## Runtime and configuration

Use PHP 8.1 or later with a working mail transport on the production virtual host. Provision these variables on the host, outside the static frontend. Set a current production-supported PHP version.

| Variable | Value |
| --- | --- |
| LUMINARI_SITE_ORIGIN | Exact public origin, including https and the canonical hostname, without a trailing slash. |
| LUMINARI_MAIL_FROM | An outbound address authorised by the domain's mail service. Verify the envelope sender and DKIM signing with the hosting provider. |
| LUMINARI_RATE_DIR | Absolute path to an existing private directory outside public_html, owned and writable by the PHP account, mode 0700. |

The single-host limit is five valid submissions per peer and 120 site-wide per hour. The first accepted attempt starts the shared hour. The state file contains keyed peer hashes and counters. The key rotates with the window on subsequent use. The endpoint relies on the web server's REMOTE_ADDR. If a reverse proxy is installed, configure its trusted addresses at the web server before launching to preserve per-client limits. A multi-host deployment requires a shared atomic limiter. Never place enquiry payloads in monitoring events.

## Acceptance

Run `bash tests/enquiry-api.sh` on Linux with PHP CLI 8.1+, curl and Python 3. The script uses a local mail sink to check validation, response codes, message handoff and throttling. It does not contact an external mail service. On the real host, verify the deny paths and use an authorised clearly labelled project enquiry to confirm receipt and Reply-To with both Sibahle and Nondumiso before announcing launch. The business owner should agree mailbox access, deletion procedures and a retention period.
