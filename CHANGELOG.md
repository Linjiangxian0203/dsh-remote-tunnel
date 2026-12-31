# Changelog

All notable changes to this project are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions are published to npm and tagged `v*` on GitHub.

## [0.4.1]

Compatibility declaration alignment for **DSH 0.4.1-alpha.1**. The running installation's
`docs/upgrade-guide` index was read from the previously verified 0.4.0-rc.1 to 0.4.1-alpha.1.
The only guide section in that interval is `v0.4.0-rc.2` (new text files on POSIX default to
0644); the index has no `v0.4.0-rc.1` section, and its `v0.4.1-alpha.1` section describes breaks
after the running target. The `v0.4.0-rc.2` item does not reach a surface this plugin uses.

### Changed

- The DSH peer range names the 0.4.1 prerelease line explicitly
  (`… || ^0.4.0-rc.1 || ^0.4.1-alpha.1`), so plain SemVer peer checks accept DSH
  0.4.1-alpha.1. The DSH runtime already accepted it through `includePrerelease: true`;
  the Node floor did not move (`^24.22.3 || >=26.13.1`).
- No runtime code changed: the 0.4.0 build already loaded and served `/remote-tunnel/status`
  on DSH 0.4.1-alpha.1 before this release.

### Verified

- Tests: 42 unit + 17 integration = 59, all green on the bundled Node 24.22.3.
- Isolated DSH 0.4.1-alpha.1 web profile with the linked plugin: the `remote-tunnel` row mounts;
  authenticated `GET /remote-tunnel/status` answers 200 with `services.commands: true`,
  `services.webServer: "registered"` and `services.admission: "injected"`; `GET /remote-tunnel/report`
  answers 200 and is recorded; the served page references `dsh-remote-tunnel/client.js`.
- Running desktop profile: the bundle is re-enabled; `include:remote-tunnel` reports
  `fiberPhase: "active"`.

## [0.4.0]

Compatibility alignment for **DSH 0.4.0-rc.1**. The running installation's `docs/upgrade-guide`
index was read for every release between the previously verified 0.3.0-alpha.1 and 0.4.0-rc.1
(`v0.3.0-alpha.1`, `v0.3.0-rc.1` through `v0.3.0-rc.4`, `v0.4.0-alpha.1` through
`v0.4.0-alpha.3`). One item reaches a surface this plugin uses: Cordis associated service keys
moved from `.` to `:`.

### Changed

- The DSH peer range names the 0.4.0 prerelease line explicitly
  (`… || ^0.3.0-alpha.1 || ^0.4.0-rc.1`), so the launcher accepts DSH 0.4.0-rc.1 instead of
  skipping the bundle as `incompatible-version`. The Node floor did not move.
- Admission injects the canonical `connection:authentication` key on DSH 0.4 and still registers
  the legacy `connection.authentication` key for older hosts in the peer range. Cordis 4.3
  normalizes the legacy key, and only the first scope that mounts is kept.
