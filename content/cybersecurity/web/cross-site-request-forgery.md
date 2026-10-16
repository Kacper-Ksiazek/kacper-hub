---
title: Cross-site request forgery
type: note
description: A site the user visits sends a request to yours, and the browser attaches their cookie.
tags: [web]
status: learning
created: 2026-10-16
updated: 2026-10-16
related: [cross-site-scripting]
references:
  - title: OWASP Cross-Site Request Forgery
    url: https://owasp.org/www-community/attacks/csrf
    kind: docs
---

Cross-site request forgery (CSRF) is a confused browser, not a stolen password. The user is logged in to your site. Another site submits a form or fires a request to your origin. The browser includes the cookie. Your server sees a normal authenticated request.

## When it matters

State-changing requests that rely only on the cookie. A GET that deletes is in scope. A JSON API that browsers will not send cross-site without a CORS preflight is mostly out of scope, until you add a "simple" content type or a cookie that is sent anyway.

## Fixes that compose

- `SameSite=Lax` (or `Strict`) on the session cookie blocks the common cross-site navigation case.
- A CSRF token, or a custom header that JavaScript on your origin sets, covers the rest. The other origin cannot read the token.
- Check `Origin` on state-changing requests.

[[cross-site-scripting|XSS]] defeats these, because script on your origin can read the token. Fix injection first.
