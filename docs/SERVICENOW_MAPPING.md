# Conceptual ServiceNow mapping

| CampusCare capability | Potential ServiceNow configuration |
| --- | --- |
| Student entry point | Self-service portal |
| Guided request | Catalog item or record producer |
| Support case and reference | Configured case, task or custom table record |
| Concern and self-reported urgency | Configured fields and decision rules |
| Recommended department | Assignment group |
| Review, ownership and status | Configured priority, assignment and state fields |
| Student updates and staff notes | Activity history with visibility rules |
| Demo metrics | Configured reports |

The [adapter contract](../src/data/servicenow-contract.ts) defines `createCase`, `getCase`, `listCases`, `updateCase` and `addEvent` separately from the browser repository. Review module availability, licensing, target tables, credentials and record permissions with the institution before connecting an authorized instance. Case mutations and associated audit events need atomic or idempotent handling.
