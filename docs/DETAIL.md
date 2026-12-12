Remote host tunnel manager: allocate a port on a remote Linux server, run dsh web there under systemd, and keep a self-healing SSH tunnel so the remote workspace opens right in the right sidebar's Browser panel.

## What it does

- **Sessions and files stay on the server**: the remote dsh web workspace is a server directory; the local machine only keeps a tunnel.
- **A port per account**: before allocating, the server is checked against real occupancy and the registry, so concurrent users never collide.
- **Auditable registry**: allocations are recorded in `/etc/dsh-ports.tsv` (falling back to the account's `~/.dsh-ports.tsv` without permissions); `audit` compares registry rows with real occupancy.
- **Self-healing tunnel**: reconnects with backoff after a drop, and heartbeats keep the registry fresh.
- **An occupied local port shifts automatically**, and the occupying process is reported.
- **Sidebar "远程连接" panel**: add or discover hosts, start/stop the tunnel, and open the remote workspace in the sidebar or the browser.
- **Slash commands**: `/remote hosts | check | bootstrap | up | down | status | audit`.

## Getting started

1. Make sure `ssh <alias>` logs in to the target server without a prompt.
2. Open the sidebar panel and add a host with「+ 手动添加主机」or one click from「发现的主机」.
3. Prepare the remote account once: `dsh --profile remote bootstrap <alias>` (Node, dsh, linger; idempotent).
4. Choose「启动隧道 / up」, then「在侧栏打开」; the remote workspace appears in the right sidebar.

## Requirements

- Remote: Linux, Node 24.22.3+ (24.x) or 26.13.1+, dsh, systemd (user scope is enough), key-based ssh.
- Local: install and enable this plugin; the tunnel and the remote dsh bind `127.0.0.1` only.
- Port ranges, registry paths, and the systemd scope are configurable in `$DSH_HOME/remote-tunnel/config.yaml`; see the repository README.
