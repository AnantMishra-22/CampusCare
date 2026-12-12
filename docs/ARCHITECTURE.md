# CampusCare architecture

## Implemented

- `src/domain/routing.ts` maps self-reported concern and urgency to a support team and priority. The rules are injectable. An unsure urgency uses Elevated and requests human review. An immediate-danger answer returns a separate branch with no support team or ticket priority.
- `src/domain/cases.ts` validates consent, staff actions and status changes. Submission tokens make repeated requests idempotent within the same student's records. Internal IDs use UUIDs and case references increment within each year. Each mutation updates the case and appends its events together. Reassignment exposes the new department to the student and records the staff reason internally.
- `src/domain/queue.ts` provides filters, ordering and counts over the same cases the student view draws from. Needs attention can overlap the other counts.
- `src/data/repository.ts` stores one versioned browser snapshot. A missing key uses a deterministic seed. Malformed or unsupported data restores the seed and reports recovery. If storage writes fail, the repository reports session-only operation and keeps the active session usable.

## Browser app

The Vite app uses React and React Router. The demo provider exposes one repository and refreshes the UI from its snapshot after mutations. Student tracking uses `studentCases` and `studentCaseDetail` to select records and timeline events for the current synthetic student. The intended workflow is single-tab. Simultaneous writes across tabs are outside this implementation.

The two demo accounts use a tab-scoped session and separate profile records in localStorage. Sign-in selects one active role. Route guards and app-level case actions check that role. Profile edits can change presentation fields only and keep the role and demo account identity fixed.

The request wizard keeps a stable submission token per draft. Selecting immediate danger opens the same guidance available from the portal link and bypasses all remaining form steps. India’s national emergency number, 112, was verified on 11 December 2026. [Government of India Ministry of Home Affairs, Emergency Response Support System](https://www.mha.gov.in/emergency-response-support-system-erss)

CampusCare uses local, fictional data. It cannot dispatch help or monitor messages. The student directory and appointment preference are demo features. Appointment preferences record a requested time without booking a slot.

## Production limitations

The browser stores all synthetic cases and events for the two demo accounts. Anyone with access to the browser can inspect that storage. A production deployment requires authenticated sessions, authorization by record and department, transactional writes, durable audit history and an agreed retention and privacy policy.
