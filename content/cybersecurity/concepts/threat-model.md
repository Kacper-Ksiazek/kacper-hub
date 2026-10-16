---
title: Threat modeling
type: note
description: A short, explicit argument about who can attack a system and what they want.
tags: [threat-modeling]
status: learning
created: 2026-10-16
updated: 2026-10-16
related: [stride, attack-surface]
references:
  - title: OWASP Threat Modeling
    url: https://owasp.org/www-community/Threat_Modeling
    kind: docs
---

A threat model is a decision, not a diagram. Write down the system, the assets, the actors, and the abuse you are willing to spend time on.

## What to name

- **Assets** are the things that hurt when lost or changed: a session, a key, a backup.
- A [[threat]] is an actor plus a goal. "Anyone on the internet" is an actor. "Read another user's mail" is a goal.
- A [[vulnerability]] is a concrete weakness. A [[risk]] is that weakness combined with how likely and how costly it is.

Skip actors who cannot reach the [[attack-surface]]. A data-center employee is a different model from a browser tab.

## A loop that stays small

1. Draw the trust boundaries. The [[stride]] diagram is one way to walk them.
2. For each boundary, list one abuse per category you actually believe.
3. Pick mitigations that remove the abuse, not slogans that "add security".
4. Delete threats you will not mitigate and say so.

If the model is longer than the feature it describes, it will not be updated. Update it when the boundary changes.
