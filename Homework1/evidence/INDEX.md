# Homework 1 verification evidence

Collected on 2026-12-16, approximately 14:20-14:33 Asia/Saigon, against commit `917db0c`. This run collected evidence only. Earlier README and audit claims are historical statements, not substitutes for this run's results.

## Actual automated results

| Command | Actual result | Original command output |
| --- | --- | --- |
| `npm.cmd run typecheck` | PASS, exit 0 | [typecheck.txt](typecheck.txt) |
| `npm.cmd run lint` | PASS, exit 0 | [lint.txt](lint.txt) |
| `npm.cmd test` | PASS, 96/96 tests across 16/16 files, exit 0 | [vitest.txt](vitest.txt) |
| `npm.cmd run build` | PASS, exit 0; documented upstream Zod/Rollup annotation warnings were emitted | [build.txt](build.txt) |
| `npm.cmd run test:e2e` | PASS, 1/1 Chromium test, exit 0; **mocked authentication, API, and Cloudinary responses** | [playwright.txt](playwright.txt) |
| Same unchanged E2E test with `--reporter=html,list` | PASS, 1/1; rerun solely to obtain the built-in HTML report screenshot | [playwright-html-run.txt](playwright-html-run.txt), [actual HTML report](playwright-report/index.html) |

Port 5173 was free before both E2E runs; no conflicting development server needed stopping. See [e2e-preflight.txt](e2e-preflight.txt). E2E emitted Node `NO_COLOR`/`FORCE_COLOR` environment warnings, distinct from browser console warnings. Initial sandboxed Vitest/build attempts failed because esbuild could not traverse a directory; the same required commands succeeded after approved elevated execution. No configuration or assertion was changed to make them pass.

## Screenshot index

All PNGs are genuine Playwright captures of the running application or actual tool reports. They were visually inspected. Gray masks redact author identifiers and uploaded screenshots that can contain embedded account details. These are screenshot privacy redactions, not missing-image placeholders; loaded image dimensions were checked before masking. No screenshot was generated to stand in for unavailable evidence.

| Screenshot filename | Description | Verification method | Actual result |
| --- | --- | --- | --- |
| [02_authentication_signed_out.png](02_authentication_signed_out.png) | Real production Firebase login form | Fresh isolated browser; production preview at `http://127.0.0.1:4173/`; mock mode absent | **BLOCKED for successful live authentication:** signed out; manual Firebase sign-in required. The image demonstrates the form only. |
| [03_evidence_feed.png](03_evidence_feed.png) | Social Evidence Feed with three existing persisted posts | Real GET `/api/v2/posts`, rendered card count, loaded images, then read-only MongoDB comparison | PASS: HTTP 200, 3 rendered posts, 3 matching MongoDB documents, matching metadata; all page images loaded. Author/image content redacted. |
| [04_incident_stories.png](04_incident_stories.png) | Incident Stories Carousel after Next | Real production UI using existing posts | PASS: counter changed from 1/3 to 2/3; Previous returned to the first story. |
| [05_verify_evidence.png](05_verify_evidence.png) | Verify Evidence toggled on | Clicked a real post's semantic button; inspected `aria-pressed` and status | PASS: false -> true -> false on repeated activation. UI explicitly says local review only; no server-side verification claim. |
| [07_optimistic_pending_mocked.png](07_optimistic_pending_mocked.png) | Optimistic pending card before signing completes | **Controlled mocked-auth development scenario:** real initial feed; intercepted signing response held | PASS: feed count 3 -> 4 and `Publishing...` visible before outcome. The white image is the existing one-pixel test fixture, not a fabricated screenshot. |
| [07_optimistic_rollback_mocked.png](07_optimistic_rollback_mocked.png) | Error after controlled signing failure | Same scenario; held signing request fulfilled with HTTP 503 | PASS: `Signing request failed`, pending card removed, count 4 -> 3, original feed preserved; zero post-creation requests. This is not live Firebase/Cloudinary evidence. |
| [08_pusher_realtime_session_a.png](08_pusher_realtime_session_a.png) | First independent receiving browser session | Actual backend Pusher publisher; real Pusher service; synthetic nonpersonal event; real initial GET response held unchanged | PASS: subscribed, actual `post-created` WebSocket event received, cards 0 -> 1 before GET release; one document request and one feed GET, no refresh. |
| [08_pusher_realtime_session_b.png](08_pusher_realtime_session_b.png) | Second independent receiving browser session | Separate isolated browser context; same controlled real-Pusher probe | PASS: independently received the same event before GET release; cards 0 -> 1, one document request and one feed GET, no refresh. Similar appearance is intentional: these are two sessions, not duplicate captures of one session. |
| [09_mobile_320px.png](09_mobile_320px.png) | Real application at 320 CSS pixels | Playwright viewport 320 x 844; full-page screenshot; DOM width measurement | PASS: viewport/document/body width all 320; no horizontal overflow. Signed-out layout with three real posts. |
| [09_mobile_390px.png](09_mobile_390px.png) | Real application at 390 CSS pixels | Playwright viewport 390 x 844; full-page screenshot; DOM width measurement | PASS: viewport/document/body width all 390; no horizontal overflow. Signed-out layout with three real posts. |
| [10_lighthouse_accessibility.png](10_lighthouse_accessibility.png) | Actual Lighthouse report | Lighthouse 13.8.0 CLI against production preview, accessibility category only | PASS: **100/100**, no runtime error or run warnings. Signed-out page only. Does not establish complete WCAG 2.2 AA compliance. |
| [11_production_console.png](11_production_console.png) | Actual Chromium DevTools Console attached to the real page | Bundled DevTools frontend served on temporary loopback CDP port; Console tab selected; no console clearing or message filtering | PASS for observed console: 0 warnings, 0 errors, 0 uncaught page errors. Separate DevTools Issues diagnostics remain: `PerformanceIssue` and `LazyLoadImageIssue`. The screenshot shows 3 grouped Issues; protocol collection recorded 6 issue events. |
| [12_playwright_e2e.png](12_playwright_e2e.png) | Built-in Playwright HTML report | Screenshot of the report generated by the unchanged E2E test | PASS: 1 passed, 0 failed. **Mocked E2E**, despite the test title mentioning Cloudinary upload. |
| [13_keyboard_focus.png](13_keyboard_focus.png) | Visible keyboard focus on Email | Keyboard Tab, Enter, and Space on real production UI | PASS: email -> password -> Login -> Next Story; focus-visible outline 3px solid blue. Enter advanced the story to 2/3; Space toggled Verify Evidence to true. |

