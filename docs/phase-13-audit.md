# Phase 13 audit: partial verification and open issues

This is a scoped code review and automated test run, not a completed penetration test, full inventory, live integration audit, performance benchmark or production certification. Existing uncommitted work was preserved. No live advertising, deployment, database migration or production data access was performed.

## Feature verification matrix

| Phase / feature | Implementation and verification | Remaining requirements |
| --- | --- | --- |
| 1: authentication, Meta connection | Partial; unit/API tests and mocked Meta tests. Production registration blocked. Database tests skipped. | Secure owner provisioning, live OAuth/permission validation, security and operational testing. |
| 2–3: Meta assets and analytics | Partial; mocked insights and aggregation tests. BullMQ worker exists. | Live API/worker recovery, database consistency, attribution history, purchase metrics and end-to-end tests. |
| 4: business intelligence | Partial; generic profile and stateless supplied-input profitability calculator. | Verified product economics, transactions and recommendations. |
| 5: AI analyst | Partial; mocked provider, read-only tool and bounded-loop tests. | Real provider and permission verification, evidence quality evaluation, cost limits and orchestration. |
| 6: campaign management | Local drafts and previews; preview always execution-ineligible. | Approval-bound gateway, live writes and reconciliation do not exist. |
| 7: creative | Local brand kits and manual briefs. | AI generation, assets, rendering and publishing are absent. |
| 8: learning | Observational candidates and evidence; unit tests. | Experiments, statistical inference and validated knowledge are absent. |
| 9: autonomy | Planning-only simulation; unit tests verify it cannot authorize execution. | Spending reservations, approvals, mutation dispatch, kill switch and recovery absent. |
| 10: competitor research | Manual profiles and source-linked observations; tests. | Automated discovery, analysis and verified source ingestion absent. |
| 11: Roboniq integration | Only supplied-input aggregate calculator; deterministic unit tests. | Catalogue, orders, payments, costs, attribution and conversion integrations absent. |
| 12: command centre | Existing separate read-only AI page; no persistent assistant or command centre. | Monitoring, reports, notifications, deployment and backup/restore absent. |

## Issue register

| ID | Severity | Finding, reproduction and root cause | Status / verification |
| --- | --- | --- | --- |
| A13-01 | High | Given two rows for the same day and a two-day range, a row-count-only check declared coverage complete despite a missing day. Both analytics and the AI tool used it. | Fixed: require each distinct requested day in both paths. Unit test exercises duplicate and missing dates. Database-backed end-to-end test remains unrun. |
| A13-02 | High | A stored negative or non-finite spend/reach was accepted by aggregation, producing misleading financial or frequency values. | Fixed: invalid fields propagate as unavailable; unit test covers negative spend and infinite reach. Other database integrity constraints remain unverified. |
| A13-03 | Medium | Overview instructed users that Meta account connections were unavailable and implied its account selection affected other pages, though connections already exist and selection is local. | Corrected text; no browser automation was run. |
| A13-04 | Critical readiness blocker | Live execution gateway, approval binding, budget reservations and emergency stop do not exist. Reproduction: inspect autonomy status and preview; both explicitly deny execution. | Open; no live mutation capability is claimed. Existing running Meta ads are not stopped by the app. |
| A13-05 | High | Product orders, costs, payments and inventory are not connected; actual profitability cannot be verified. | Open; calculator inputs are caller-supplied and cannot establish business truth. |
| A13-06 | High | Backups, isolated restoration, deployment and fresh production-owner provisioning are not implemented or verified. | Open; production remains blocked. |
| A13-07 | Medium | `npm audit --omit=dev` reports two moderate advisories (direct bullmq via transitive semver). | Open; `npm update semver -w backend` and audit dry run did not resolve them. Compatibility and remediation require further investigation. |
| A13-08 | High | Analytics worker replaces records then deletes absent rows without a MongoDB transaction; failure, partial external results or interrupted synchronization may leave inconsistent or stale records. | Open; requires isolated database/Redis testing and a safe synchronization design. |

## Financial, AI and integration safety

Spending limits, concurrent reservations, approvals, idempotent external mutations and emergency stops cannot be verified because they are not implemented. Simulation tests assert execution remains disabled; they do not demonstrate enforcement against live writes. The calculator uses minor units and explicitly requires supplied cohort totals, but does not test order-level allocations, tax reconciliation or actual product cost history.

AI tests use mocked provider responses; they cover unknown tool rejection, read-only registry, call limits, required evidence labels and provider error normalization. These checks do not establish factuality, prevent all prompt injection, enforce monetary cost limits or evaluate recommendations across the requested business scenarios. No Meta, OpenAI, Roboniq, payment, research or notification service was contacted with owner credentials. Meta documentation identifies `clicks` as clicks (all), not website-only link clicks; the existing CTR and CPC are derived from that field and must not be interpreted as link-click metrics ([Meta Insights API](https://developers.facebook.com/docs/marketing-api/insights/)).

## Verification and readiness

`npm test`: 64 passed, 10 skipped (database integration unavailable); frontend has no tests. `npm run lint`: passed. `npm run build`: backend TypeScript and frontend Vite production build passed. `npm audit --omit=dev`: two moderate findings, no high or critical advisories reported by npm at the time of this run. These results are not an independent penetration test. Docker is not installed; container build, dependency-backed tests and backup restoration could not be performed. No performance benchmark or coverage measurement was run.

Readiness: recommendation-only production **not ready** (business data, security, deployment and recovery unverified); supervised execution **not ready** (gateway and controls absent); limited autonomy **not ready** (same blockers plus monitoring and validation absent). No arbitrary readiness score is assigned.
