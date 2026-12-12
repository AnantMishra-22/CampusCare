# CampusCare implementation report

The local demo covers the student home, guided request, explainable routing, consent, confirmation and tracking. Staff can search and filter cases, acknowledge, reassign, request information, post updates, add internal notes, resolve and close cases. Immediate-help guidance bypasses routine ticket creation. The shared store supports reload recovery and a confirmed reset.

Students and staff can sign in with separate fictional accounts and update their own profiles. The active role stays signed in across reloads in the same tab.

The demo also includes a searchable support directory, an appointment-time preference, sample workload and acknowledgement metrics, in-app notifications and a saved theme preference. The ServiceNow adapter is a TypeScript contract.

## Verification

| Check | Result |
| --- | --- |
| TypeScript typecheck and Vite build | Passed |
| ESLint | Passed |
| Routing, workflow and account tests | 27 passed |
| Microsoft Edge browser tests | 13 passed |
| Responsive route checks | 360, 390, 768, 1280 and 1440 px without horizontal overflow |
| Production smoke test | Five direct routes loaded with zero external runtime requests |

The browser suite covers the student-to-staff handoff, separate immediate-help branch, reassignment, resolution, reset, corrupted storage, keyboard navigation, role-specific sign-in and profile edits, and selected light and dark text contrast pairs. The [walkthrough](DEMO_SCRIPT.md) links to the offline screenshots.

## Demo limits

Use one tab and fictional data. Staff and student roles are simulated. The app runs without a live ServiceNow instance or backend. The optional bilingual experience, recorded walkthrough and deployment were omitted.
