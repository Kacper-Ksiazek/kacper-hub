---
title: Transport security
type: note
description: TLS authenticates the server and encrypts the bytes on the wire.
tags: [cryptography]
status: learning
created: 2026-10-16
updated: 2026-10-16
related: [hashing-and-encryption]
references:
  - title: RFC 8446 The Transport Layer Security Protocol
    url: https://www.rfc-editor.org/rfc/rfc8446
    kind: docs
---

Transport Layer Security (TLS) protects a connection, usually HTTPS. The client checks the server's certificate, then both sides encrypt the session.

## What it gives you

- The client is talking to the name in the certificate, if validation is on.
- Someone on the network cannot read or quietly change the bytes.
- It does not tell you who the user is. That is your session.

## What people break

- Disabling certificate checks in a client "for dev" and shipping it.
- Mixed content: an HTTPS page that loads a script over HTTP.
- Treating TLS as a substitute for [[hashing-and-encryption|hashing passwords]] or for authorization.

Use the platform defaults. Pinning certificates and inventing a custom handshake are separate projects with their own failure modes.
