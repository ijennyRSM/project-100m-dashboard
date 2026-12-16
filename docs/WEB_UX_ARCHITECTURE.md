# Web UX architecture — first implementation milestone

2026-11-12. Owner: Codex. Review disposition: READY_FOR_REVIEW, not accepted. The owner authorized starting the safe first Web milestone while PR #2 and model access remain unresolved. This Web milestone name does not change the native blueprint's milestone numbering.

## Review of infrastructure PR #2

Read the actual draft PR, proposed architecture, local environment and REA reports. PR #2 remains open/unmerged, based on production main; GitHub returned no submitted reviews or inline review threads. Local-only static development, a pinned Playwright dependency/lockfile, supported Ubuntu runner, feature branches and read-only CI permissions are suitable for incremental work. A framework migration would add risk without solving a demonstrated first-milestone need.

Known limits: the PR's remote description still reflects the older pending REA setup; local reports now document completed registration/client transport testing. The native/macOS acceptance evidence and Web browser evidence remain separate. The Codex CLI model service fails before ordinary agent turns, but this desktop implementation and REA's server/browser provider work; model repair is not an implementation dependency.

**Blockers:** the unresolved P100-SEC-001 production table grants block new cloud features, schema expansion and social publication. Existing cloud/auth flows remain unchanged. No live account/login, cloud writes, migration or private production history was used to test this work. Publishing, native health sync, route sharing and new scores are not part of this increment. Claude/owner review remains required before merge/acceptance; this implementation review does not self-accept PR #2.

## Navigation and modules

Desktop uses a persistent original forest sidebar, wide training-first content, restrained separators, mint actions and a secondary progress/recovery rail. Mobile keeps five labeled destinations and stacked readable cards. A focused detail route belongs under Activities; independent native navigation is untouched. All ten target areas have a defined place, but only functional destinations appear in navigation in this milestone.

| Area | UX contract | Delivery |
|---|---|---|
| Dashboard | Next prescribed session or resume, real seven-day record counts, measured duration/distance, recent records | Working M1 |
| Activity Feed | Separate optional community feed of explicitly published safe projections; never make private history public | Future, blocked on security/moderation |
| Training Calendar | Optional scheduling view alongside session-ordered plans; missed dates never progress a plan | Future; existing Plans remains functional |
| Activities / GPS Analysis | Source/type/status/search filters, bounded batches, details with actual metrics, notes and source | Working history/detail; GPS/splits explicitly unavailable |
| Statistics / Progress | Existing plan progress and seven-day totals; no fabricated benchmarks | Working basic summary; longer-range statistics future |
| Routes | Separate map workspace with explicit location/import consent and home-location privacy | Future, no map tiles or invented route |
| Athlete Profile | Existing profile selector/account settings remain; a public profile requires separate opt-in projection | Existing private profiles; public profile future |
| Health / Recovery | Keep existing recovery check-in, imports and insights; missing inputs stay missing | Existing workflow preserved |
| Community | Clubs/events/challenges with block/report/moderation and server-enforced access | Future, blocked on security |
| 100m Sprint Analytics | Detail displays measured distance/time/repetitions when present, with timing-method uncertainty | Working values; rep trends/PR methods remain future |

## Implementation boundaries

`web-platform.js` is an additive read-only projection over the active `P100` namespace/profile. It reads plan attempts, Apple Health and V1 imports separately; it never calls store, imports, sync or writes the legacy payload. It does not deduplicate different sources without evidence. Weekly counts exclude Skipped; summaries say records rather than claiming unique workouts. Measurements are summed only when supplied. No records means an honest empty state. No metric means a dash; no coordinates means an explicit GPS/splits empty state.

`v2-ui.js` retains original event delegation and training/import/account forms, with a small routing/view integration. Dashboard and history use the additive module. Detail IDs combine source, plan, original ID and original ordinal without modifying records. Hash routes support browser back/forward and reload; hashes contain identifiers, not notes/health values. Filters use separate profile/namespace-scoped sessionStorage, excluded from the sync payload. Scope changes invalidate selected detail/draft view state. All detail lookups re-read the current profile; stale/foreign IDs show not found. No public share links/actions are introduced.

Original `v2-data.js`, `v2-health.js`, `live-workout.js`, wellness insights, Supabase config/SQL and payloads remain unchanged. No new dependency, backend request, permission prompt or database object. The first milestone uses existing real account data only when the owner normally uses the app; automated tests use explicitly synthetic isolated guest profiles and block Supabase requests.

## Acceptance criteria

- Desktop/mobile navigation and keyboard skip link work; activity destination remains selected on detail.
- Empty state invents no activity, HR, pace, route, split, recovery or score.
- Filters, detail, back, reload and not-found pages work without rewriting the training payload.
- Source separation, duplicate attempt identity, missing fields and cross-profile isolation are tested.
- Untrusted titles/notes/identifiers render as text; no HTML injection.
- Existing Partial/Completed progression, quick log, Live Workout draft resume, recovery form, auth UI and Apple import entry remain functional.
- Screenshots are original browser captures; all seeded data is synthetic and identified in provenance. REA independently inspects rendered states, with its attach-window limits recorded.

## Public reference research

Read [Strava's public activity privacy documentation](https://support.strava.com/en-us/articles/15401987-how-do-my-activity-privacy-controls-work-on-strava) for the distinction between activity detail content and visibility. This informs original source/detail/visibility separation, not code or asset reuse. The public [features page](https://www.strava.com/features) returned only a navigation shell; no full signed-in interaction analysis is claimed. No private APIs, vendor screenshots, proprietary source, branded assets or restricted references were extracted.

Recommended next increment after review: improve legacy metric provenance and timing-method contracts, add synthetic XML/ZIP import regressions, then plan a read-only calendar/statistics view. Cloud/social/GPS recording require separate design and security approval.
