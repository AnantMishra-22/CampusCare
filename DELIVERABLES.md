# CampusCare — Product Specification and Engineering Deliverables

**Project:** CampusCare — The right support, at the right time  
**Event:** ServiceNow Innovation Challenge, CMR Technical Campus  
**Selected track:** 01 — Student Triage & Routing  
**Presentation:** 12 December 2026 | 10 minutes | exactly four team members  
**Document purpose:** Standalone implementation handoff for Codex

## 1. Instructions to Codex

Act as the lead full-stack engineer and product designer. Build the application described below, not merely a landing page, static mock-up, or implementation plan. Inspect the existing repository before making changes. If `CampusCare_Prototype.html` is supplied, treat it as a conceptual starting point, not a design or architecture constraint. Preserve any useful functionality while upgrading the experience. If there is no repository, scaffold a new application. Do not assume access to the previous ChatGPT conversation, private APIs, or a ServiceNow instance.

Prioritize a complete, visually exceptional, reliable demo over unfinished breadth. Implement the P0 requirements first, run and test them, then add P1 features. Make reasonable defaults where unspecified. Report any incomplete requirements, actual test results and limitations. Do not invent integrations, performance measurements or successful test results. Keep the core workflow usable without network access after dependencies are installed. Use synthetic data only.

## 2. Challenge context and scope

The official challenge describes a hypothetical mid-sized university with a 40% increase in mental-health referrals, 12 separate support departments and a typical three-week wait for a first appointment. These are scenario figures, not verified statistics about CMRTC.

The organizers require one problem statement, a focused user journey, a prototype that demonstrates the concept and a clear problem → solution → prototype → impact pitch. Each criterion is worth five marks: problem understanding, innovation, user experience, technical execution and presentation. Coding and actual ServiceNow deployment are not mandatory. The proposed engineering requirements below are design choices, not additional competition rules.

**Problem:** Students may struggle to identify the right support department, repeat their concerns across multiple channels, receive unclear next steps and experience avoidable administrative delays.

**Primary persona:** Ananya, a fictional second-year student experiencing academic pressure and emotional distress. She wants to ask for help without having to understand the university's organizational structure or disclose unnecessary personal details.

**Product objective:** Turn a student's request into a transparent, appropriately routed support case with human review and visible progress.

**Scope boundary:** This is the Student Triage & Routing track. Staff case review and basic operational metrics exist only to complete and demonstrate this journey. Do not turn it into a separate early-warning surveillance product, clinical diagnosis system or university-wide analytics suite.

## 3. Definition of the finished experience

A student opens CampusCare, understands what it does, selects a concern and self-reported urgency, receives a clear explanation of the suggested support route, reviews what will be shared, submits a request, receives a case ID, and sees progress. A staff member opens the demo workspace, acknowledges the case, adds a student-visible update, and the student sees that update. A separate immediate-danger path displays direct human-help guidance without suggesting that a routine ticket is an emergency response.

### Deliverables and priorities

| ID | Deliverable | Priority |
|---|---|---|
| D01 | Responsive, branded public landing and student home | P0 |
| D02 | Accessible multi-step guided request flow | P0 |
| D03 | Deterministic routing engine with explainable recommendations | P0 |
| D04 | Immediate-danger guidance and safety handling | P0 |
| D05 | Review, consent, confirmation and unique case creation | P0 |
| D06 | Student request tracking and progress timeline | P0 |
| D07 | Staff queue, case detail, acknowledge/reassign/update/resolve actions | P0 |
| D08 | Shared persistent demo state and one-click demo reset | P0 |
| D09 | Responsive design, keyboard support and error/empty/loading states | P0 |
| D10 | Seeded fictional demo data and repeatable presentation script | P0 |
| D11 | Automated routing, workflow and end-to-end tests | P0 |
| D12 | README, architecture notes and production limitations | P0 |
| D13 | Support directory, filtering and appointment-request preference | P1 |
| D14 | Small staff workload/response metrics with clearly labelled sample data | P1 |
| D15 | In-app notifications, theme preference and optional bilingual UI | P1 |
| D16 | ServiceNow conceptual field mapping and adapter interface | P1 |
| D17 | Optional real authenticated backend and deployment | P2 |

P0 = required for a credible demo; P1 = polish after core is stable; P2 = future extension, not necessary for the presentation.

## 4. Visual identity and UX direction

