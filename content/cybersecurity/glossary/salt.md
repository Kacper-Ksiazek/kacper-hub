---
title: Salt
type: term
description: A unique random value stored beside a password hash so identical passwords hash differently.
tags: [cryptography]
status: learning
created: 2026-10-16
aliases: [password salt]
references:
  - title: OWASP Password Storage Cheat Sheet
    url: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
    kind: docs
---

A salt is not a secret. It is a per-password random string stored next to the hash. It stops an attacker from hashing a dictionary once and comparing it to every user.

Modern password hashes (Argon2id, bcrypt, scrypt) generate and store the salt for you. Adding a pepper, a secret kept outside the database, is a separate choice. See [[hashing-and-encryption]].
