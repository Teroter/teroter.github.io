# Ihor Sovertkov — AI Automation Specialist

> Ihor Sovertkov, AI Automation Specialist from Kyiv, working remotely. Automates work processes with AI: sets the tasks, designs the solutions and checks the results, while Claude Code and Cursor write the code. Projects include a work tool for KYC and Payment teams, Telegram bots, Cloudflare Workers integrations and a Python system with 5,993 automated tests. More than 2.5 years of KYC experience in iGaming.

## Summary

I automate work processes with AI. I set the task, design the solution and check the result, while Claude Code and Cursor write the code under my direction. This is how I got a work tool for KYC and Payment teams that colleagues use every day, a trading system with almost six thousand automated tests, an offline accounting tool for a military unit and the other projects below.

For more than 2.5 years I have worked as a KYC specialist in iGaming, checking documents for authenticity within a 5-minute SLA. That is why every figure here has its source next to it.

- **5,993** automated tests pass in CI for the trading system (Source: `GitHub Actions, run of 2026-12-04`)
- **202 of 242** trading-system commits were written together with Claude (Source: `git log, Co-Authored-By`)
- **5** projects in real use: work tool, trading system, queue monitor, accounting, AI content (Source: `case studies below`)
- **2.5+ years** KYC specialist in iGaming (Source: `CV`)

- Focus: AI implementation and process automation
- City: Kyiv, working remotely
- Languages: Ukrainian (native), English B1
- Main tools: Claude Code, Cursor, Claude API
- Format: Full-time, part-time or freelance; remote

## How I work with AI

I write almost no code myself. I define the task, make the decisions and check that the agents did what was needed. The process is the same for a bot, a game or a tool for colleagues.

1. **Task and rules**. I describe the problem in the user's words and write down the constraints: who uses the tool, whether there is internet, what is sensitive. Larger projects have a CLAUDE.md or AGENTS.md with rules for the agents. (Source: `CLAUDE.md, AGENTS.md, PRODUCT.md in the repositories`)
2. **Plan with gates**. Opus writes a plan with phases, and each phase has a completion criterion. In large projects every change comes with a changelog file. (Source: `Trading system: phases R0–R2 with gates, 91 changelog files`)
3. **The right model for the task**. Haiku searches and reads code, Sonnet writes code and reviews it, Opus plans and diagnoses hard failures. My hook blocks subagents that use other models. (Source: `~/.claude/CLAUDE.md, hooks/anthropic-model-guard.mjs`)
4. **Tests with the code**. In projects with tests, the agent writes them together with the function, and a task stays open until the test run is green. (Source: `5,993 tests in the trading-system CI; 294/294 EditMode tests in the mobile game (2026-10-20)`)
5. **Independent review and security**. A separate reviewer agent checks the code. Sensitive changes get a security review on Opus, and gitleaks catches secrets in commits. (Source: `Work-tool security audit passed: no critical or high-severity issues`)
6. **Release and support**. Nothing gets deployed until I say so. The targets vary: a VPS with PM2, Cloudflare Workers, a Windows installer, or embedded Python for a machine without internet. (Source: `stage → prod, Inno Setup, Docker, embedded Python`)

This process is written into my orchestration policy for Claude Code: model roles, effort levels and the rule "one repair attempt, then a diagnosis on Opus, then stop and report".

## Case studies

Six cases: five projects in real use and a demo workflow on n8n. The project code is private, so each figure says where it comes from.

### A work tool for the KYC and Payment team

*A web tool that agents keep open all shift next to the CRM. It turns copied data into ready-made replies, runs shared queues, and stores notes and instructions.*

**Period:** 2025-11 — present  **My role:** Idea, product, architecture, testing on real tasks and support. Cursor and Claude Code write the code.  **Status:** In daily use  **Stack:** Google Apps Script, Cloudflare Workers, React, Fastify, MySQL, Redis, Google OAuth, WebSocket

#### Problem

- KYC and Payment agents copy data from the CRM into comments and messages dozens of times an hour. Doing this by hand is slow and causes mistakes.
- Newcomers need to find instructions quickly, and colleagues updated the statuses of shared queues by hand.

#### What I built

- Templates: you paste a CRM row (card, IBAN, transactions) and get a ready text where the card number is masked down to the first and last 4 digits.
- A shared queue counter with a log, process locking and a 3-minute timeout, so two people do not take the same task.
- A builder for approval messages, distribution calculators, quick links to state registries and a postal code lookup.
- Personal notes, drag-and-drop blocks and themes. Blocks and instructions are visible depending on the role.
- An admin panel: access, global messages, block roles, terms of use with versions and a consent log.
- The first version (from 2025-11) was a custom platform: Google sign-in, JWT, roles, feature flags, subscriptions, health monitoring, real-time updates, and separate stage and prod on a VPS.
- The second version (from 2026-04) moved to Google Apps Script and a Cloudflare Worker and got a new design and an API for the desktop monitor.

#### How AI did the work

- I built the first version with Cursor and Claude and the second in Claude Code, where 15 of 18 commits have Claude as a co-author.
- Before the redesign, the agent described the product in PRODUCT.md (who the user is, how they work, accessibility requirements) and assembled DESIGN.md with color tokens and typography.
- A Claude-based audit checked security twice. The repeat audit passed with no critical or high-severity issues.

#### Results

- Instructions, links and calculators are in one place, so newcomers get up to speed faster.
- Statuses of shared queues update automatically, and nobody maintains them by hand any more.
- Colleagues keep the tool open for the whole shift.

#### Facts

- Users: **KYC and Payment agents of an online operator** (Source: `PRODUCT.md`)
- Versions: **v1: React + Fastify on a VPS; v2: Apps Script + Worker** (Source: `two private repositories`)
- v2 commits with Claude: **15 of 18** (Source: `git log, 2026-12-04`)
- Security audit: **Passed: no critical or high-severity issues** (Source: `repeat code audit`)
- Period: **since 2025-11** (Source: `GitHub`)

#### How the second version of the tool is built