- The remaining guide items were checked and skipped because no surface this plugin uses changed
  in them (client compositions/command definitions, transcript width variables and Cordis
  listener option objects were verified against the source; the other items are outside the
  plugin's surfaces).

### Verified

- Tests: 42 unit + 17 integration = 59, all green on the bundled Node 24.22.3.
- Isolated DSH 0.4.0-rc.1 web profile with the linked plugin: the `remote-tunnel` row mounts;
  authenticated `GET /remote-tunnel/status` answers 200 with `services.webServer: "registered"`
  and `services.admission: "injected"`; the client event records
  `connection:authentication is injectable`; `GET /remote-tunnel/report` answers 200 and is
  recorded; the served index references `dsh-remote-tunnel/client.js`.
- Running desktop profile: `dsh-remote-tunnel` has no bundle error and
  `include:remote-tunnel` reports `fiberPhase: "active"`.

## [0.3.0]

Compatibility release for **DSH 0.3.0-alpha.1**. The running installation's `docs/upgrade-guide`
index was read for every release between the previously verified 0.2.3-alpha.2 and 0.3.0-alpha.1
(`v0.2.3-alpha.2`, `v0.2.3-alpha.3`, `v0.2.3-alpha.4`): no item reaches a surface this plugin uses —
`cmdlineArgs`/`parseCmdline`, `appExit`, `commands.register()`, `webServer.register()`,
`connection.admit()` with `connection.authentication`, `profileContext`, `webStartup`,
`sidebarRightTabs.register()`, and the `conversation.chat.commandview` / `conversation.composer.dock` /
`sidebar.right.pane.tab` slots. The host and client contracts are unchanged; only the declaration was
stale.

### Changed

- The DSH peer range names the 0.3.0 prerelease line explicitly
  (`… || ^0.2.3-alpha.2 || ^0.3.0-alpha.1`), so the launcher's requirement check accepts DSH
  0.3.0-alpha.1 instead of skipping the bundle as `incompatible-version`.
- **The remote Node floor is now `^24.22.3 || >=26.13.1`**, tracking
  `@deepseek-ai/dsh@0.3.0-alpha.1`'s `engines.node` (the first Node lines whose bundled undici carries
  the November 2026 security fixes). `check` reports `node 24.22.3+ / 26.13.1+`, `bootstrap` installs
  Node 24 through NodeSource when the account is below the floor, and `package.json` `engines.node`
  declares the same range. Node 25 is not accepted: DSH declares no support for that line.
- CI, publish and the npm-auth check run on Node 24.22.3.

### Verified

- Isolated DSH 0.3.0-alpha.1 profile cold boot with this bundle: the `remote-tunnel` row mounts with no
  `skipping profile bundle` / `disabling profile plugin` line, `/remote-tunnel/status` answers 200 with
  `services.webServer: "registered"` and `services.admission: "injected"`, `/remote-tunnel/report`
  answers 200, and the client bundle is served (the boot payload lists
  `dsh-remote-tunnel/client.js` and the served pack carries `remote-hosts`).
- Tests: 41 unit + 17 integration = 58, all green.

## [0.2.3]

Compatibility release for **DSH desktop 0.2.3-alpha.2**, plus a hardening pass on the failure class
that broke local image uploads in another remote plugin (`liguobao/ds-harness-remote#577`).

### Fixed

- **Every `/remote-tunnel/*` route answered HTTP 500 on DSH 0.2.3-alpha.2** with
  `cannot get property "connection.authentication" without inject`. Cordis 4.2 wraps services in
  context-tracking proxies, so a method body runs against the **calling** context: `connection.admit()`
  therefore resolves its own `connection.authentication` through the caller's inject list. The routes
  now read Connection through a child context that injects `connection` + `connection.authentication`;
  older hosts have no such service, the callback never fires, and the base context is used unchanged.
- A fence that still cannot run is answered as **503 `E_ADMISSION_UNAVAILABLE`** with the recorded
  reason instead of an opaque 500, and never falls open — these routes hand out a launch URL that
  carries a one-time token.

### Changed

- Route registration is no longer silent: `registerWebRoutes()` returns `registered` / `missing` /
  `failed`, and `/remote-tunnel/status` exposes it as `services.webServer`, with
  `services.admission` naming whether the 0.2.3 admission scope mounted. An active-but-unrouted
  plugin is now diagnosable.
- The client names the two host-contract states in the card, dock and pane: 404/405 =
  "host routes not registered — host half not mounted, or a DSH version this build does not speak",
  503 = "request admission unavailable".
- The DSH peer range names the 0.2.3 prerelease line explicitly
  (`… || ^0.2.2-rc.1 || ^0.2.3-alpha.2`), so plain SemVer peer checks accept DSH 0.2.3 prereleases
  as well as the desktop runtime's `includePrerelease` rule already did.

### Added

- Regression lock: the client bundle must never mention `__DSH_FILE_UPLOAD__`, `fileUpload`,
  `uploadFileBinary` or `XMLHttpRequest`, and must never patch global `fetch` or replace a host
  service's `.post`. Taking over that hook is exactly what broke every local image upload in
  `ds-harness-remote#577`; a tunnel manager has no business intercepting built-in transfers.
