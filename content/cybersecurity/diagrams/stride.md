---
title: STRIDE
type: diagram
description: Six questions to ask at each trust boundary while threat modeling.
tags: [threat-modeling]
status: learning
created: 2026-10-16
updated: 2026-10-16
related: [threat-model]
references:
  - title: Microsoft STRIDE chart
    url: https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats
    kind: docs
---

Read the chart left to right. Each box is a question, not a finding. Write the answer in the [[threat-model|threat model]] only when the answer is specific to your system.

```mermaid
flowchart LR
  boundary[Trust boundary] --> S[Spoofing]
  boundary --> T[Tampering]
  boundary --> R[Repudiation]
  boundary --> I[Information disclosure]
  boundary --> D[Denial of service]
  boundary --> E[Elevation of privilege]
```

| Letter | Question |
| --- | --- |
| Spoofing | Can someone pretend to be a user or a service? |
| Tampering | Can they change data in transit or at rest? |
| Repudiation | Can they deny an action you cannot prove? |
| Information disclosure | Can they read something they should not? |
| Denial of service | Can they exhaust a resource you depend on? |
| Elevation of privilege | Can they gain a capability they were not given? |
