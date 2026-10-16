---
title: Cross-site scripting
type: note
description: An attacker-supplied string that the browser runs as script in your origin.
tags: [web]
status: learning
created: 2026-10-16
updated: 2026-10-16
related: [content-security-policy, exploit]
references:
  - title: OWASP Cross Site Scripting
    url: https://owasp.org/www-community/attacks/xss/
    kind: docs
---

Cross-site scripting (XSS) happens when data you stored or reflected is parsed as HTML or JavaScript. The script then runs with the user's origin, so it can read the DOM and call your API as them.

## Three shapes

- **Reflected.** The payload is in the request and echoed in the response.
- **Stored.** The payload sits in your database and is rendered later for other people.
- **DOM-based.** The browser copies untrusted input into a sink such as `innerHTML` without a round trip.

Treat them as one bug class: untrusted data reached an HTML parser.

## What actually fixes it

Encode for the context you are writing into. HTML text, attributes, and JavaScript strings are different encoders. A framework that escapes by default is the default fix. `innerHTML`, `document.write`, and `eval` are opt-outs from that fix.

[[content-security-policy|Content Security Policy]] limits the damage when an [[exploit]] slips through. It does not make concatenation safe.

A cookie marked `HttpOnly` is not readable from script. That stops one outcome of XSS, session theft, and leaves the others in place.
