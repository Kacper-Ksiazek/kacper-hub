---
title: SSH and SCP
type: cheatsheet
description: SSH opens a remote shell, and SCP copies files over that same authenticated channel.
tags: [ssh]
status: learning
created: 2026-10-24
updated: 2026-10-24
related: [transport-security]
references:
  - title: ssh — OpenSSH remote login client
    url: https://man.openbsd.org/ssh
    kind: docs
  - title: scp — OpenSSH secure file copy
    url: https://man.openbsd.org/scp
    kind: docs
  - title: ssh-keygen — OpenSSH authentication key utility
    url: https://man.openbsd.org/ssh-keygen
    kind: docs
---

SSH logs you into another machine. SCP copies a file through that same login. Both give you [[confidentiality]] and [[integrity]] on the wire. The server is checked with a host key stored in `known_hosts`, not with the certificate system in [[transport-security]].

Placeholders below are `user`, `host`, and paths. Swap them for the account and machine you actually have.

## Open a shell

```sh
ssh user@host
```

Opens a shell on `host` as `user`. The first time, SSH prints the host key fingerprint and waits for `yes`. Later connections fail if that key changed.

```sh
ssh -p 2222 user@host
```

Uses port `2222`. The default is `22`. The flag is lowercase `-p`.

```sh
ssh -i ~/.ssh/id_ed25519 user@host
```

Offers one private key instead of every key in the agent.

```sh
ssh user@host 'uname -a'
```

Runs `uname -a` on the server and prints the result locally. The remote shell exits when the command finishes.

```sh
ssh -v user@host
```

Prints the handshake. Read which key was offered and whether the host key matched `known_hosts`.

## Copy a file

```sh
scp ./report.txt user@host:~/reports/
```

Copies a local file to a remote directory. The colon separates the host from the remote path.

```sh
scp user@host:~/reports/report.txt ./
```

Copies a remote file into the current directory. The source is the `host:path` side.

```sh
scp -r ./site user@host:~/www/
```

Copies a directory. Without `-r`, scp refuses a directory.

```sh
scp -P 2222 ./report.txt user@host:~/reports/
```

Uses port `2222`. SCP takes a capital `-P`. Lowercase `-p` means something else: keep the file's modification time and mode.

## Keys

```sh
ssh-keygen -t ed25519 -f ~/.ssh/id_lab -C "lab"
```

Writes a private key to `~/.ssh/id_lab` and the public key next to it as `id_lab.pub`. The comment is a label, not a password.

```sh
ssh-copy-id -i ~/.ssh/id_lab.pub user@host
```

Appends that public key to `~/.ssh/authorized_keys` on the server. You still need a password or an existing key for this one copy.

```sh
ssh-keygen -F host
```

Prints the host key already stored for `host`. An empty result means this machine has never accepted that server.
