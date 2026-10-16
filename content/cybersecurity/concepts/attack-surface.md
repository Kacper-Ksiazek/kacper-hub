---
title: Attack surface
type: note
description: Every place an attacker can still send input or observe output.
tags: [threat-modeling]
status: learning
created: 2026-10-16
updated: 2026-10-16
related: [threat-model]
references:
  - title: OWASP Attack Surface Analysis Cheat Sheet
    url: https://cheatsheetseries.owasp.org/cheatsheets/Attack_Surface_Analysis_Cheat_Sheet.html
    kind: docs
---

The attack surface is the set of inputs and outputs that exist in production, including the ones nobody documented.

## Count what is reachable

- HTTP routes, including old ones still deployed.
- File uploads, webhooks, and admin tools.
- Dependencies that parse untrusted data.
- Error messages, timing, and public storage buckets.

A feature flag that is off in the UI but on at the API is still surface. So is a debug endpoint bound to localhost that a proxy can reach.

## Shrink it on purpose

Remove the handler, don't hide the link. Prefer one parser for a format over three. Give internal tools a separate host and a separate [[threat]].

Review the surface when you add a new entry point. That review is the cheap version of [[threat-model|threat modeling]].
