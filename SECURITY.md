# Security Policy

## Reporting a vulnerability

Please don't open a public issue. Use GitHub's **Report a vulnerability** button (Security > Advisories) on this repository, or email **hello@scubatalk.app**. You'll get a reply within a week.

Relevant reports include:

- Weaknesses in the security headers (`public/_headers`), such as a CSP gap that allows script injection.
- Anything that could let someone change what `status.json` tells the app, or serve content from scubatalk.app that they don't control.
- Dependency vulnerabilities that affect the built site.

Problems in the app belong to [scubatalk-app](https://github.com/majani-plus/scubatalk-app/security), the SDK to [scubatalk-client](https://github.com/majani-plus/scubatalk-client/security), and push delivery to [scubatalk-push-relay](https://github.com/majani-plus/scubatalk-push-relay/security). If unsure, report here.
