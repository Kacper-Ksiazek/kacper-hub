---
title: Hashing and encryption
type: note
description: A hash is a fingerprint. Encryption is a locked box you can open again.
tags: [cryptography]
status: learning
created: 2026-10-16
updated: 2026-10-16
related: [salt, transport-security]
references:
  - title: OWASP Password Storage Cheat Sheet
    url: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
    kind: docs
---

People say "encrypt the password" when they mean "store a slow hash". The two operations answer different questions.

## Hashing

A cryptographic hash maps data to a fixed string. You cannot turn the string back into the data. Equal inputs give equal outputs, so a hash of a file detects change. It does not hide the file: anyone can hash a guess and compare.

Passwords need a **password hash** (Argon2id, scrypt, or bcrypt), which is slow on purpose, plus a unique [[salt]] per password. A fast hash such as SHA-256 is the wrong tool there and the right tool for file integrity.

## Encryption

Encryption hides data and lets someone with the key read it again. Use it for data you must recover: a backup, a message, a disk.

If you can decrypt a password to show it to the user, you stored a secret you did not need. Prefer a password hash.

[[transport-security|Transport security]] encrypts the path between two machines. It does not encrypt what you then write to the database.