- KYC / Payment agent → Web app (pastes data from the CRM)
- Administrator → Web app (access, messages)
- Web app → Apps Script (server calls)
- Browser plugins → Apps Script (requests with a token)
- Apps Script → PropertiesService (reads and writes)
- Apps Script → Cloudflare Worker (queue actions)
- Desktop queue monitor → Apps Script (queue state)

#### ERD: 6 tables of the first version (MySQL)

Six of the 29 tables in the first version. The database has no users table: a person is identified by the Google ID in `user_id`, and the allowlist by email. The schema declares no foreign keys, so the code keeps the links. `user_id` is unique in the subscriptions table, which puts it in the centre.

- refresh_tokens: id (PK), token_id (UQ), user_id, email, expires_at, revoked, created_at
- allowlist_emails: id (PK), email (UQ), role, domain_role, last_seen_at, created_at; 2 more fields
- user_legal_acceptances: id (PK), user_id, document_type, version, accepted_at, ip_address
- user_subscriptions: id (PK), user_id (UQ), email, plan, payment_code (UQ), pro_expires_at, trial_used, trial_expires_at, created_at; 2 more fields
- subscription_audit_log: id (PK), user_id, action, old_plan, new_plan, old_expires_at, new_expires_at, performed_by, created_at; 3 more fields
- user_notes: id (PK), user_id (UQ), content, version, updated_at; 1 more field
- rt.email [0..N] → allow.email [0..1] (link kept only in code)
- rt.user_id [0..N] → subs.user_id [0..1] (link kept only in code)
- legal.user_id [0..N] → subs.user_id [0..1] (link kept only in code)
- audit.user_id [0..N] → subs.user_id [0..1] (link kept only in code)
- notes.user_id [0..1] → subs.user_id [0..1] (link kept only in code)

#### Sequence diagram: the shared Postpone counter

An agent and the desktop monitor change the same counter. Every change runs under one LockService lock, so two presses at the same moment never overwrite each other. The log keeps the last 30 actions.

- 1. Agent → Apps Script: changePostponeCount(+1)
- 2. Apps Script → Apps Script: check access and the ±1 step
- 3. Apps Script → LockService: waitLock(500 ms)
- 4. Apps Script → PropertiesService: read and write the counter
- 5. Apps Script → PropertiesService: log entry (last 30 kept)
- 6. Apps Script → LockService: releaseLock()
- 7. Apps Script → Agent: new counter state
- 8. Apps Script → Agent: error message
- 9. Agent → Apps Script: getPostponeState()
- 10. Apps Script → Agent: current state, no lock
- 11. Desktop monitor → Cloudflare Worker: POST {token, action: after_pay}
- 12. Cloudflare Worker → Apps Script: doPost
- 13. Apps Script → Apps Script: check the token
- 14. Apps Script → LockService: waitLock(500 ms)
- 15. Apps Script → PropertiesService: counter +1 and a log entry
- 16. Apps Script → Cloudflare Worker: result
- 17. Cloudflare Worker → Desktop monitor: result
- alt 4–8: [lock acquired] / [no lock within 500 ms]
- loop 9–10: [every second]

#### Activity diagram: sign-in and terms of use

The tool opens for people on the allowlist who accepted the current edition of the terms. An acceptance is stored with the version, the time and a SHA-256 of the terms text. The decline button stores nothing.

- Start → Opens the tool
- Opens the tool → Email on the allowlist?
- Email on the allowlist? no → No access page
- Email on the allowlist? yes → Email on the blocklist?
- Email on the blocklist? yes → Maintenance page
- Email on the blocklist? no → Current edition accepted?
- Current edition accepted? yes → The tool opens
- Current edition accepted? no → Show the terms page
- Show the terms page → Reads the terms, ticks 4 boxes
- Reads the terms, ticks 4 boxes → Presses Accept?
- Presses Accept? no → Declined, nothing stored
- Presses Accept? yes → acceptTerms: version and boxes
- acceptTerms: version and boxes → Current version and all boxes ticked?
- Current version and all boxes ticked? no → Error: reload the page
- Current version and all boxes ticked? yes → Under the user lock, store the acceptance: version, time, SHA-256
- Under the user lock, store the acceptance: version, time, SHA-256 → The tool opens

#### Evidence

The code is private, so I show the interface with demo data, the code structure and the work history. The name and internal data on the screenshots are covered. The git history of the second version starts on 2026-11-13, although the Apps Script project itself was created in April 2026.

**Screenshots**

- Main screen: templates, queue, profile checks (demo data)
- Dark theme on a laptop
- Settings: role, appearance, notifications
- Mobile version

**Codebase graph**

- Second version of the tool: 33 files, 338 nodes, 615 links, 21 groups, Built from commit 4309057 (2026-12-04)

Code structure that graphify built from the AST: a dot is a function, class or module, a colour is a group of related code. Labels removed.

**Commit activity**

- Commits per week: 18 commits over 4 weeks, 2026-11-09 – 2026-11-30

**Code excerpt**

Card number field: only the first and last 4 digits reach the state

```javascript
function updateState(value) {
  var raw = String(value || '').replace(/\|/g, '');
  var digits;
  if (stateKey === 'card') {
    digits = raw.replace(/\D/g, '');
    if (digits.length > 8) {
      digits = digits.slice(0, 4) + digits.slice(-4);
    }
  } else {
    digits = vpProcessDigitInput(raw);
  }
  input.value = vpFormatDisplayValue(digits);
  ciState[stateKey] = digits;
  ciScheduleUpdate();
}
```

Unchanged excerpt from the client side of the tool.

#### Technical details of the first version

- Frontend: React 19, React Router, Zustand, Framer Motion, Vite.
- Backend: Fastify 5 with helmet, CORS, compress, cookie, JWT, OAuth2 and WebSocket; MySQL through knex; Redis for cache and counters.
- Deployment: a VPS with pm2 and nginx, and a stage → prod promotion script.

#### Technical details of the second version

- Google Apps Script without a bundler, user settings in PropertiesService, no Google Sheets.
- A Cloudflare Worker as the API for queue automation; the desktop monitor gets access with a token.
- 4 test files, design specifications in the repository.

