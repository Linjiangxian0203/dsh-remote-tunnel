# AGENTS.md — how to work in this repository

Read this first. The working notes for a round (progress log, plan, route) are **local-only
documents on the owner's machine**: `docs/desktop-panel-progress.md`,
`docs/desktop-panel-0.2.1-plan.md` and `docs/desktop-web-refactor-route.md` are git-ignored and
never published, because they record this machine's real values. They are not part of the
repository — do not add them back.

## 1. Never publish this machine's SSH details — owner's standing rule (2026-10-03)

Nothing that identifies the owner's machines, accounts or filesystem may reach a committed file,
a test fixture, a document, a screenshot or an npm package. That includes, explicitly:

- ssh aliases and server addresses / IPs / ports;
- `~/.ssh/config` or `known_hosts` contents — **not even one line, not even as test data**;
- local absolute paths (the workspace root, the DSH data directory, remote home directories);
- remote hostnames, credentials, tokens, key file names.

Use documentation placeholders instead: `lab`, `192.0.2.10` (RFC 5737), `<repo>`, `<DSH_HOME>`,
`<server>`, `<user>`. Real values live in the owner's local notes (git-ignored) and nowhere else —
the exact list to scan for is kept locally in `docs/local-privacy-check.md`; extend that file rather
than committing the values.

Before every commit, scan what would ship:

```powershell
git grep -n -E '[0-9]{1,3}(\.[0-9]{1,3}){3}|[A-Za-z]:[\\/]|/home/[a-z]' -- src test locale scripts README.md README.zh.md CHANGELOG.md
```

Everything it prints is either a placeholder (`192.0.2.x`) or a leak: decide, do not guess.

Packaging follows the same rule. `docs/.npmignore` keeps the local-history documents
(progress / plan / route) out of the tarball, because they record this machine by design. Keep that
list current and re-run `npm pack --dry-run` whenever the packaged file set changes — **`.gitignore`
does not keep a file out of an npm package**, and a **root** `.npmignore` does not override
`package.json`'s `files` field (only one inside a subdirectory does).

## 2. Mechanics that bite in this project

- **The desktop profile installs this repository as a Junction**, so the GUI runs whatever is checked
  out here: `git checkout` changes what the app loads.
- **A client bundle's `rev` is `sha1(mtimeMs + ctimeMs + size)`** (`@deepseek-ai/dsh-client-modules`):
  editing `src/client.js` invalidates it for a running host (the bundle answers 404) until that host
  restarts. Verify with a restart — a page refresh is not enough.
- **Registration lifetime**: `ctx.effect(() => ctx.sidebarRightTabs.register(def), label)`; the pane body
  is `ctx.slots.register({ name: "sidebar.right.pane.tab", key: definition.id }, Body)`. From *inside*
  the sidebar, open tabs through `tab.actions.openTab(...)`, not `ctx.sidebarRight.openTab` (that one is
  the outside opener the card and the dock use).
- **A pane component must not reach into `apply`-scope helpers** — doing so was a silent
  `ReferenceError` that made a button do nothing. Factory-scope components go through the seam
  `openTabFromPane`, which `apply` installs.
- **Routes** live under `/remote-tunnel/`, pass `ctx.connection.admit()`, and every write requires
  `confirm=1`.
- **Environment**: the workspace's `node.exe` may only write inside the workspace; use the desktop CLI
  shim rather than the PATH one, run npm with `--cache <workspace>/_npmcache`, and point `TEMP`/`TMP`
  at `<workspace>/_tmp` before the integration suite (otherwise `mkdtemp` fails). The concrete paths
  are in the owner's local notes.
- **Release flow**: branch → tests green → user acceptance on the real desktop app → `merge --ff-only`
  to `main` → `git tag -a vX.Y.Z` → `git push origin vX.Y.Z` → CI runs `publish.yml`
  (`npm ci`, full tests, `npm publish`, attach `.github/releases/vX.Y.Z.md`). The registry takes about a
  minute to show a fresh version — that is not a failure.

## 3. Upgrade alignment order — declaration first, owner tests, then code (2026-12-11)

A DSH upgrade that makes this plugin stop loading is usually a **bounds declaration**, not a changed
API. On 0.3.0-alpha.1 the whole fix was `|| ^0.3.0-alpha.1` in the `@deepseek-ai/dsh-cmdline` peer
range: every upgrade-guide item from 0.2.3-alpha.2 to 0.3.0-alpha.1 touched no surface this plugin
uses (`cmdlineArgs`, `commands.register`, `webServer.register`, `connection.admit`,
`profileContext`/`webStartup`, `sidebarRightTabs`, and the three slots).

The order for such a round is:

1. widen the declaration first — the peer range, plus `engines.node` only when DSH's own
   `engines.node` moved (0.3.0-alpha.1: `^24.22.3 || >=26.13.1`);
2. hand the fixed checkout to the owner and let the owner run it (panel, `/remote ...`) before deeper
   changes — do not fold unrelated refactors into that step;
3. change code only for a failure the owner actually reports, named by surface.

**0.4.0-rc.1 (2026-12-27):** the refusal was again only the peer bounds
(`|| ^0.4.0-rc.1` on `@deepseek-ai/dsh-cmdline`), and the Node floor had not moved. The
upgrade guides from `v0.3.0-alpha.1` through `v0.4.0-alpha.3` did contain one applicable
change: DSH 0.4/Cordis 4.3 names the associated service `connection:authentication` instead
of `connection.authentication` (legacy dotted keys are still normalized at runtime). The
admission scope now registers both dependency lists and keeps the first that mounts, so
0.4 uses the canonical key while older hosts in the peer range keep working. Do not replace
this with a colon-only inject unless the legacy peer lines are dropped too.

**0.4.1-alpha.1 (2026-12-31):** this runtime already loads the 0.4.0 build: `dsh-app-boot`
evaluates peer requirements with `semver.satisfies(..., { includePrerelease: true })`, so
`^0.4.0-rc.1` accepted 0.4.1-alpha.1; plain SemVer tooling still rejected it, so append
`|| ^0.4.1-alpha.1` as an explicit declaration. The installed guides have no `v0.4.0-rc.1`
section; the only section between that starting point and the target is `v0.4.0-rc.2`
(POSIX new-file mode 0644, not used here — the plugin writes through its own `node:fs` and
SSH paths). The `v0.4.1-alpha.1` section describes the next release and is skipped. No code
migration and no Node-floor change. A disabled bundle is saved selection here, not a refusal:
re-enable it and verify with fresh plugin-manager results and one authenticated status request.

Publish note: a `404` on the tarball URL right after `npm publish` is normally a cached negative
response at the npm CDN (check `Age`/`Cache-Control`; a query-string fetch returns 200 immediately).
Wait for the cache to expire instead of republishing.