Create a modern, calm, approachable premium product, combining a student-friendly service portal with an enterprise service-management workspace. Avoid a generic admin template, excessive gradients, gimmicky animations and clutter. The student experience should feel supportive, not clinical or alarming.

- Product name: **CampusCare**. Tagline: **The right support, at the right time.**
- Primary deep teal `#125C50`; secondary teal `#168A78`; dark ink `#142B32`; off-white canvas `#F5F8F6`; white cards `#FFFFFF`; muted text `#52666B`; border `#DCE6E2`.
- Use amber for attention, red for immediate-danger guidance, green for successful actions. Never rely on color alone; pair status with text and icons. Verify contrast rather than assuming palette values pass.
- Typography: locally available Inter or a system sans-serif fallback. Strong type hierarchy, generous spacing, 8px spacing system, 12–18px card radii, subtle borders/shadows.
- Use Lucide or an equivalent consistent icon library. Prefer custom simple SVG illustrations and CSS over external image requests; avoid fake stock photos and unlicensed assets.
- Student layout: top navigation, welcoming hero, primary CTA, support shortcuts, process explanation and recent requests. Staff layout: sidebar, compact header, searchable queue, case detail panel, status and ownership controls.
- Desktop target 1440×900; verify at 1280×720, tablet 768px and mobile 360–390px. No horizontal scrolling on ordinary mobile pages. Stack cards and collapse navigation appropriately.
- Use subtle transitions, respect reduced-motion preferences and support visible keyboard focus, screen reader labels, semantic headings and error announcements.
- Target WCAG 2.2 AA as a design goal, not a claimed certification. Never use medical scoring, predictive risk percentages, or a chatbot claiming to be a therapist.
- Do not add official university or ServiceNow logos unless supplied with permission. Label this an independent student innovation prototype, not an official university service.

## 5. Student-facing requirements

### 5.1 Home `/`

Hero: “You don't have to figure it out alone.” Primary CTA: “Find the right support.” Secondary CTA: “Track my requests.” Provide a compact explanation of what the service does, category cards, privacy reassurance, and a persistent but nonintrusive urgent-help link. Include a clearly labelled demo mode and role switch; do not present it as real authentication.

### 5.2 Guided request `/request/new`

Create a stepper with accessible navigation, Back/Next, validation, progress and a review screen. Preserve values when navigating back. Do not collect actual medical history, student ID, diagnosis, location, phone number or unnecessary identifiers.

1. **Concern:** Emotional wellbeing, academic difficulties, financial difficulties, accessibility/disability support, accommodation/basic needs, not sure. Permit a secondary concern if useful, but keep one primary destination.
2. **Urgency:** “I can wait for a routine response”, “I would like support soon”, “I need help today”, “I or someone else may be in immediate danger”, and an unsure option. These are self-reported needs, not clinical risk classifications.
3. **Preferences:** Optional contact preference (portal message/email preference, simulated), accessibility needs if voluntarily disclosed, optional short note (maximum 500 characters). Avoid encouraging disclosure of sensitive details. Use fictional information in demonstrations.
4. **Recommendation:** Destination, reason, priority label, what happens next, and option to request human review or choose an alternative. Do not promise response times or actual appointment availability. Explain that staff may change the route.
5. **Review and consent:** Show exactly what will be shared; require explicit confirmation before submission. Provide editable answers and an option to cancel.
6. **Confirmation:** Unique human-readable reference, routed department, status, next steps and Track request CTA. State clearly that no real department has been notified.

The immediate-danger choice branches immediately to safety guidance (section 7) and is not forced through remaining form steps. Users should always be able to reach urgent guidance from the portal.

### 5.3 Requests `/requests` and `/requests/:id`

Show current and past cases, readable status badges, department, reference ID, created and updated timestamps and a student-visible timeline. Provide a safe empty state and meaningful nonexistent-case handling. Show only the demo student's cases. Allow withdrawal of a nonterminal request with confirmation if implemented; never silently delete the audit trail. Display student-visible messages separately from private staff notes. Do not expose another student's records through navigation.

### 5.4 Support directory `/support` (P1)

Searchable cards for the fictional departments, what they help with and when to select them. Optional preferred appointment time is a request only, not a confirmed booking. Avoid invented campus contact information.

## 6. Staff workspace requirements

### 6.1 Queue `/staff`