### CRM queue monitor, Telegram bot and license server

*A Windows program watches the CRM queues of an iGaming operator and sends alerts to Telegram. It proposes repetitive actions, and a person confirms them. A Cloudflare server issues browser tools under licenses.*

**Period:** 2026-08 — present  **My role:** Task definition, architecture, safety rules for the agents, testing.  **Status:** Working version  **Stack:** Python, Playwright, Telegram Bot API, Telegram Mini App, Cloudflare Workers, D1, KV, Durable Objects, TypeScript, Inno Setup, Vitest

#### Problem

- An agent watches 3–4 CRM queues at once: service desk requests, deferred payments, call center threads, rejections. Keeping all the tabs in view is impossible.
- Some actions in a queue are the same every time and take up time.

#### What I built

- A background monitor for Windows (Python and Playwright) checks each queue every 30–60 seconds and sends alerts to Telegram.
- A Telegram bot with a Mini App for settings and the commands /settings, /link, /pause, /resume.
- Semi-automatic actions in the payment queue: the bot proposes an action, a person confirms it with a Telegram button. A set of checks runs before every action, and an entry goes into a state log after it, so nothing is processed twice.
- An Inno Setup installer with a tray icon, protection against a second launch, and updates verified by SHA-256.
- License server: a Cloudflare Worker with key activation, licenses, quotas and an admin panel. It assembles a separate set of browser scripts for each user.
- New features reach users in real time through a Durable Object, without polling the server.

#### How AI did the work

- AGENTS.md holds the mandatory rules for AI: security, architecture, file conventions, update channels. CLAUDE.md in the license server sets gates: nothing goes to production without my permission.
- The agents find their way around the code through an MCP index of the codebase with 1,305 functions.
- Commits with Claude: 36 of 43 in the license server and 30 of 46 in the monitor. Security audit findings were fixed in separate commits.

#### Results

- Alerts arrive in Telegram, so the agent does not need to keep refreshing CRM pages.
- Repetitive actions in the payment queue pass checks and go into a log, and a person makes the decision.
- New features reach users without reinstalling.

#### Facts

- License-server commits with Claude: **36 of 43** (Source: `git log`)
- Monitor commits with Claude: **30 of 46** (Source: `gh api`)
- Queue check interval: **30–60 seconds** (Source: `monitor configuration`)
- Action confirmation: **by a person, with a Telegram button** (Source: `AGENTS.md, monitor code`)
- Period: **since 2026-08-03** (Source: `first run, monitor log`)

#### How the monitor, the bot and the license server work together

- Admin panel → License Worker (keys, features)
- Agent's Telegram → Worker: Telegram bot (commands, confirmations)
- License Worker → Browser scripts (scripts by license)
- Durable Object LiveHub → Browser scripts (live updates)
- Queue monitor → CRM queues (check every 30–60 s)
- Browser scripts → CRM queues (run on the page)
- Queue monitor → Worker: Telegram bot (queue events)
- Worker: Telegram bot → Agent's Telegram (alerts)

#### ERD: the license server (Cloudflare D1)

A license is a row in `users` with a key hash and a device limit, and every activated browser has its own row in `devices`. The tool code sits in D1 as parts (`release_parts`) and as ready encrypted bundles (`release_bundles`).

- events: id (PK), user_id, device_id, type, meta, ts
- device_activity: device_id (PK), bucket (PK), net (PK), user_id, first_at, last_at; 4 more fields
- release_parts: version (PK), name (PK), code
- release_bundles: version (PK), variant (PK), sha256, bundle
- devices: id (PK), user_id (FK), token_hash (UQ), version, last_seen, revoked_at; 5 more fields
- day_offs: id (PK), user_id (FK), month, slot, planned_on, taken_on, device_id; UNIQUE (user_id, month, slot), 2 more
- releases: version (PK), sha256, parts, is_active, published_at; 4 more fields
- users: id (PK), name, key_hash (UQ), status, max_devices, flags; 7 more fields
- events.device_id [0..N] → devices.id [0..1] (link kept only in code)
- act.device_id [0..N] → devices.id [0..1] (link kept only in code)
- parts.version [0..N] → releases.version [0..1] (link kept only in code)
- bundles.version [0..N] → releases.version [0..1] (link kept only in code)
- devices.user_id [0..N] → users.id [1]
- dayoffs.user_id [0..N] → users.id [1]

#### Sequence diagram: confirming a payment in Telegram

The question goes to Telegram, the request's state goes to a file, and the monitor moves on. It collects the decision from the Worker on the next cycle. Nothing is paid until someone presses a button, and after 13 minutes without an answer the request goes back to a person.

- 1. Queue monitor → CRM page: open postponed payments (once a minute)
- 2. CRM page → Queue monitor: queue rows
- 3. Queue monitor → State files: read the request log
- 4. Queue monitor → Queue monitor: pick the request with the smallest timer
- 5. Queue monitor → CRM page: profile and row checks
- 6. Queue monitor → Cloudflare Worker: /api/ask: question with buttons
- 7. Cloudflare Worker → Cloudflare Worker: KV: decision = pending
- 8. Cloudflare Worker → Telegram: message with buttons
- 9. Queue monitor → State files: status = awaiting_confirm
- 10. Agent → Telegram: presses a button
- 11. Telegram → Cloudflare Worker: webhook callback
- 12. Cloudflare Worker → Cloudflare Worker: check access, store the answer
- 13. Queue monitor → Cloudflare Worker: /api/decision (next cycle)
- 14. Cloudflare Worker → Queue monitor: yes / no / pending
- 15. Queue monitor → CRM page: re-check the row, change the payment status
- 16. Queue monitor → State files: status = paid
- 17. Queue monitor → Cloudflare Worker: payment notice
- 18. Queue monitor → State files: status = declined
- 19. Queue monitor → Cloudflare Worker: decline notice
- 20. Queue monitor → Cloudflare Worker: "No answer" with Retry / Close buttons
- 21. Queue monitor → State files: status = needs_attention
- alt 15–21: [yes] / [no] / [13 min, no answer]

