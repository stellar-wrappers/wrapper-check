# Security Policy

## Reporting a vulnerability

Please report security issues privately through GitHub Security Advisories:

<https://github.com/stellar-wrappers/wrapper-check/security/advisories/new>

Do not open public issues for vulnerabilities. Advisories are enabled for this repository, so a
report reaches the maintainers without disclosing the issue publicly.

## Supported versions

Only the latest release on `main` is supported.

## Secrets

- API keys (CMC) are server-side only and never shipped to the browser.
- Never commit `.env.local` or any secret material. CI runs a secret scan on every push.
