---
title: Threat
type: term
description: An actor with a goal that would harm an asset if they succeeded.
tags: [threat-modeling]
status: learning
created: 2026-10-16
aliases: []
references:
  - title: NIST glossary — threat
    url: https://csrc.nist.gov/glossary/term/threat
    kind: docs
---

A threat is not a bug. It is someone, or something, that can act, plus what they are trying to do.

"SQL injection" is a technique. "An anonymous caller reads the customer table through an unsanitized search box" is a threat. The second sentence is what a [[threat-model|threat model]] should store.

A threat without access to the [[attack-surface]] stays on the list only as an explicit non-goal.