#### Activity diagram: license activation and launch

The device limit is checked in the same SQL statement that inserts the new device, so two activations at once cannot exceed it. The Worker builds the bundle for each feature set once and keeps it in D1.

- Start → Device token saved?
- Device token saved? no → The agent enters the key
- Device token saved? yes → Check the device token
- The agent enters the key → Find the key by its hash
- Find the key by its hash → Key found and active?
- Key found and active? no → Banner with the reason
- Key found and active? yes → INSERT: fewer devices than the limit?
- INSERT: fewer devices than the limit? no → Banner: device limit
- INSERT: fewer devices than the limit? yes → Store the device, issue a token
- Store the device, issue a token token saved → Check the device token
- Check the device token → Device and key active?
- Device and key active? no → Banner: access closed
- Device and key active? yes → Bundle for this feature set exists?
- Bundle for this feature set exists? no → Build from parts, encrypt and store in D1 (cipher AES-GCM)
- Bundle for this feature set exists? yes → Issue a 15-minute session and the bundle hash
- Build from parts, encrypt and store in D1 (cipher AES-GCM) → Issue a 15-minute session and the bundle hash
- Issue a 15-minute session and the bundle hash → Download the bundle if the hash is new; decrypt and run it
- Download the bundle if the hash is new; decrypt and run it → The tools run

#### Evidence

The code is private, so I show the structure of the monitor and the license server, the work history and a short code excerpt. The monitor's git history starts on 2026-11-13: before that, from August 2026, the program was developed without git.

**Codebase graph**

- Queue monitor: 135 files, 3,758 nodes, 10,964 links, 126 groups, Built from commit 6371eec (2026-12-04)
- License server: 74 files, 1,145 nodes, 2,799 links, 51 groups, Built from commit e82edf1 (2026-12-04)

Code structure that graphify built from the AST: a dot is a function, class or module, a colour is a group of related code. Labels removed.

**Commit activity**

- Commits per week: 85 commits over 5 weeks, 2026-11-02 – 2026-11-30

**Code excerpt**

Atomic state write: a temporary file first, then a replace

```python
def atomic_json_write(path: Path, data: Any) -> None:
    """Write JSON data atomically using .tmp + replace() pattern.

    This prevents corruption when multiple threads/processes write to the
    same JSON state file.
    """
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(
        dir=str(path.parent),
        prefix=f".{path.name}.",
        suffix=".tmp"
    )
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        Path(tmp_path).replace(path)
    except Exception:
        Path(tmp_path).unlink(missing_ok=True)
        raise
```

The monitors save their filters and lists of tracked requests this way, so a crash mid-write cannot corrupt the file.

#### Tests and security

- License server: Vitest with @cloudflare/vitest-plugin for the Worker, jsdom for the client, a local e2e script.
- Secrets only in Worker environment variables; the script bundle is obfuscated; installer updates are verified by hash.

### An autonomous trading system with risk control

*A Binance futures bot collects market data and news, makes decisions with an ensemble of models and passes every order through RiskGate. It runs in test modes, with no real funds. 5,993 automated tests pass in CI.*

**Period:** 2026-03 — present  **My role:** Task definition, plan with phases and gates, risk rules, acceptance of every phase.  **Status:** Test modes: dry run and testnet  **Stack:** Python 3.11, FastAPI, Claude API, LightGBM, PyTorch, Binance API, Telegram, React, Docker, PM2, GitHub Actions

#### Problem

- I needed a system that trades by rules and that I can trust: every decision is explained, and risk is limited before an order goes to the exchange.

#### What I built

- A decision pipeline: market data over WebSocket, features, market regime, a calibrated ensemble of forecasts, strategy choice, position sizing, execution.
- RiskGate: limits can only reduce or reject an order, and if data is missing, the order is rejected. Isolated margin, liquidation buffer, daily CVaR, a ban on martingale.
- News analysis through the Claude API gives a qualitative market sentiment score. Urgent news has a fast path through Haiku.
- Stop-loss and take-profit sit on the exchange itself. After a connection drop, the bot blocks new entries, reconciles positions and backfills missed candles.
- An exchange simulator with a margin and liquidation model. I checked the formula against testnet: 15 of 15 cases within ±0.1 %.
- A backtester with walk-forward and overfitting corrections (DSR, PBO), offline RL, a Telegram bot and a local dashboard.

#### How AI did the work

- 202 of 242 commits were written together with Claude. Every phase of the plan has a gate: tests, linter, review.
- An audit on 2026-09-15 showed that many modules from the architecture diagrams were missing from git: the agents had described the target state as if it were done. After that, CONTEXT.md got a section called "Actual state: read first", and the modules were rebuilt phase by phase with tests.
- CONTEXT.md records the actual state of the architecture, and 91 changelog files explain each change.
- Opus does the integration review. On every push, GitHub Actions runs the tests, the gitleaks secret check and the Docker build.

#### Results

- 5,993 tests pass in CI (run of 2026-12-04). In September 2026 there were 971.
- The bot runs in safe modes. Live trading is disabled by policy until the later gates of the plan pass.

#### Facts

- Tests in CI: **5,993 passed, 23 skipped** (Source: `GitHub Actions, 2026-12-04`)
- Commits: **242, of which 202 with Claude** (Source: `gh api, Co-Authored-By`)
- Python files: **446, of which 174 are tests** (Source: `repository tree`)
- Changelog files: **91** (Source: `repository tree`)
- Liquidation model vs testnet: **15 of 15 within ±0.1 %** (Source: `CONTEXT.md, 2026-11-20`)

#### The decision path in the trading system from data to order

- Binance WebSocket → Features and market regime (candles)
- News → Claude API (news texts)
- Features and market regime → Forecast ensemble (features)
- Claude API → Forecast ensemble (sentiment signal)
- Forecast ensemble → RiskGate (candidate order)
- RiskGate → Orders, SL/TP on the exchange (allowed or reduced)
- RiskGate → Telegram and dashboard (decisions and rejections)

