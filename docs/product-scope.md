# Product scope and development constraints

This repository is for a private, single-owner autonomous Meta advertising platform for Roboniq's e-commerce operations. This scope supersedes earlier phase requirements wherever they conflict. Existing implementations may be incomplete; this document sets direction and does not claim that planned functionality exists.

World Technocon is a separate business and is outside this application. Do not build or connect World Technocon-specific functionality, workshop or educational advertising playbooks, workshop management or registration, events, seat capacity, registration deadlines, workshop profitability, or workshop-specific agents. Generic technical events, conversion events, audit events, user authentication and reusable business records remain in scope. Do not remove shared infrastructure or stored data merely because it could support a different business.

Do not add commercial subscriptions, agency management, white-label capabilities, customer onboarding or enterprise multi-user infrastructure. Existing workspaces, roles, authentication and access checks are retained as security boundaries and compatibility mechanisms; their existence is not a requirement to build multi-user features. Never delete or migrate existing records solely to enforce this scope.

## Revised phase priorities

- **Phases 1–4:** Preserve authentication, access controls, Meta connectivity, analytics and generic business profile capabilities. Use Roboniq's product and e-commerce context for future business intelligence; do not assert unverified sales or financial results.
- **Phase 5:** Keep AI analysis bounded by authorized evidence and existing safety controls. Future agents should focus on Roboniq's products and e-commerce outcomes, without inventing transaction data or profitability.
- **Phase 6:** Keep campaign drafting and review reusable. Future campaign planning and execution should serve e-commerce products and be subject to verified financial controls.
- **Phase 7:** Prioritize product creatives for robotics, electronics and IoT, using substantiated product claims and approved assets. Generic brand kits and creative briefs remain useful.
- **Phase 8:** Learn from verified product advertising and actual business outcomes when available. Keep platform metrics distinct from paid orders, returns and realized profitability; do not promote incomplete observations as validated knowledge.
- **Phase 9:** Prioritize profitability-aware budget proposals, inventory constraints, loss prevention and controlled autonomous campaign management. Live actions require an implemented and verified execution gateway, applicable owner approvals or policies, financial exposure limits, auditability and independent checks. The current simulator is planning-only and cannot authorize execution.
- **Phase 10:** Prioritize research into relevant competitor products, offers and advertisements for robotics, electronics and IoT. Preserve source provenance and distinguish observed facts from unverified claims; existing manual research remains generic and reusable.
- **Phase 11:** Prioritize Roboniq product catalogue and inventory, orders and payment synchronization, secure ingestion, Meta Pixel and Conversions API, first-party purchase attribution, reconciliation, historical product costs, actual profitability, COD, refunds, returns and RTO. Preserve missing-data and consent safeguards. The current aggregate profitability calculator accepts unverified inputs and does not provide these integrations.
- **Subsequent phases:** Apply the same Roboniq e-commerce scope and financial safety requirements. Do not treat later planning or conversational interfaces as authority to bypass execution controls.

## Inspection and operational boundary

The scope revision found no World Technocon-specific implementation in tracked application source or documentation apart from a workshop example in the Phase 11 calculation documentation, which was removed. No database inspection or modification was performed, so existing stored records and external integrations have not been assessed. The application has not been configured or tested against Roboniq's live website, payments or Meta account as part of this revision. Existing generic inputs are not a mechanism for verifying the identity of a business, and this revision does not introduce automated detection or deletion of existing records.