Use the same data store as the student portal. Include counts (new, assigned/in progress, needs attention, resolved), search by reference or synthetic name, filters by department/status/priority and sorting by oldest/newest or priority. Label metrics as demo data. Provide empty states and a reset control in a demo utilities menu. Display priority text with colors/icons; no medical risk score.

### 6.2 Case detail `/staff/cases/:id`

Display reference, synthetic student display name, concern, self-reported urgency, routing explanation, consent state, department, assignment, timeline and permitted notes. Actions: acknowledge, assign/reassign to a support group with a reason, mark in progress, request information, add student-visible update, add internal note, resolve with a summary, and optionally close/withdraw according to the state machine. Confirm consequential actions and validate inputs. Update queue and student timeline immediately after actions. A reassignment must not erase history or reset the case creation time.

### 6.3 Role and privacy model

For the local demo, simulate student and authorized support staff roles with a conspicuous role switch. This is not a security boundary. Only synthetic records may be entered. Student views must never render internal notes. A production version must enforce authentication, record ownership, departmental scope, least privilege and server-side authorization; hiding buttons or routes in the browser is insufficient. Do not claim production privacy or security based on demo role filtering.

## 7. Routing and safety logic

Implement routing as a pure, testable, configurable TypeScript function. Use deterministic rules, not an LLM. Return destination ID, priority, explanation, alternative route when applicable, human-review flag and immediate-help flag. The department catalog below is illustrative, not a verified CMRTC directory.

| Primary concern | Recommended group |
|---|---|
| Emotional wellbeing | Student Counselling |
| Academic difficulties | Academic Advising |
| Financial difficulties | Financial Aid & Scholarships |
| Accessibility/disability | Accessibility Services |
| Accommodation/basic needs | Student Welfare & Residence Support |
| Not sure | Student Support Coordination (human review) |

Urgency mapping: routine → Standard; soon → Elevated; today → Urgent human review; unsure → human review, not an automatic low-priority dismissal; immediate danger → immediate-help branch. Secondary concerns can flag coordination review but must not automatically distribute sensitive notes to unrelated departments. Allow human staff to override recommendations with a logged reason.

### Mandatory safety behavior

- Immediate-danger choice opens a dedicated screen promptly. Explain that CampusCare is a demonstration and cannot dispatch emergency assistance or monitor messages.
- Encourage contacting local emergency services if in immediate danger and reaching a trusted nearby person or appropriate campus professional. For an India-configured demo, 112 may be shown as the national emergency number; verify official source before shipping the number and document the source/date. If not verified, use generic local emergency services guidance rather than fabricated numbers. Do not invent campus hotline details.
- Do not make a routine ticket or consent step a prerequisite for getting urgent guidance. Never imply staff are currently available or have been alerted.
- Offer a way back or a separate non-emergency support request only when clearly distinguished from immediate assistance.
- No diagnosis, risk prediction, automated clinical intervention, sentiment-based risk scoring, surveillance, or automated emergency dispatch. An optional note must not be used as the sole detector of danger; do not claim text screening or safety assurance.

## 8. Data model and state transitions

Use stable IDs (UUID for internal ID; `CC-YYYY-NNNN` or equivalent collision-safe display reference). Use ISO timestamps; format locally. Keep seeded and newly created data consistent across student/staff views.

```ts
type Concern = 'wellbeing' | 'academic' | 'financial' | 'accessibility' | 'welfare' | 'unsure';
type Urgency = 'routine' | 'soon' | 'today' | 'immediate' | 'unsure';
type Priority = 'standard' | 'elevated' | 'urgent_review';
type Status = 'submitted' | 'acknowledged' | 'in_progress' | 'awaiting_student' | 'resolved' | 'closed' | 'withdrawn';
interface SupportCase {
  id: string; reference: string; studentId: string; concern: Concern;
  secondaryConcern?: Concern; urgency: Exclude<Urgency, 'immediate'>;
  priority: Priority; departmentId: string; assigneeId?: string;
  routingReason: string; needsHumanReview: boolean;
  contactPreference?: string; note?: string;
  consentAt: string; status: Status; createdAt: string; updatedAt: string;
}
interface CaseEvent {
  id: string; caseId: string; actorId: string; actorRole: 'student' | 'staff' | 'system';
  type: string; message: string; visibility: 'student' | 'internal'; createdAt: string;
}
interface Department { id: string; name: string; description: string; }
```