#### Evidence

The code is private, so I show the code structure, the work history, a code excerpt and the output of the latest test run. The git history was cleaned in September 2026, so commits show from then on, while the first version of the system dates from March 2026.

**Codebase graph**

- Trading system: 487 files, 15,756 nodes, 48,372 links, 387 groups, Built from commit 396f055 (2026-12-04)

Code structure that graphify built from the AST: a dot is a function, class or module, a colour is a group of related code. Labels removed.

**Commit activity**

- Commits per week: 242 commits over 13 weeks, 2026-09-07 – 2026-11-30

**Code excerpt**

Order fingerprint and the signed RiskGate approval

```python
def order_fingerprint(symbol, side, order_type, quantity, price, *,
                      stop_price=0.0, reduce_only=False, close_position=False) -> str:
    side_value = side.value if isinstance(side, Side) else str(side)
    type_value = order_type.value if isinstance(order_type, BinanceOrderType) else str(order_type)
    payload = f"{symbol.upper()}|{side_value}|{type_value}|{quantity:.8f}|{price:.8f}"
    if stop_price or reduce_only or close_position:
        payload += (
            f"|sp={float(stop_price):.8f}"
            f"|ro={int(bool(reduce_only))}|cp={int(bool(close_position))}"
        )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()

def _sign(fingerprint: str, issued_at: float, secret: bytes) -> str:
    """HMAC-SHA256 підпис відбитка та часу видачі."""
    message = f"{fingerprint}|{issued_at:.6f}".encode("utf-8")
    return hmac.new(secret, message, hashlib.sha256).hexdigest()

def verify_gate_token(decision, spec, *, ttl_seconds=DEFAULT_TOKEN_TTL_SECONDS, secret=None, now=None):
    if decision is None:
        raise RiskGateBypassError("order submitted without RiskGate decision")
    if not decision.approved:
        raise RiskGateBypassError(f"order rejected by RiskGate: {', '.join(decision.reasons)}")
    ...
```

Shortened. The exchange client checks the approval before every order, so an order cannot be swapped after the check.

**Latest test run**

`5993 passed, 23 skipped, 5 deselected, 4 warnings in 1289.09s (0:21:29)` (Source: `GitHub Actions, 2026-12-04`)

Latest CI test run

#### What the tests check

- Mutation and property tests for RiskGate.
- Parity of the outcome engine with the exchange simulator on 10,000 random scenarios.
- Behavior when the internet drops and when the connection is restored.

### Offline accounting for a military unit

*Two programs for a laptop without internet: an invoice generator that reads SAP exports, and local accounting for fuels and lubricants with an encrypted database.*

**Period:** 2026-11 — present  **My role:** Gathering requirements with the user, task definition, testing on real files, delivery.  **Status:** Handed over to the user  **Stack:** Python 3.13 (embedded), FastAPI, Vue, SQLite3 Multiple Ciphers, Excel (.xlsm), pytest

#### Problem

- A records clerk filled in invoices and monthly reports by hand from SAP exports. The laptop has no internet, and the data is sensitive.

#### What I built

- The invoice generator reads SAP exports and builds .xlsm files with formulas that open correctly in MS Excel.
- A local web app for fuels and lubricants accounting (FastAPI and Vue on 127.0.0.1): balances, movements, monthly reports as printable Excel forms.
- The SQLite database is encrypted with SQLite3 Multiple Ciphers (AES).
- Embedded Python and a .bat launcher: nothing needs to be installed, and the programs make no internet requests.
- In-place updates with a backup copy of the data.

#### How AI did the work

- 41 of 49 commits were written together with Claude. A codebase knowledge graph (graphify) helps the agents find their way around the project.
- Errors found on the user's real files are fixed in separate commits.

#### Results

- Invoices and monthly reports are no longer filled in by hand.
- The programs run on a machine without internet, and the data stays encrypted on the machine.

#### Facts

- Commits: **49, of which 41 with Claude** (Source: `gh api`)
- Environment: **embedded Python 3.13, no installation** (Source: `README`)
- Database encryption: **SQLite3 Multiple Ciphers, AES** (Source: `README`)
- Network: **no internet requests** (Source: `README`)
- Period: **since 2026-11-23** (Source: `project files`)

#### Data flow in the offline accounting tool

- SAP export → Invoice generator (export file)
- SAP export → Fuels and lubricants accounting (movements)
- Invoice generator → Invoices .xlsm (formulas)
- Fuels and lubricants accounting → Encrypted SQLite (balances, movements)
- Encrypted SQLite → Monthly reports (report for the month)

#### ERD: fuel and lubricants accounting (SQLite)

Eight main tables out of 26. Every movement of fuel or oil is a row in `pmm_movements`, and balances and reports are computed from that ledger. Quantities are stored as integers, in millilitres and grams.

- import_batches: id (PK), kind, file_name, file_sha256, imported_at; UNIQUE (kind, file_sha256), 2 more
- pmm_waybills: id (PK), number, sheet_type, date_from, date_to, meter_start_milli, meter_end_milli; 4 more fields
- pmm_documents: id (PK), doc_type, operation, number, doc_date, unit_id (FK), import_batch_id (FK), created_at; 11 more fields
- pmm_movements: id (PK), document_id (FK), op_date, unit_id (FK), vehicle_id (FK), nomenclature_id (FK), kind, litres_milli, kg_milli, waybill_id (FK); 5 more fields
- pmm_reports: id (PK), unit_id (FK), number, date_from, date_to, doc_date, file_name; 10 more fields
- units: id (PK), short_name, name_key (UQ), is_own, is_active; 6 more fields
- vehicles: id (PK), model, number, number_key (UQ), kind; 4 more fields
- nomenclature: id (PK), name, name_key (UQ), category, measure, density; 3 more fields
- docs.import_batch_id [0..N] → batches.id [0..1]
- moves.waybill_id [0..N] → waybills.id [0..1]
- moves.document_id [0..N] → docs.id [1]
- docs.unit_id [0..N] → units.id [1]
- moves.unit_id [0..N] → units.id [1]
- moves.vehicle_id [0..N] → vehicles.id [0..1]
- moves.nomenclature_id [0..N] → nom.id [1]
- reports.unit_id [0..N] → units.id [1]