- Tests: 52 → 57 — admission-scope regression (the 0.2.3 failure), the 503 path, missing-webServer
  reporting, and the upload non-interference lock.

### Verified

- Isolated DSH 0.2.3-alpha.2 profile cold boot with this bundle: the `remote-tunnel` row mounts,
  `/remote-tunnel/status` answers 200 with `services.webServer: "registered"` and
  `services.admission: "injected"`, every client lifecycle report answers 200, the console stays
  clean, and the plugin installs no upload hook (`globalThis.__DSH_FILE_UPLOAD__` stays `undefined`),
  so the host's built-in worker upload transport is untouched.

## [0.2.2]

Compatibility wrap-up for **DSH desktop 0.2.2-rc.1**, verified end to end: every host-plane and
web-client contract this plugin uses is unchanged (13 host / 11 client coupling points), and an
isolated 0.2.2-rc.1 profile cold-boots with the `remote-tunnel` row mounted, `/remote-tunnel/*`
answering through `ctx.connection.admit()`, and the client bundle served from `__DSH_BOOT__`.

### Changed

- The DSH peer range names the 0.2.2 prerelease line explicitly
  (`@deepseek-ai/dsh-cmdline: ... || ^0.2.1-rc.1 || ^0.2.2-rc.1`), so plain
  SemVer peer checks (pnpm, registry tooling) accept DSH 0.2.2 prereleases as
  well as the desktop runtime's `includePrerelease` rule already did.
- **The remote Node floor is now 24.9**, tracking `@deepseek-ai/dsh@0.2.2`'s
  `engines.node`: `bootstrap` installs Node 24 via NodeSource when it has to,
  `check` reports `node >= 24.9`, and the CLI help plus both READMEs state the
  new prerequisite. A remote account still on Node 22.19–24.8 now fails the
  check explicitly instead of silently installing a dsh whose engine it misses
  (npm only warns `EBADENGINE`, and upstream no longer supports that runtime).

### Fixed

- The peer range names the 0.2.1 prerelease line explicitly
  (`@deepseek-ai/dsh-cmdline: ... || ^0.2.0-rc.2 || ^0.2.1-rc.1`), so plain
  SemVer peer checks (pnpm, registry tooling) accept DSH 0.2.1 prereleases as
  well as the desktop runtime's `includePrerelease` rule already did. Verified
  against the DSH desktop 0.2.1-rc.1 host: the plugin row mounts and
  `/remote-tunnel/*` routes answer through `ctx.connection.admit()`.

## [0.2.1]

The right sidebar gets a **remote connections panel** — the entry that works in a brand-new session —
plus host discovery from `~/.ssh` and host management from the panel itself.