Allowed transitions: Submitted → Acknowledged → In progress → Resolved → Closed. Acknowledged/In progress → Awaiting student → In progress. Nonterminal student requests may be withdrawn. Reassignment and comments are events, not status transitions. Terminal cases cannot be silently reopened; optional explicit reopen requires a reason and audit event. Validate all actions centrally. Every mutation creates an appropriate audit event; internal notes are excluded from the student timeline. Preserve createdAt and update updatedAt.

## 9. Recommended technical architecture

Default stack for fast, visually polished delivery: React + TypeScript + Vite, Tailwind CSS or well-structured CSS modules, React Router, Lucide icons, accessible primitives where useful, Zod or equivalent validation, Vitest and Playwright. Use stable compatible versions and pin dependencies with a lockfile. If an existing project already has a suitable stack, retain it rather than introducing unnecessary churn.

**Demo architecture:** UI → domain validation/routing/state transitions → repository interface → versioned browser localStorage (synthetic data only). The repository abstraction makes a later backend possible. Use storage events or equivalent synchronization if supporting multiple tabs; same-tab route switching must work reliably. Handle corrupted or unavailable storage gracefully and disclose if persistence is unavailable. Never store real health data or secrets. Avoid third-party network requests in the demo runtime. A static build served locally is sufficient; do not promise that opening an ES module build directly via file:// will work.

**Optional P2 architecture:** Node/Express or existing framework backend, SQLite/PostgreSQL, authenticated sessions, server validation, RBAC and durable audit history. Use environment variables and `.env.example`; never commit credentials. Do not make backend complexity a blocker for the demo.

Suggested layout:

```text
src/
  app/                 # routes, layout, providers
  components/          # shared accessible UI
  features/student/    # home, request wizard, tracking
  features/staff/      # queue, case detail
  domain/              # types, routing, validation, transitions
  data/                # repository, seed, storage migration
  styles/              # tokens, responsive styles
  tests/               # unit/integration tests
public/                # local assets
e2e/                  # browser tests (at repository root)
docs/                  # architecture, demo script, integration notes
README.md
DELIVERABLES.md
```

Avoid unnecessary dependencies, duplicate business logic or large monolithic components. Render untrusted text safely; do not inject raw HTML. Prevent duplicate submissions. Use schema validation, robust error states and deterministic reset.

## 10. ServiceNow alignment (conceptual, not live)

| CampusCare capability | Potential ServiceNow mapping |
|---|---|
| Student entry point | Service portal / employee-style self-service experience |
| Guided request | Catalog item or record producer |
| Case | Configured case/task record or appropriate custom table |
| Routing rules | Flow Designer / decision logic |
| Department | Assignment group |
| Priority and ownership | Configured priority and assignment fields |
| Timeline / updates | Activity history and configured notifications |
| Access | Roles, ACLs and record-level policy |
| Metrics | Reports and configured service-level metrics |

Actual product modules, licensing, API permissions and table names depend on the university's ServiceNow configuration. Verify them before implementing a live adapter. Keep a conceptual adapter contract (`createCase`, `getCase`, `listCases`, `updateCase`, `addEvent`) separate from the demo repository. Do not call ServiceNow APIs, claim certification or hard-code credentials without an authorized instance.

## 11. Demo seed and presentation walkthrough

Seed Ananya as the current fictional student and a few clearly fictional staff/queue records across categories and statuses. Include enough seeded data to show useful filters and nonempty staff metrics, but ensure a newly submitted case is easy to locate. Keep a reset action with confirmation restoring a deterministic initial state.

**Primary demo (approximately 3.5 minutes):**
1. Open student home and briefly explain the one-entry-point concept.
2. Start guided request; choose emotional wellbeing and “support soon.”
3. Show Student Counselling recommendation, Elevated priority, reason and human-review availability.
4. Review consent and submit. Record the generated reference and show Submitted status.
5. Switch to staff workspace, locate the new case, acknowledge it and add a student-visible update such as “Your request has been received; a staff member will review your preferred next steps.”
6. Return to Ananya's tracking page; show Acknowledged status and the new timeline entry.
7. Briefly show the separate immediate-danger branch without creating a routine case.
8. Conclude: explainable routing, reduced administrative friction and clear next steps; human staff remain responsible.

Prepare offline backup screenshots of every step, plus a short recorded demo if time permits. Do not misrepresent sample data or simulated actions as a real deployment.

