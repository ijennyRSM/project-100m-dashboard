# REA agent integration verification

2026-11-12, Asia/Bangkok. Owner-approved follow-up to the Windows infrastructure setup. No production source, PR merge, deployment or Git push performed in this follow-up.

## Result

| Check | Codex CLI | Claude Code |
|---|---|---|
| Reviewed REA registration applied | PASS | PASS |
| Bundled REA skill installed/aligned | PASS | PASS |
| Client-scoped REA doctor `healthy` | true | true |
| Actual tool call through client's MCP connection | PASS, CLI app-server route | PASS, model-selected agent tools |
| Local browser discovery and inspection | PASS | PASS |
| Normal model-driven agent use | BLOCKED by model/account service | PASS |

The integration is installed and the MCP transport is verified in both clients. **Do not describe Codex's ordinary model-driven chat as fully working:** its model request fails before tool execution. This is separate from the working MCP client.

## Exact applied scope and preservation

Used verified Node `C:\Users\choti\AppData\Local\Project100M\tools\node-v24.22.3-win-x64\node.exe` (24.22.3) to run REA 6.8.0 at `E:\npm-cache\_npx\af752b90495482d7\node_modules\rea-agents\scripts\rea.mjs`.

Re-ran scoped `setup --client <client> --dry-run --format json`, reviewed its actions, then applied the same plans with `--yes` separately for `codex` and `claude_code`. Both returned `status: ready`.

| Target | Change | Original backup preserved |
|---|---|---|
| `C:\Users\choti\.codex\config.toml` | Added `[mcp_servers.rea]`, absolute Node command, REA script + `mcp` arguments, setup's 30s startup / 450s tool timeouts | `config.toml.rea.backup` |
| `C:\Users\choti\.claude.json` | Added user-scoped `mcpServers.rea`, same absolute Node/script command | `.claude.json.rea.backup` |
| `C:\Users\choti\.agents\skills\reverse-engineer-anything` | Installed bundled skill and references | No prior skill existed |
| `C:\Users\choti\.claude\skills\reverse-engineer-anything` | Installed bundled skill and references | No prior skill existed |

Existing non-REA MCP entries were compared with backups and preserved. Codex's remaining parsed configuration matches its original backup. Claude's user settings, credentials and other MCP definitions match its backup after excluding automatically refreshed client cache/feature metadata. Running Claude updated client-managed `cached*`, `groveChoiceSeenAt` and `claudeAiMcpEverConnected` metadata; those are not manual configuration changes and were left intact. Its CLI also rewrote migrationVersion 15→14; the original value 15 was restored after verification. No secrets/configuration/backups are included in repository changes.

The REA entry points into npm's existing cache, exactly as reviewed. If that cache is later cleared, REA will need a scoped repair; the runtime path itself is outside the cache. No system Node/PATH replacement or additional native engine installation occurred.

## Diagnostics

Ran `doctor --client codex --json` and `doctor --client claude_code --json` with the approved portable runtime, both after setup and at final verification. Both return `healthy: true`; skill version 49 / tool count 229 is aligned. `environment_healthy: false` refers to absent optional native-analysis providers (Ghidra, IDA, JADX, Kuna); it does not prevent these browser calls. No engines were installed outside the approved scope.

`codex mcp get rea` reports enabled stdio registration; `claude mcp get rea` reports Connected. Codex listing's OAuth `auth_status: unsupported` is normal for this local stdio server, not a failed REA authentication requirement.

Fresh CLI processes established new connections. Existing owner sessions were not terminated. This desktop chat's already-loaded tool list was not hot-reloaded; restart an older interactive session before expecting the new tools there.

## Actual client evidence

An isolated temporary Edge Chromium browser exposed loopback CDP `http://127.0.0.1:9224`, loading `http://localhost:5500/` with fresh guest storage. Supabase project requests were blocked; no real account or health export was loaded. Both clients observed title **PROJECT 100M — หน้าหลัก** and 313 DOM nodes. No clicks, navigation or application state mutation were requested from either agent.

**Claude Code:** new print-mode session `8315e29f-96a5-43d7-bcc5-132f14c13b8d`, installed Claude Code 2.1.317. Its initialization event reports `rea: connected`, source `user`. The model invoked:

- `mcp__rea__list_browser_targets`, evidence `ev_c49390a6f0bd70d5da1c0b42c50b9c667dfe447ee98ca2ad471044e2f3e4369d`.
- `mcp__rea__inspect_web_page`, evidence `ev_4118c4557b4eebacf2381a0b7d056cbc75ce943762f1f5859d44908cc79048a2`.

The inspection exceeded Claude's inline result limit and was saved by the client under its local tool-results directory. The parent verification read that actual saved JSON and confirmed title, DOM count and limitations. A supplementary `get_evidence_bundle` request was denied by the test's intentionally narrow tool allowlist; this did not invalidate either successful browser call. No persistent tool-permission expansion was made. An existing SessionEnd hook to localhost:3001 also logged a failure; that hook was not modified and did not block REA.

**Codex CLI:** fresh `codex exec` attempts could not obtain a model response: HTTP 400 `model_not_found`, reporting the selected model is not supported with the ChatGPT account. The configured `gpt-6.1-sol` and per-run `gpt-6-sol` / `gpt-6.1-terra` attempts all failed. They did not execute REA tools. Saved model/auth/provider settings were preserved.

To independently test the **Codex client's** tool connection, launched installed Codex CLI 0.137.0 `app-server --stdio`, initialized its documented/generated protocol with experimental API support, and started an ephemeral read-only session `01a1ce6e-5c29-7a70-a66f-0108b986432f`. Called its `mcpServer/tool/call` method for server `rea`, using the saved registration, for both browser operations. This routes through Codex's own MCP client; it is not a direct REA server harness. Both returned successful structured evidence:

- `list_browser_targets`: `ev_c49390a6f0bd70d5da1c0b42c50b9c667dfe447ee98ca2ad471044e2f3e4369d`.
- `inspect_web_page`: `ev_ecefa081f61560e81a19e0b02fa20eeca15e5334a4ec6dd64686878f5b0c737f`.

The ephemeral app-server process was terminated after collecting results. This proves client-mediated execution, not autonomous tool selection by a Codex model. Do not conflate those evidence categories.

## Evidence locations and remaining issue

Local-only diagnostic JSON, CLI event transcripts, Codex app-server results and a sanitized `rea-agent-verification-summary.json` are retained in `E:\Project100M\.local-evidence`. Configuration backups stay beside their original files. Logs are ignored and are not committed, because client transcripts can contain local configuration/instruction details.

Remaining action: resolve the Codex CLI account/model availability error, then repeat the same read-only verification in a normal model-driven Codex turn. Current [official model documentation](https://learn.chatgpt.com/docs/models?surface=cli) lists the tested model names, but availability to this actual CLI session is not established by documentation or its cache; the observed service rejection takes precedence. No credential reset, subscription change, model-default change or client upgrade was attempted outside the approved configuration scope.

All inspection evidence is limited to the attach window and requested localhost origin; prior traffic, storage values, raw headers/bodies and cross-origin resources were not captured. The temporary debugging browser was closed after verification; the local HTTP preview remains available separately. Production source, native source, PR #2 and Pages deployment settings remain unchanged.