### Added
- **Remote connections panel** (right sidebar): a new tab type and its pane body, registered through the
  runtime's own extension seats — `ctx.effect(() => ctx.sidebarRightTabs.register({ id:
  "dsh-remote-tunnel/hosts", kind: "remote-hosts", guide: […] }))` and
  `ctx.slots.register({ name: "sidebar.right.pane.tab", key: … })`. The sidebar draws its tab strip and
  its guide in every session state, so this entry also exists where 0.2.0 had none: a session with no
  model history (the command card needs transcript history, and `conversation.composer.dock` is not
  rendered in the hero layout).
- **Panel actions**: start tunnel (up), disconnect (down, two-step confirmation), open in sidebar, open
  in browser, refresh — following the *selected* host, not "the first tunnel".
- **Host management**: managed hosts come from `~/.ssh/config` (read-only, labelled) and from the
  plugin's own `config.yaml` (removable, two-step confirmation).
- **Host discovery**: plaintext `~/.ssh/known_hosts` entries — hosts this machine connected to at least
  once — are offered as candidates. Adding one writes the plugin's `config.yaml`; `~/.ssh` is never
  written to. Hashed entries (`HashKnownHosts`, the OpenSSH default on many systems) and `@revoked`
  lines cannot be resolved and are reported as counts; `@cert-authority` hosts are kept, wildcards dropped.
- **Hide instead of delete**: a `~/.ssh/config` host — which the plugin must never edit — and a
  discovered candidate can be hidden from the pane's lists. Hiding writes the plugin's own
  `config.yaml` (`hiddenHosts`) only, everything hidden is listed under 已隐藏 with a restore button,
  and the CLI keeps listing every host. Route: `GET /remote-tunnel/hosts/hide?confirm=1&key=…&hidden=0|1`.
- **Add a host from the pane**: **+ 手动添加主机** opens an inline form (alias / host / port / user /
  workspace) that checks the same rules as the host half before writing through
  `hosts/add?confirm=1` — a first-time user never needs the CLI to define a host. With no host at all the
  pane shows a three-step guide (add → 启动隧道 / up → 在侧栏打开) and names the one remote prerequisite:
  `dsh --profile remote bootstrap <别名>`.
- **Host routes** `GET /remote-tunnel/hosts/add` and `GET /remote-tunnel/hosts/remove`: both run
  through `ctx.connection.admit()` like every other route, and require `confirm=1` so a prefetch or a
  link scanner cannot edit the config by accident.
- **Version in the pane**: `GET /remote-tunnel/status` also returns `version`, and the pane shows it
  beside its title — the desktop app's Plugins page renders no version for any plugin, so this is the
  only place a user can see which build is live.
- **Safe aliases for discovered hosts**: a candidate on a non-default port is spelled `host:port` in
  `known_hosts`, which is display text rather than a legal alias (and a colon is not a legal Windows
  file name either). Each candidate now carries a `suggestedAlias` (`host-port`) that the pane submits.
- `GET /remote-tunnel/status` now also returns `discovered[]` and `discovery { path, exists, hashed,
  revoked }`; the CLI's `hosts` listing shows the same discovered section.
- Tests: unit 21 → 35 (known_hosts parsing, host-input validation, the pure config helpers, hide-key
  handling, the tab registration, the guide glyph, the pane's rendering, its write URLs, hiding and
  restoring, the in-pane add form and its validation, opening through the tab domain and its fallback,
  multi-host selection and the 0.2.0-host-half mixed state).

### Changed
- `hosts add` / `hosts rm` on the CLI now go through the same validated manager path as the panel.
- Route failures answer with their meaning: `E_USAGE` → 400, `E_HOST_EXISTS` → 409,
  `E_UNKNOWN_HOST` → 404 (anything else stays 500).

## [0.2.0]

First release that supports the DSH **desktop app**, and the first one built for the 0.2.0 runtime line.

### Added
- **Desktop panel**: the remote dsh web opens inside the desktop app's right sidebar Browser tab
  (`ctx.sidebarRight.openTab("browser", …)`), driven by a hand-written client bundle
  (`src/client.js`, `window.__ModuleLoader__.load`) that needs no build step — npm, GitHub and
  local-directory installs all ship the same file.
- **Two ways to open**: "Open in sidebar" and "Open in browser" (the host runs the same opener the
  CLI uses). `openIn` (ask | browser | panel) picks the default.
- **Command card**: every `/remote …` command node renders a card with the command's output,
  the tunnel state, and the actions — open in sidebar / open in browser / start tunnel (up) /
  disconnect (down, two-step confirmation) / refresh. The client localizes only first-party command
  copy, so the command row and the card ship bilingual text.
- **Composer status strip** (`dock`, on by default): one line of tunnel state with the same
  actions, so the tunnel is reachable without digging through conversation history.
- **Host routes** `GET /remote-tunnel/{status,open,up,down}`. Every request goes through
  `ctx.connection.admit()` — the same Host/Origin fence and browser-session cookie the `/api`
  channel uses — and answers 401/403 otherwise, because these routes hand out a URL carrying a
  one-time launch token. `auth: false` opts out for a carrier that cannot present a cookie.
- **Localization**: `locale/en.json` + `locale/zh.json` (`meta.title` / `meta.description`),
  so the plugin card follows the UI language (中文界面显示「远程隧道 (dsh-remote-tunnel)」).
- **Row configuration** (`home`, `openIn`, `autoOpen`, `dock`, `auth`), editable on the
  Plugins page, with the defaults resolved in code.

### Changed
- Mode detection no longer guesses from the neighbouring `webStartup` service: `profileContext.name`
  (web/desktop) decides. This removes a startup race in which a wrong guess sent the row down the CLI
  branch, where `program.help()` → `appExit(0)` **terminated the whole desktop/web host process**.
- Peer range widened to `^0.1.2-alpha.3 || ^0.1.7-rc.1 || ^0.2.0-rc.2` so one package serves both
  runtime lines.
- The service half creates a single `TunnelManager` shared by the `/remote` command and the HTTP routes.

### Fixed
- A `Config` schema must not carry `.default(...)`: on dsh 0.2.0-rc.2 that made the merged row
  config arrive as unresolved schema objects (`{}`), silently dropping every configured value.
  The schema now declares plain types and the defaults live in `readSettings()`.

## [0.1.12]

### Fixed
- The local-tunnel verification introduced in 0.1.11 required HTTP **200**
  from the launch-token URL, but dsh answers a valid token with **303** (it
  mints the browser cookie and redirects to the clean URL) or 200 when the
  cookie is already present. Requiring exactly 200 rejected every valid local
  port: `up` walked all five candidates and failed with
  `local port N did not serve our dsh (HTTP 303)`. Any 2xx/3xx now counts as
  "this tunnel reaches our dsh"; only 401/403 (another instance rejecting our
  token) disqualifies a candidate. Verified against dsh 0.1.5-rc.2 on a real
  server: the token URL answers 303 through the tunnel and the browser lands on
  the UI (200, ~27 KB).

## [0.1.11]

### Fixed
- **Multi-user safety: a listening port no longer proves our service is up.**
  On a shared server without a writable shared registry, two accounts could
  allocate the SAME port (each registry is private, and both bind probes ran
  before either dsh bound). The loser's dsh then crash-looped on EADDRINUSE
  while systemd still reported the start as successful, and the port answered
  from the WINNER's dsh — so the loser's tunnel pointed at a labmate's web UI,
  exposing that account's sessions and files. The port is now attributed by
  PID: the listener's pid must equal our unit's `MainPID`; a port held by
  another process (or by a socket whose owner cannot be named) is treated as a
  collision and the plugin moves to the next free port instead.
- `remoteListeners` returned nothing at all on real servers: the
  `sh -c "ss -tlnp …"` argument was unquoted, so the remote shell ran a bare
  `ss` (every socket, no `users:` details) and the parse came back empty.
  `audit`'s listener/owner columns and its `conflict` verdict were therefore
  always empty on real hosts; they now report the actual pid and process.
- **Local tunnel verification: "the port answers" is not "the tunnel is mine".**
  Two `up` runs on the same machine can pick the same local port (the probe and
  the ssh bind are separate steps). The loser's ssh child failed to bind, but a
  plain TCP check on that port was satisfied by the WINNER's tunnel, so the
  loser reported success with a URL that served another user's dsh web. The
  local port is now verified by requesting the one-time token URL through it
  and requiring HTTP 200; a candidate that does not serve OUR dsh is abandoned
  and the next free local port is tried (up to 5, inside `localWaitSeconds`).
- `up --port <n>` treats the port as a preference: when another process already
  holds it, the plugin allocates a free port and says so, instead of failing —
  or, worse, reporting success against someone else's service.

### Changed
- A bind-race retry drops a user-forced port instead of retrying the same one.
- Mock ssh mirrors the real contracts that hid these bugs: `ss` honours
  `-l/-t` (a bare `ss` yields no LISTEN rows), `systemctl show -p MainPID
  --value` is implemented, and a mock service that dies on bind leaves its unit
  inactive while the restart still returns success — as real systemd does.
- The mock's `services.json` is now written under an exclusive lock: two
  accounts' ssh shim processes were clobbering each other's entries, which made
  a later restart kill the other account's mock server (a mock-only artifact
  that surfaced as flaky tests).

### Tests
- New integration test for the lab-server case (two accounts, no shared
  registry, concurrent `up`): both users must end up serving their own dsh on
  distinct ports, verified by the page each tunnel actually returns.
- The happy path asserts the port's listener pid equals the unit's `MainPID`,
  so attribution cannot silently regress.

## [0.1.10]

### Fixed
- **Port reuse never worked on real servers**: the unit port probe ran
  `grep -E '--port [0-9]+'`, and GNU grep parses that pattern as an option and
  fails, so the ExecStart port came back empty and every `up` allocated a fresh
  port (which is also why the registry grew one row per `up`). The pattern now
  follows `--`, and the mock's grep reproduces GNU option parsing so this class
  of bug cannot hide again. `up` reuses the registered port from now on and
  reports `reusing registered remote port N`.
- `down` now **disables** the unit as well as stopping it. An enabled unit came
  back after a server reboot, re-occupying a port the registry had already
  marked released (the ORPHAN rows an `audit` showed). `up`/`provision` enable
  it again; `--keep-service` still leaves the unit alone.
- Registry lookups use the **newest** row for a port. The registry is
  append-ordered, so an older `released` row for the same port could shadow the
  live `in-use` row: `status` reported "released" while the tunnel was up, and
  `audit --release <port>` could target history instead of the effective row.
- Heartbeats only refresh `in-use` rows, so historical released rows keep the
  heartbeat they actually had instead of looking freshly alive.

### Added
- `up` stores the one-time launch URL (`authUrl`) in the local state file, and
  `open` prefers it — a later `dsh --profile remote open <host>` now reaches the
  page instead of answering 401 on dsh web ≥ 0.1.2-rc.
- `status` (CLI and `/remote status`) shows the `auth:` URL when one is known.

### Changed
- Mock `ssh` gains GNU-style `grep` option parsing and the registry's in-use
  heartbeat rule, so the tests mirror the server's real behavior.

## [0.1.9]

### Added
- New `bootstrap <host>` subcommand: prepares the ssh account the alias logs
  in as — Node ≥ 22.19 (when installable), dsh into that account's
  `~/.npm-global`, `~/.dsh`, systemd lingering and the npm-global PATH rc
  entries; idempotent, so each labmate runs it once for their own user.
  Streams the packaged `scripts/bootstrap-remote.sh` to `sh -s` (single
  source of truth with the manual flow).
- `bootstrap <host> --upgrade` reinstall/updates remote dsh to the latest
  version (the "how do I update remote dsh" answer, now one command).
- Remote dsh discovery now falls back to probing `~/.npm-global/bin/dsh`,
  so accounts whose ssh-channel PATH omits the npm-global dir still resolve
  dsh correctly (per-account PATH differences are no longer a blocker).
- `/remote bootstrap <host> [--upgrade]` slash command (web profile).

### Changed
- `check` probes node/dsh through the discovered absolute paths (not bare
  command names) and its Node/dsh hints point at `bootstrap <host>`.
- `up`/`provision` errors for missing Node/dsh now point at `bootstrap`.
- READMEs (EN/ZH) document the per-account flow: multi-user section, command
  list, requirements, troubleshooting.

## [0.1.8]

### Fixed
- The one-time-token launch URL fetch in `up` no longer races with the web
  startup print (it appears 2-4s after systemd reports "Started") and ignores
  stale, pre-token URL lines from older dsh versions still in the journal
  window: only the last `?token=` URL after the most recent unit start counts,
  retried up to 4x so the later print is caught.

## [0.1.7]

### Changed
- `up` now surfaces the dsh web launch URL: since dsh web 0.1.2-rc gates its
  UI behind a one-time token printed at startup, `up` fetches the unit journal
  and prints the token URL rewritten to the local tunnel port (`auth:` line),
  and `up --open` opens that URL. If the journal cannot supply it, `up` points
  you at `logs <host>`.
- READMEs document the new token flow.

## [0.1.6]

### Changed
- Config parse failures now raise the standard `TunnelError` with `E_CONFIG`
  (hint-aware error formatting) instead of an ad-hoc error class.
- Web-profile detection relies solely on the host-provided `webStartup`
  context instead of sniffing `process.argv`, so renamed or copied web
  profiles route correctly.

This is the final planned release of the current roadmap — the plugin enters
maintenance mode (compatibility checks on dsh upgrades, fixes on demand).

## [0.1.5]

### Changed
- `audit --clean-stale` rewrites every stale row in **one** flock+awk pass —
  N stale rows now cost one ssh round-trip instead of N (same mktemp + in-place
  write semantics as the single-row update; verified against both gawk and mawk).
- Local port-exhaustion diagnostics use **one** netstat + **one** tasklist
  (or one lsof) for the whole port range, instead of a process spawn per port.
- `peerDependencies`/`devDependencies` aligned to `@deepseek-ai/dsh-cmdline
  ^0.1.2-alpha.3` — removes the UNMET PEER warning (and possible duplicate
  dsh-cmdline install) against current harness alpha releases.
- `test/` is no longer shipped in the npm package.

### Added
- English registry-format doc (`docs/registry-format.en.md`); READMEs link both.

### Fixed
- README troubleshooting row for the old Windows `ClearAllForwardings` issue
  no longer tells up-to-date users to upgrade (fixed since 0.1.1).

## [0.1.4]

### Changed
- Dependency management unified on **npm**: `package-lock.json` is committed
  and both CI and the publish workflow install reproducibly with `npm ci`
  (the publish runner is also pinned to Node 22.19, matching `engines`).

### Fixed
- Numeric CLI options (`--port`, `--local-port`, `--heartbeat`, `--lines`,
  `--release`) are validated now — `--port abc` or `--port 22.5` exits with a
  clear usage error instead of silently falling back to a default.
- systemd unit rendering hardened, verified against `systemd-analyze`:
  `Environment=` values and the `ExecStart` binary are quoted (spaces survive
  where the parser would otherwise split them), paths containing quotes or
  newlines are rejected up front with an actionable error, and
  `WorkingDirectory` keeps its native raw-value semantics (spaces fine,
  quotes never added — the parser takes the line remainder verbatim).

### Added
- `CHANGELOG.md` (this file).

## [0.1.3]

### Fixed
- Registry updates no longer require write access to the registry's
  **directory**: updates stage through `mktemp` and rewrite the file in place
  (`cat >` keeps inode, owner and group). In the shared-direct setup the
  registry can stay at `/etc/dsh-ports.tsv` with a root-only directory —
  verified on real Linux with two users sharing a `dshports`-owned file.
- The remote occupancy probe is now fed to `node` over stdin instead of being
  shell-quoted onto the command line.

### Added
- The multi-user docs now spell out that the admin must pre-create **both**
  the registry and its lock file, and that only those two files carry the
  group-write bit.

## [0.1.2]

### Fixed
- Registry updates rewritten in place so a member's heartbeat/down no longer
  replaces the file's inode (which leaked the writer's primary group and
  locked other `dshports` members out). Covered by a shared-direct regression
  test in the mock ssh suite.
- `open` / `up --open` now use the platform browser launcher (`open` on macOS,
  `cmd start` on Windows, `xdg-open` elsewhere) and report spawn failures
  instead of hiding them.
- `/remote up <host> --open` honors the flag instead of treating it as the
  host name.

### Added
- Heartbeats skip a beat while the previous ssh round-trip is still in
  flight, instead of stacking up.
- CI workflow runs the test suite on every push/PR (Node 22.19, matching
  `engines`).

## [0.1.1]

### Fixed
- The long-lived tunnel no longer passes `ClearAllForwardings` (it also
  cleared the tunnel's own `-L` forward on Windows OpenSSH).
- Cross-platform process-tree kill (replaces the Windows-only `taskkill`
  call) so integration tests run everywhere.

### Added
- `up` cleans stale local tunnel state after a hard kill and reuses the
  still-registered remote port.
- English README; Chinese README stays as the original.

## [0.1.0] — initial release

Remote port allocation with a server-side registry, systemd supervision
(system or `--user` unit), resilient auto-reconnecting SSH tunnel, local URL
output, `check`/`audit` diagnostics, and the `/remote` slash commands for the
dsh web profile.