## Live integration and controlled-test boundaries

- **MongoDB, real read verification:** the API's three existing posts were compared with three documents using the existing `server/.env` configuration and a read-only Mongoose query. Automatic index/collection creation was disabled for that query. No database record was created, changed, or removed by this run. This verifies existing persistence, not new publication.
- **Pusher, real transport with synthetic test data:** the actual compiled backend publisher transmitted one explicitly synthetic, nonpersonal event on the configured channel. Both real frontend subscriptions received it. There were no mocked Pusher connections or events. The original real GET responses were delayed, unchanged, to distinguish event delivery from initial loading. After release, each isolated session contained three persisted posts plus the transient synthetic event. That event was never persisted; fresh page loads retrieve only persisted data. This does **not** verify the complete authenticated upload -> persistence -> automatic broadcast path.
- **Optimistic UI, mocked auth and controlled failure:** the existing development-only mock-auth option was used on port 5173, separately from production verification. Signing was intercepted and deliberately failed. No production authentication was bypassed and no live upload occurred. The progress state in that scenario was indeterminate while signing was held; it is not evidence of Cloudinary network upload progress.
- **Production console:** no console warnings/errors were observed during the signed-out real-page interactions, or in the separate actual DevTools capture. Performance/lazy-load Issues are disclosed separately. Authenticated mutation paths were not observed.

Automatic approval review initially rejected replaying a real persisted post to external Pusher because it could disclose author, media URL, caption, and timestamps. That proposed replay was not executed. The accepted alternative sent only synthetic nonpersonal test data, with no real post metadata or credentials.

## Missing or blocked evidence

- Successful live Firebase authentication: manual sign-in is required in the fresh verification browser. No credentials were requested, entered, extracted, or saved, and authentication was not bypassed.
- Live Cloudinary direct upload, measurable binary-upload progress, and successful authenticated publication: blocked by the same sign-in requirement. No `06_cloudinary_upload.png` was created.
- Complete live authenticated publication -> MongoDB persistence -> Pusher update across clients: blocked. Existing MongoDB reads and the controlled real-Pusher transport probe are narrower evidence.
- Real-service optimistic success/reconciliation and rollback: not verified. The controlled mocked failure screenshots and existing mocked E2E are explicitly labeled.
- Authenticated mobile upload-form layout and authenticated accessibility/console paths: not covered by the signed-out production checks.
- Playwright MCP and Chrome DevTools MCP were not available. Plugin discovery returned no matching plugin, and the browser-access host was unavailable. Installed Playwright and direct local Chromium DevTools/CDP were used instead; the requested MCP mechanism could not be satisfied.
- Full WCAG 2.2 AA conformance was not audited. Lighthouse and the observed keyboard checks establish only the stated results.

## Supporting artifacts and reproduction

- [browser-results.json](browser-results.json): sanitized measurements, MongoDB comparison, and per-session Pusher request/event counts.
- [optimistic-results.json](optimistic-results.json): controlled mocked failure counts and scope.
- [console-results.json](console-results.json): console counters and sanitized DevTools issue codes.
- [lighthouse.report.json](lighthouse.report.json) and [lighthouse.report.html](lighthouse.report.html): original Lighthouse reports.
- [collect-browser.ps1](collect-browser.ps1), [collect-optimistic.ps1](collect-optimistic.ps1), and [collect-console.ps1](collect-console.ps1): evidence-only PowerShell helpers. They do not modify application code or existing tests. The browser helper sends the synthetic Pusher probe; do not treat it as read-only or run it without intending that controlled external test event.

The original API (3001) and production preview (4173) were reused. The temporary mock-auth development server and debugging listener started for evidence collection were stopped. Existing environment files were reused and not edited. No service-account file or secret value was copied into evidence.

## Repository status

Final repository-root `git status --short`:

```text
?? Homework1/evidence/
```

Tracked and staged diffs are empty. No application source, test assertions, package manifests, lockfiles, Homework2, Homework3, or Reference files were modified. No commit or push was made. The working tree has new evidence and is therefore not clean.

The two documented critical Mongoose 8 / MongoDB dependency vulnerabilities remain unresolved. No dependency upgrade, Mongoose 9 migration, forced override, or `npm audit fix --force` was performed. A new vulnerability audit was not part of this evidence run.
