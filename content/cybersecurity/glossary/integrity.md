---
title: Integrity
type: term
description: Data and behavior stay as the authorized user left them.
tags: [threat-modeling]
status: learning
created: 2026-10-16
references:
  - title: NIST glossary — integrity
    url: https://csrc.nist.gov/glossary/term/integrity
    kind: docs
---

Integrity means an attacker has not changed the data or the code. A hash detects a change. A signature attributes it. An authorization check prevents it.

[[confidentiality|Confidentiality]] can hold while integrity fails: you can read a record that someone else rewrote.