#### Sequence diagram: a report from saving to the file

The server listens only on 127.0.0.1 and refuses requests from other sites. Without a password sign-in only the sign-in requests work. The Excel file is written to a temporary copy first and then replaces the old one in one step.

- 1. Clerk → Browser: report dates and texts
- 2. Browser → FastAPI: POST /api/pmm/reports
- 3. FastAPI → FastAPI: Host and origin, session, Pydantic
- 4. FastAPI → SQLite: BEGIN IMMEDIATE, INSERT pmm_reports and audit_log
- 5. FastAPI → Browser: {id}
- 6. Browser → FastAPI: GET …/preview
- 7. FastAPI → Calculation and Excel: build_report_data
- 8. Calculation and Excel → SQLite: SELECT pmm_movements up to date_to
- 9. Calculation and Excel → Calculation and Excel: balances and warnings
- 10. Calculation and Excel → FastAPI: report rows
- 11. FastAPI → Browser: JSON for the preview
- 12. Clerk → Browser: "Build Excel"
- 13. Browser → FastAPI: POST …/xlsx
- 14. FastAPI → Calculation and Excel: fill the form: own template or built-in
- 15. Calculation and Excel → Reports folder: temporary file, then os.replace
- 16. FastAPI → SQLite: UPDATE pmm_reports.file_name
- 17. FastAPI → Browser: file name, warnings
- 18. FastAPI → Browser: 409: the file is open in Excel
- 19. Clerk → Browser: "Download"
- 20. Browser → FastAPI: GET …/download
- 21. FastAPI → FastAPI: is the file in the reports folder?
- 22. FastAPI → Browser: FileResponse (.xlsx)
- alt 15–18: [file written] / [file open in Excel]

#### Activity diagram: the waybill generator

Doubtful data in a waybill (different dates or warehouses in one document, an empty date, an unknown material) does not stop the run: the program lists it as warnings in the summary. Only a missing Python, missing input files or an export without document numbers stop it.

- Start → Drops the files onto the .bat
- Drops the files onto the .bat → Python and libraries present?
- Python and libraries present? no → Hint on what to install
- Python and libraries present? yes → Template and export found?
- Template and export found? no → Message on what is missing
- Template and export found? yes → Read the "Тех2" lookup and the export rows
- Read the "Тех2" lookup and the export rows → Rows with a document number?
- Rows with a document number? no → Error: not an export
- Rows with a document number? yes → One waybill per document number
- One waybill per document number → Copy the template sheet, fill the header and goods
- Copy the template sheet, fill the header and goods → More waybills?
- More waybills? yes → Copy the template sheet, fill the header and goods
- More waybills? no → Save "Накладні <date>.xlsm" without overwriting an old file
- Save "Накладні <date>.xlsm" without overwriting an old file → File written?
- File written? no → Close the file in Excel and run again
- File written? yes → Reviews the summary and warnings
- Reviews the summary and warnings → Waybills in the "Накладні" folder

#### Evidence

The code is private and the user's data is sensitive, so I show only the code structure and the work history.

**Codebase graph**

- Offline accounting: 254 files, 6,197 nodes, 20,336 links, 169 groups, Built from commit 30369b4 (2026-12-04)

Code structure that graphify built from the AST: a dot is a function, class or module, a colour is a group of related code. Labels removed.

**Commit activity**

- Commits per week: 50 commits over 2 weeks, 2026-11-23 – 2026-11-30

### AI content: a character brand from idea to publication

*A pipeline for an original anime character: content plan, prompts, generation in ComfyUI, a custom LoRA for recognizability, upscaling to 4K, packaging and publishing.*

**Period:** 2026-10 — present  **My role:** Character and brand concept, model selection, picking results, pipeline setup.  **Status:** Launched 2026-11-24  **Stack:** ComfyUI, Krea 2, SDXL, Flux, IP-Adapter / FaceID, WAN 2.1 / 2.2, SAM3, LoRA, RunPod, Python, Gemini

#### Problem

- For people to recognise the character, it has to look the same across hundreds of images. Posts have to go out on a fixed schedule.

#### What I built

- Content plan: 43 weekly and monthly plans.
- A custom character LoRA: a dataset of 49 captioned images, 40 epochs, trained on RunPod.
- Generation in ComfyUI on a remote GPU, then refinement (inpaint) and upscaling to 4K.
- Python scripts package a release: sizes for each platform, duplicate checks, metadata.
- Brand guide: the character's voice, banners and avatars for each platform.
- Video experiments: replacing a character in real footage (WAN SCAIL-2 and SAM3 masks) and short clips from a single photo (Wan 2.2, Gemini).

#### How AI did the work

- Model roles are set out in AGENTS.md: Opus handles strategy and approves visual concepts, Sonnet writes prompts and texts in the character's voice, Haiku keeps metadata, the image registry and format checks.
- ComfyUI workflows in API format (SDXL, FaceID, image-to-video, video stitching) with an estimate of what a laptop can handle and what needs to go to a GPU.

#### Results

- A series of finished 4K images in which the character is easy to recognize.
- Posts following the content plan started on 2026-11-24.

#### Facts

- LoRA dataset: **49 images, 40 epochs** (Source: `folder 4_lora`)
- Content plans: **43** (Source: `folder 2_content-plan`)
- Pipeline scripts: **8+** (Source: `Python and shell in the project`)
- Launch: **2026-11-24** (Source: `project strategy`)

#### The AI content pipeline from plan to publication

- Content plan → Prompts in the character's voice (storylines)
- Dataset of 49 images → Character LoRA (training)
- Prompts in the character's voice → ComfyUI on a remote GPU (prompts)
- Character LoRA → ComfyUI on a remote GPU (recognizability)
- ComfyUI on a remote GPU → Inpaint, 4K upscale, selection (candidates)
- Inpaint, 4K upscale, selection → Packaging and publishing (selected 4K images)

