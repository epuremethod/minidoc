---
name: PORT
slug: port
kind: environment variable
summary: The port that minidoc live and minidoc dev serve on.
---
```sh
PORT=4000 minidoc live docs
```

#### Behavior

- `minidoc live` and `minidoc dev` serve on `PORT` when it is set to a
  number other than 0.
- With no `PORT`, minidoc draws the port from the path of the first
  folder: a port from 11000 to 32767.
- The same folder takes the same port at each start, so it keeps its
  address.
- The server listens on `127.0.0.1` only.
- When another program holds the port, minidoc prints `minidoc: ` and the
  reason from Node, and stops.
- `minidoc build` does not read `PORT`.

Guide: [The first need](./index.html#the-first-need).
