---
title: Content Security Policy
type: note
description: A response header that tells the browser which scripts, styles, and frames are allowed.
tags: [web]
status: learning
created: 2026-10-16
updated: 2026-10-16
related: [cross-site-scripting]
references:
  - title: MDN Content-Security-Policy
    url: https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
    kind: docs
---

Content Security Policy (CSP) is a browser allowlist. You send `Content-Security-Policy` and the browser refuses resources that are not on it.

## A strict baseline

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
```

`'self'` means this origin. It does not mean "inline script". Inline handlers and `javascript:` URLs stay blocked unless you add a hash or a nonce per response.

## How to roll it out

Start with `Content-Security-Policy-Report-Only` and read the reports. Then enforce. A policy with `'unsafe-inline'` and a wildcard host does not stop [[cross-site-scripting|XSS]].

CSP is a seatbelt. Encoding untrusted data is the brake. Use both.