## 12. Impact and evaluation

Use the brief's figures only as scenario context. Proposed pilot metrics: time from submission to correct assignment, first-assignment accuracy after staff review, number of avoidable transfers, time to acknowledgement, form completion rate, student-reported clarity/satisfaction, and accessibility issues identified in usability testing. Define denominators and measurement windows if reporting metrics. Do not claim percentage improvements, shorter clinical appointment waits or clinical benefits without measured evidence. The platform addresses routing friction, not staffing shortages.

| Judging criterion (5 marks each) | Evidence in demo |
|---|---|
| Problem understanding | Ananya's concrete pain points and focused journey |
| Innovation | Explainable routing, user control, human oversight |
| UX | Polished guided flow, accessibility, transparent tracking |
| Technical execution | Working shared case state, deterministic rules, tested transitions |
| Presentation | Rehearsed end-to-end story and explicit expected impact |

## 13. Acceptance criteria and testing

Do not mark a feature complete until its observable behavior works. Add unit and end-to-end tests with the following minimum cases.

- [ ] All six concern routes return the expected department and explanation.
- [ ] All urgency choices map correctly, including unsure and immediate danger.
- [ ] Immediate danger shows guidance directly and does not create a routine case.
- [ ] Back/Next preserves wizard input; missing required selections show accessible errors.
- [ ] No case is created without confirmation/consent; double clicks do not create duplicates.
- [ ] Submitting creates a unique reference and case event; case appears in staff queue.
- [ ] Acknowledgement and student-visible updates appear in student tracking.
- [ ] Reassignment changes group, records reason and preserves original history.
- [ ] Internal staff notes never render in student view; other students' cases are not rendered there.
- [ ] Invalid status transitions are rejected; resolution requires a summary.
- [ ] Search/filter/sort and empty states behave correctly.
- [ ] Reload preserves synthetic demo state; reset restores seed data.
- [ ] Missing/corrupted storage and invalid route IDs fail gracefully.
- [ ] Main flow is keyboard operable with visible focus and labelled controls.
- [ ] Desktop, tablet and mobile layouts render without clipping/overflow.
- [ ] No real external notifications, network dependency or sensitive-data collection in demo.
- [ ] Production build, typecheck, lint, unit tests and browser tests pass (or document actual failures and blockers).

If browser testing infrastructure is unavailable, still run available checks and document the missing test coverage; do not report unrun tests as passed. Use screenshots at desktop/mobile sizes to inspect visual quality if available.

## 14. Build order and repository deliverables

1. Inspect existing files; scaffold if needed; establish design tokens and route layout.
2. Implement domain types, routing, transition validation, repository and deterministic seeds.
3. Build the complete student wizard and immediate-help branch, then confirmation and tracking.
4. Build staff queue and case detail actions against the same repository.
5. Polish responsive layouts, visual hierarchy, accessibility and failure states.
6. Add tests, run build and exercise the primary demo end to end.
7. Add P1 enhancements only if the core remains reliable.
8. Deliver runnable source, dependency lockfile, production build if practical, README, `docs/ARCHITECTURE.md`, `docs/DEMO_SCRIPT.md`, `docs/SERVICENOW_MAPPING.md`, and a concise implementation/test report.

README must include exact install/run/build/test commands appropriate to the chosen stack (for example `npm ci`, `npm run dev`, `npm run build`, `npm test`, `npm run test:e2e`), demo entry points, reset procedure, data persistence model, synthetic-data warning, offline requirements and known limitations. Provide a simple local launch path for the presentation laptop. If dependencies are unavailable, state what was built and what could not be executed.

## 15. Final instruction

Implement the product now. The desired result is a cohesive, beautiful, genuinely interactive prototype that a four-student team can demonstrate confidently in a ten-minute slot. Prefer a complete focused journey and defensible design decisions over feature count. Treat all production security, clinical safety and ServiceNow deployment claims as future work unless genuinely implemented and verified.

### Source and assumptions

Official source: `ServiceNow_Innovation_Challenge_CMRTC.pdf`, pp. 2–8 (scenario, tracks, brief, pitch, judging, instructions). CampusCare, Ananya, design palette, technical stack, department mapping, priorities, data model and acceptance criteria are proposed implementation decisions from the prior project discussion and this specification, not official requirements. The earlier presentation and HTML prototype are optional reference artifacts; their contents are not required to implement this standalone specification.