### KYC application register on n8n (demo)

*A demo workflow on self-hosted n8n: an application form, rule checks, a register in Google Sheets, Telegram alerts and a daily digest. The data is made up, and the workflow has never handled real customers.*

**Period:** 2026-12  **My role:** Choice of scenario, accounts and the Google and Telegram connections.  **Status:** Demo on made-up data  **Stack:** n8n (self-hosted), Google Sheets API, Telegram Bot API, OAuth2, Python, Claude

#### Problem

- In KYC, applications should land in one register. Clear rejections should be filtered out at once, doubtful cases should go to a person, and an application waiting longer than a day for a decision must not get lost. Here that process is built on the n8n low-code platform.

#### What I built

- An n8n application form: customer details, the document, source of funds and an optional scan. After submitting, the applicant sees the application number and status.
- Six rules written as n8n expressions. An applicant under 18 or an expired document gives `rejected`. A country on the demo high-risk list, document type Other, source of funds Other or a missing scan gives `needs_review`; every other application gets `approved`.
- A register in Google Sheets over OAuth2: one row per application with its status and reasons.
- Telegram alerts for rejections and applications that need review, with a link to the decision form.
- A reviewer form finds the row by `application_id` and records the decision, a comment and the time.
- A daily digest on weekdays at 09:00 Kyiv time: one message listing applications that have waited longer than 24 hours.

#### How AI did the work

- The workflow was built with the help of Claude. Claude wrote a Python script that generates the workflow JSON, set up the Google Cloud project and ran the tests in my browser. I created the n8n account, the Telegram bot and the credentials in n8n myself.

#### Results

- Four made-up applications went through the form: one `approved`, one `rejected`, two `needs_review`. Statuses and reasons matched the rules.
- A decision from the reviewer form updated the row in the sheet, and the digest sent one message with a two-day-old application.
- All 7 runs in the n8n execution log succeeded. The workflow is exported to JSON without credentials.

#### Facts

- Workflow nodes: **21 plus 3 notes** (Source: `n8n workflow export`)
- Test applications: **4 through the form, 1 for the digest** (Source: `Google Sheets, n8n log`)
- Successful runs: **7 of 7** (Source: `n8n execution log, 2026-12-10`)
- Deployment: **local, n8n Community Edition 2.50** (Source: `start script`)

#### Three workflow branches: intake, reviewer decision, daily digest. Every alert goes through one Telegram node

- Application form → 6 rules and status (application)
- Decision form → Find row by number (decision)
- Schedule, weekdays 09:00 → Applications older than a day
- 6 rules and status → Google Sheets (new row)
- 6 rules and status → Telegram bot
- Find row by number → Google Sheets (update)
- Find row by number → Telegram bot
- Google Sheets → Applications older than a day
- Applications older than a day → Telegram bot

#### Activity diagram: from application to decision

The intake and reviewer branches. In the workflow one Switch node with three outputs routes by status; here it is drawn as two checks in a row. The digest runs separately, on a schedule.

- Start → Fills in the form, optional scan
- Fills in the form, optional scan → Clean the fields, assign an application number
- Clean the fields, assign an application number → Check 6 rules, set status and reasons
- Check 6 rules, set status and reasons → Append a row to Google Sheets
- Append a row to Google Sheets → Sees the number and status
- Append a row to Google Sheets → Status approved?
- Status approved? yes → No alert
- Status approved? no → Telegram alert with the reasons
- Telegram alert with the reasons → Status needs_review?
- Status needs_review? yes → Reviews the application, fills in the decision form
- Status needs_review? no → Rejection in the register
- Reviews the application, fills in the decision form → Find the row by application_id, write decision, comment and time
- Find the row by application_id, write decision, comment and time → Confirmation in Telegram
- Confirmation in Telegram → Decision in the register

#### Demo limits

- The workflow runs on a local n8n and has never been used with real customers.
- Scans are not stored: the workflow only records whether a file was attached.
- The reviewer form has no password, and the Google app is in Testing mode, so the Google connection has to be renewed every 7 days.

## Other projects

### Mobile puzzle game on Unity

*An Android puzzle game on Unity 6: arrows reveal a hidden pixel picture.*

**Period:** 2026-09 — present  **Status:** Preparing for a closed test on Google Play  **Stack:** Unity 6, C#, Firebase, AdMob / UMP, Play Games, Remote Config

The solver guarantees that no level has a dead end. The game has a level generator, a difficulty curve, encrypted saves and an architecture with separate layers and DI. Opus wrote the specifications and algorithms, Sonnet wrote the interface and editor tools, and Haiku handled translations and JSON. Nine Claude branches worked in parallel in git worktrees. As of 2026-10-20, 294 of 294 EditMode tests passed.

### Air-threat monitoring and alert forecast

*A private system that watches air threats and estimates the probability of an air-raid alert in Kyiv.*

**Period:** 2026-12 — present  **Status:** In development  **Stack:** Python, Telethon, aiogram, SQLite, NumPy

It collects data from public sources and 7 Telegram channels, parses the messages with rules and no LLM, and merges them into tracks. From these it estimates the probability that an alert will start in Kyiv within 15, 30, 60 or 120 minutes. The forecast parameters are fitted to the history of alerts, and each issued forecast is later checked against what happened. The forecast is still experimental, so its push notifications are off. The Telegram bot is available only to its owner. The python-reviewer agent checked every phase, and security-reviewer also checked the Telegram session, the secrets and access to the bot. A web map and a LightGBM model are still only planned.

### Ukrainian game localizations

*Fan translations of games into Ukrainian, made with AI, and the tools behind them.*

**Period:** 2026-07 — 2026-09  **Status:** Patch 1.0 released; second game in progress  **Stack:** Python, ChoiceScript, Unity assets, TextMeshPro

I translated with AI, then edited and checked the result. A text game on Steam: a full 1.0 patch (17 scene files, interface, language choice at start-up) with an installer, backup and uninstall. For a detective game on Unity 5.6 there is a pipeline for its binary assets: a table of 14,677 rows, a glossary of 317 terms, a check of 88 fonts for Cyrillic support, and scripts for extracting and inserting text.

