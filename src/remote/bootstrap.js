import { readFileSync } from "node:fs";
import { TunnelError } from "../errors.js";

// Remote account bootstrap: the plugin streams scripts/bootstrap-remote.sh
// (the single source of truth, also usable manually) to `sh -s` over ssh. It
// runs as whatever account the ssh alias logs in as, installing Node (when
// possible), dsh into that account's ~/.npm-global, ~/.dsh, linger and PATH
// entries — idempotently, so each labmate runs it once for their own account.

/** Marker the mock-remote ssh shim recognizes as the bootstrap script. */
export const BOOTSTRAP_MARKER = "dsh-remote-tunnel bootstrap";

/**
 * Node.js a remote account must run for the DSH release this plugin tracks:
 * `@deepseek-ai/dsh@0.3.0-alpha.1` declares `engines.node` as
 * "^24.22.3 || >=26.13.1" — the first Node lines whose bundled undici carries
 * the November 2026 security fixes. `scripts/bootstrap-remote.sh` mirrors the
 * same gate; keep the two in step.
 */
export const REMOTE_NODE_FLOOR = "^24.22.3 || >=26.13.1";

/** Human-readable form of {@link REMOTE_NODE_FLOOR}, used in check/help text. */
export const REMOTE_NODE_LABEL = "node 24.22.3+ / 26.13.1+";

/**
 * Whether a `node --version` string satisfies {@link REMOTE_NODE_FLOOR}.
 *
 * Node 25 is deliberately rejected: it is not a line DSH declares support for.
 * A leading `v` and a trailing suffix (`v24.22.3-pre`) are tolerated.
 */
export function nodeVersionSupported(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(version ?? "").trim());
  if (match === null) return false;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  if (major === 24) return minor > 22 || (minor === 22 && patch >= 3);
  return major >= 26 && (major > 26 || minor > 13 || (minor === 13 && patch >= 1));
}

/** The packaged bootstrap script, relative to this module (../../scripts/). */
const BOOTSTRAP_SCRIPT_URL = new URL("../../scripts/bootstrap-remote.sh", import.meta.url);

/** Read the packaged bootstrap script (throws E_BOOTSTRAP_SCRIPT when absent). */
export function readBootstrapScript() {
  try {
    return readFileSync(BOOTSTRAP_SCRIPT_URL, "utf8");
  } catch {
    throw new TunnelError("bootstrap script not found in this installation (scripts/bootstrap-remote.sh)", {
      code: "E_BOOTSTRAP_SCRIPT",
      hint: "reinstall dsh-remote-tunnel (the npm package ships scripts/)"
    });
  }
}
