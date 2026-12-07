# Security Policy

## Reporting a vulnerability

Please report security issues privately to the maintainers via GitHub Security Advisories
or by email. Do not open public issues for vulnerabilities.

## Supported versions

Only the latest release on `main` is supported.

## Secrets

- API keys (CMC) are server-side only and never shipped to the browser.
- Never commit `.env.local` or any secret material.