## Skills

- **AI-assisted development**: Claude Code, Cursor, Codex, Gemini, Continue, Cline, AI pair programming
- **LLM & AI agents**: Claude API, Anthropic SDK, LLM integration, Prompt engineering, AI agents, Multi-agent orchestration, MCP servers, Claude Code hooks
- **Process automation & integrations**: Business process automation, Google Apps Script, Google Sheets, Excel, Telegram Bot API, Telegram Mini Apps, Playwright, Tampermonkey, Google OAuth, REST API, Webhooks
- **Backend & data**: Python, FastAPI, JavaScript, TypeScript, Node.js, Fastify, React, Vue, MySQL, Redis, SQLite
- **Cloud & DevOps**: Cloudflare Workers, Cloudflare D1, Cloudflare KV, Durable Objects, Docker, PM2, nginx, Linux, VPS, Git, GitHub Actions, gitleaks
- **Testing & quality**: pytest, Vitest, Unity Test Framework, Code review, Security audit
- **Generative AI media**: ComfyUI, Stable Diffusion XL, Flux, LoRA training, RunPod, Gemini
- **Compliance domain**: KYC, CDD, GDPR, Document verification, Fraud monitoring, iGaming

### AI for development

- **Claude Code**: main tool: subagents, hooks, skills, worktrees
- **Cursor**: first version of the work tool
- **Codex, Gemini, Continue, Cline**: used

### Agents and orchestration

- **Opus, Sonnet, Haiku**: task split by cost and difficulty
- **CLAUDE.md, AGENTS.md**: rules and context for agents in every project
- **MCP servers**: Desktop Commander, Firebase, Unity, Chrome DevTools, Google Workspace, codebase index
- **Claude Code hooks**: my own model-control hook

### LLMs in products

- **Claude API (Anthropic SDK)**: news analysis in the trading system
- **Prompt engineering**: prompts for generation, instructions and texts in a character's voice

### Automation and integrations

- **Google Apps Script, Google Sheets, Excel**: work tools and reports
- **Telegram Bot API, Mini Apps**: alerts, settings, action confirmations
- **Playwright, Tampermonkey**: browser automation
- **Google OAuth, REST API, webhooks**: authorization and integrations
- **n8n (self-hosted)**: demo workflow: forms, Google Sheets, Telegram

### Backend, data, infrastructure

- **Python (FastAPI), Node.js (Fastify), TypeScript, React, Vue**: through AI assistants
- **MySQL, Redis, SQLite**: including encrypted SQLite
- **Cloudflare Workers, D1, KV, Durable Objects**: API, licenses, real-time
- **Docker, PM2, nginx, Linux (Ubuntu), VPS**: deployment and stage/prod
- **Git, GitHub Actions, gitleaks, pytest, Vitest**: CI, secret checks, tests

### Generative media

- **ComfyUI, SDXL, Flux, Krea 2**: images
- **IP-Adapter / FaceID, LoRA, SAM3**: character recognizability, masks
- **WAN, Gemini**: video
- **RunPod**: remote GPU for generation and training

### Domain knowledge

- **KYC, CDD, GDPR**: 2.5+ years in iGaming
- **Document authenticity checks, fraud monitoring**: KYCAID

## Experience

### KYC Specialist, Native Apps (iGaming)

*02/2024 — present*

- I check passports, proof of address, statements and receipts for authenticity and signs of forgery.
- I process requests within a 5-minute SLA, usually within 2 minutes, and escalate suspicious cases (KYCAID).
- I built the department's internal tool (case study above): real-time counters, links, calculators. Newcomers adapt faster, and statuses are no longer updated by hand.
- I reworked Excel reports and tracking tables with AI, which cut manual work and made the data more accurate.

### Information Center Specialist, Vodafone Ukraine

*03/2023 — 02/2024*

- Customer consultations in chats with a high volume of requests; from 10/2023 also home internet and social media.

### Contact Center Specialist, Kyivstar

*01/2022 — 12/2022*

- Customer support, later service for contract and business subscribers.

## Education

Lviv Polytechnic National University, Automation and Computer-Integrated Technologies (2 years completed).

## Languages

- Ukrainian: native
- English: B1, I read technical documentation and use English daily at work

## What I learned

- **2022–2024**: Customer support at Kyivstar and Vodafone: a high volume of requests and work to clear scripts.
- **2024**: KYC in iGaming. First automation of reports and tables with AI assistants.
- **2025-11**: My first web app from scratch with Cursor and Claude: Google sign-in, roles, admin panel, stage and prod on a VPS.
- **2026-03**: The first version of the trading system in Python: market data, risk, strategies, a Telegram bot.
- **2026-04**: The second version of the work tool: a migration to Google Apps Script.
- **2026-07**: Ukrainian localization of a text game on Steam: patch 1.0 with an installer.
- **2026-08**: A CRM queue monitor: Python, Playwright and a Telegram bot on a Cloudflare Worker.
- **2026-09**: Claude Code becomes my main tool: a mobile game on Unity and the trading system with a plan of gates, tests and CI.
- **2026-10**: ComfyUI workflows, video generation on a remote GPU, code review with a Sonnet and Opus pair.
- **2026-11**: LoRA training and the launch of the content pipeline, a license server on Cloudflare Workers, offline accounting for a military unit, my own agent orchestration policy.
- **2026-12**: An air-raid alert forecast for Kyiv with an accuracy check; 5,993 tests pass in the trading-system CI. First demo workflow on self-hosted n8n.

## Contact

I am open to remote work: full-time, part-time or individual freelance tasks. Areas: AI implementation and process automation, internal tools, bots, integrations. My KYC experience is useful in fintech and iGaming.

- Email: j.isovertkov@gmail.com
- GitHub: https://github.com/Teroter (The repositories are private.)
- LinkedIn: https://www.linkedin.com/in/ihor-sovertkov/
- Web: https://teroter.github.io/en/
