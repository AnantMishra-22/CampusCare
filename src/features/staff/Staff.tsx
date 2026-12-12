import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowDownUp, ArrowRight, BriefcaseBusiness, Check, ChevronRight, CircleAlert, CircleCheck, ClipboardList, Clock3, FlaskConical, Inbox, RotateCcw, Search, Settings2, UserRound } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom'
import { useDemo } from '../../app/demo'
import { useAccount } from '../../app/accounts'
import { ThemeToggle } from '../../app/preferences'
import { Timeline } from '../../components/Timeline'
import { BackLink, Brand, EmptyState, errorMessage, Modal, Notice, prettyDate, PriorityBadge, StatusBadge } from '../../components/ui'
import { canTransition } from '../../domain/cases.js'
import { acknowledgementSummary, filterQueue, queueCounts } from '../../domain/queue.js'
import type { QueueFilters } from '../../domain/queue.js'
import { concerns, demoStaff, departments, priorities, statuses, urgencies } from '../../domain/types.js'
import type { DepartmentId, StaffAction, SupportCase } from '../../domain/types.js'

export function StaffShell() {
  const { snapshot, reset } = useDemo()
  const { profile } = useAccount()
  const [resetOpen, setResetOpen] = useState(false)
  const [resetMessage, setResetMessage] = useState('')
  const navigate = useNavigate()
  return <div className="staff-shell">
    <aside className="staff-sidebar">
      <Brand />
      <nav aria-label="Staff navigation" className="staff-nav">
        <NavLink to="/staff" end><Inbox size={19} /> <span>Case queue</span></NavLink>
        <NavLink to="/staff/profile"><UserRound size={18} /> <span>My profile</span></NavLink>
        <div className="staff-utilities">
          <details>
            <summary><Settings2 size={18} /> <span>Demo utilities</span><ChevronRight className="details-chevron" size={15} /></summary>
            <button type="button" onClick={() => setResetOpen(true)}><RotateCcw size={16} /> Reset demo data</button>
          </details>
        </div>
      </nav>
      <div className="staff-sidebar-bottom"><div className="staff-account"><span className="avatar" aria-hidden="true">{profile?.displayName.split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join('').toUpperCase()}</span>
        <div><strong>{profile?.displayName}</strong><small>Demo support staff</small></div></div>
        <Link to="/" className="student-switch"><ArrowRight size={16} /> Student portal</Link></div>
    </aside>
    <div className="staff-body">
      <header className="staff-header"><span><BriefcaseBusiness size={18} /> Staff workspace</span>
        <div className="action-row"><span className="badge demo-badge"><FlaskConical size={15} /> Demo mode</span><ThemeToggle /></div>
      </header>
      <main id="main-content" tabIndex={-1} className="staff-main">
        {snapshot.persistence !== 'saved' && <Notice kind={snapshot.persistence === 'session_only' ? 'error' : 'info'}>
          {snapshot.persistence === 'session_only' ? 'Changes last only until you reload or close this tab.' : 'Stored demo data could not be read. Original cases were restored.'}
        </Notice>}
        {resetMessage && <Notice kind="success">{resetMessage}</Notice>}
        <Outlet />
      </main>
    </div>
    {resetOpen && <Modal title="Reset demo data?" onClose={() => setResetOpen(false)}>
      <p>This removes new requests and case updates, then restores the five original fictional cases.</p>
      <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setResetOpen(false)}>Keep current data</button>
        <button type="button" className="button button-danger" onClick={() => {
          reset()
          setResetOpen(false)
          setResetMessage('Demo data reset to the original fictional cases.')
          navigate('/staff')
        }}>Reset demo data</button></div>
    </Modal>}
  </div>
}

const segments = [
  ['new', 'New', Inbox, 'blue'],
  ['active', 'Assigned or in progress', Clock3, 'teal'],
  ['needsAttention', 'Needs attention', CircleAlert, 'sand'],
  ['resolved', 'Resolved', CircleCheck, 'teal'],
] as const

export function StaffQueue() {
  const { snapshot } = useDemo()
  const [filters, setFilters] = useState<QueueFilters>({ sort: 'newest' })
  const cases = filterQueue(snapshot.state.cases, filters)
  const counts = queueCounts(snapshot.state.cases)
  const response = acknowledgementSummary(snapshot.state.cases, snapshot.state.events)
  return <>
    <div className="page-heading"><h1>Case queue</h1><p>Review, route and respond to student support requests.</p></div>
    <section aria-label="Demo case counts" className="metric-grid">
      {segments.map(([key, name, Icon, color]) => <div key={key} className="panel metric">
        <span className={`feature-icon icon-${color}`}><Icon size={19} /></span>
        <div><span>{name}</span><strong>{counts[key]}</strong></div>
      </div>)}
    </section>
    {response.medianMinutes !== undefined && <p className="response-metric">
      <Clock3 size={16} /><span>Median time to first acknowledgement <strong>{Math.round(response.medianMinutes)} min</strong> · {response.count} acknowledged demo cases</span>
    </p>}
    <section className="panel queue-panel" aria-labelledby="queue-title">
      <div className="queue-heading"><div><h2 id="queue-title">Support cases</h2><p role="status">{cases.length} {cases.length === 1 ? 'case' : 'cases'} · Demo data</p></div>
        <label className="search-field queue-search"><Search size={18} /><span className="sr-only">Search cases</span>
          <input type="search" placeholder="Search reference or student" value={filters.search ?? ''} onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
        </label>
      </div>
      <div className="filters">
        <label className="field"><span>Department</span><select value={filters.departmentId ?? ''} onChange={(event) => setFilters({ ...filters, departmentId: (event.target.value || undefined) as QueueFilters['departmentId'] })}>
          <option value="">All departments</option>{Object.entries(departments).map(([key, department]) => <option key={key} value={key}>{department.name}</option>)}
        </select></label>
        <label className="field"><span>Status</span><select value={filters.status ?? ''} onChange={(event) => setFilters({ ...filters, status: (event.target.value || undefined) as QueueFilters['status'] })}>
          <option value="">All statuses</option>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{key === 'awaiting_student' ? 'Awaiting student' : label}</option>)}
        </select></label>
        <label className="field"><span>Priority</span><select value={filters.priority ?? ''} onChange={(event) => setFilters({ ...filters, priority: (event.target.value || undefined) as QueueFilters['priority'] })}>
          <option value="">All priorities</option>{Object.entries(priorities).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <label className="field"><span><ArrowDownUp size={13} /> Sort</span><select value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value as QueueFilters['sort'] })}>
          <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="priority">Highest priority</option>
        </select></label>
      </div>
      {cases.length ? <div className="table-region">
        <table className="case-table">
          <thead><tr><th scope="col">Reference / student</th><th scope="col">Support team</th><th scope="col">Priority</th><th scope="col">Status</th><th scope="col">Created</th></tr></thead>
          <tbody>{cases.map((item) => <tr key={item.id}>
            <th scope="row"><Link to={`/staff/cases/${item.id}`} className="case-row-link">{item.reference} <ArrowRight size={15} /></Link><span className="cell-secondary">{item.studentName}</span></th>
            <td>{departments[item.departmentId].name}</td><td><PriorityBadge priority={item.priority} /></td>
            <td><StatusBadge status={item.status} staff /></td><td><time dateTime={item.createdAt}>{prettyDate(item.createdAt)}</time></td>
          </tr>)}</tbody>
        </table>
      </div> : <EmptyState title="No cases match your filters"><p>Clear your search and filters to return to the queue.</p>
        <button type="button" className="button button-outline" onClick={() => setFilters({ sort: 'newest' })}>Clear filters</button>
      </EmptyState>}
    </section>
  </>
}

type DialogAction = Extract<StaffAction, { type: 'assign' | 'update' | 'internal_note' | 'request_information' | 'resolve' | 'close' }>['type']

const dialogConfig = {
  assign: { title: 'Reassign department', prompt: 'Reason for reassignment', confirm: 'Reassign case', detail: 'The student will see the new team. The reason is visible to staff.' },
  update: { title: 'Add student update', prompt: 'Message for the student', confirm: 'Post update', detail: 'This message will appear on the student’s request timeline.' },
  internal_note: { title: 'Add internal note', prompt: 'Staff note', confirm: 'Save internal note', detail: 'This note is visible in the staff workspace.' },
  request_information: { title: 'Request information', prompt: 'Question for the student', confirm: 'Request information', detail: 'The case will show Awaiting student, and this question will appear in student tracking.' },
  resolve: { title: 'Resolve this case?', prompt: 'Resolution summary', confirm: 'Resolve case', detail: 'The case will be marked Resolved. The student will see your summary.' },
  close: { title: 'Close this case?', prompt: '', confirm: 'Close case', detail: 'The case history will remain available and its status will change to Closed.' },
} satisfies Record<DialogAction, { title: string; prompt: string; confirm: string; detail: string }>

function CaseActionDialog({ action, item, onClose, onSave }: {
  action: DialogAction; item: SupportCase; onClose: () => void; onSave: (command: StaffAction) => void
}) {
  const [text, setText] = useState('')
  const [department, setDepartment] = useState<DepartmentId | ''>('')
  const [error, setError] = useState('')
  const config = dialogConfig[action]
  function save(event: FormEvent) {
    event.preventDefault()
    if (action === 'assign' && !department) {
      setError('Choose a new support team.')
      return
    }
    try {
      switch (action) {
        case 'assign': if (department) onSave({ type: action, departmentId: department, reason: text }); break
        case 'resolve': onSave({ type: action, summary: text }); break
        case 'close': onSave({ type: action }); break
        default: onSave({ type: action, message: text })
      }
    } catch (problem) {
      setError(errorMessage(problem))
    }
  }
  return <Modal title={config.title} onClose={onClose}>
    <p>{config.detail}</p>
    <form onSubmit={save}>
      {error && <Notice kind="error">{error}</Notice>}
      {action === 'assign' && <label className="field">New support team
        <select value={department} onChange={(event) => setDepartment(event.target.value as DepartmentId | '')}>
          <option value="">Select a team</option>{(Object.keys(departments) as DepartmentId[]).filter((id) => id !== item.departmentId)
            .map((id) => <option key={id} value={id}>{departments[id].name}</option>)}
        </select>
      </label>}
      {config.prompt && <label className="field">{config.prompt}
        <textarea rows={4} maxLength={1000} value={text} onChange={(event) => setText(event.target.value)} />
      </label>}
      <div className="modal-actions"><button type="button" className="button button-outline" onClick={onClose}>Cancel</button>
        <button type="submit" className={`button ${action === 'close' ? 'button-danger' : 'button-primary'}`}>{config.confirm}</button></div>
    </form>
  </Modal>
}

export function StaffCase() {
  const { id } = useParams()
  const { snapshot, act } = useDemo()
  const { displayNameFor } = useAccount()
  const [dialog, setDialog] = useState<DialogAction | null>(null)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string }>()
  const item = snapshot.state.cases.find((candidate) => candidate.id === id)
  if (!item) return <><BackLink to="/staff">Case queue</BackLink><h1>Case unavailable</h1><EmptyState title="This case could not be found">
    <Link to="/staff" className="button button-outline">Return to case queue</Link></EmptyState></>
  const events = snapshot.state.events.filter((event) => event.caseId === item.id)
  const terminal = ['resolved', 'closed', 'withdrawn'].includes(item.status)
  const allowed = (status: SupportCase['status']) => canTransition(item.status, status)
  const save = (command: StaffAction) => {
    act(item.id, command)
    setDialog(null)
    setFeedback({ kind: 'success', message: command.type === 'internal_note' ? 'Internal note saved.' : 'Case updated.' })
  }
  const quick = (command: StaffAction) => {
    try { save(command) } catch (problem) { setFeedback({ kind: 'error', message: errorMessage(problem) }) }
  }

  return <>
    <BackLink to="/staff">Case queue</BackLink>
    <div className="page-heading page-heading-actions">
      <div><span className="reference detail-reference">{item.reference}</span><h1>{concerns[item.concern]}</h1><p>{item.studentName} · Fictional student</p></div>
      <div className="action-row"><PriorityBadge priority={item.priority} /><StatusBadge status={item.status} staff /></div>
    </div>
    {feedback && <Notice kind={feedback.kind}>{feedback.message}</Notice>}
    <div className="staff-detail-grid">
      <div className="staff-detail-stack">
        <section className="panel section-panel"><h2>Request details</h2>
          <dl className="staff-case-fields">
            <div><dt>Self-reported urgency</dt><dd>{urgencies[item.urgency]}</dd></div>
            <div><dt>Consent confirmed</dt><dd><Check size={16} /> {prettyDate(item.consentAt, true)}</dd></div>
            {item.secondaryConcern && <div><dt>Secondary concern</dt><dd>{concerns[item.secondaryConcern]}</dd></div>}
            <div><dt>Routing explanation</dt><dd>{item.routingReason}</dd></div>
            <div><dt>Human route review</dt><dd>{item.needsHumanReview ? 'Requested' : 'Standard staff review'}</dd></div>
            <div><dt>Contact preference</dt><dd>{item.contactPreference === 'email' ? 'Email preference (simulated)' : item.contactPreference === 'portal' ? 'Portal message' : 'No preference'}</dd></div>
            {item.accessibilityNeeds && <div><dt>Accessibility needs</dt><dd>{item.accessibilityNeeds}</dd></div>}
            {item.appointmentPreference && <div><dt>Preferred appointment time</dt><dd>{item.appointmentPreference}</dd></div>}
            {item.note && <div><dt>Student note</dt><dd>{item.note}</dd></div>}
          </dl>
        </section>
        <section className="panel section-panel"><div className="section-heading"><h2>Activity</h2><span className="badge">{events.length} events</span></div>
          <Timeline events={events} />
        </section>
      </div>
      <aside className="panel section-panel case-actions">
        <h2>Assignment and actions</h2>
        <dl className="summary-list">
          <div><dt>Support team</dt><dd>{departments[item.departmentId].name}</dd></div>
          <div><dt>Assignee</dt><dd>{item.assigneeId ? displayNameFor(item.assigneeId) ?? demoStaff.name : 'Unassigned'}</dd></div>
          <div><dt>Created</dt><dd>{prettyDate(item.createdAt, true)}</dd></div>
          <div><dt>Last updated</dt><dd>{prettyDate(item.updatedAt, true)}</dd></div>
        </dl>
        <div className="case-buttons">
          {allowed('acknowledged') && <button type="button" className="button button-primary" onClick={() => quick({ type: 'acknowledge' })}><Check size={17} /> Acknowledge request</button>}
          {allowed('in_progress') && <button type="button" className="button button-primary" onClick={() => quick({ type: 'start' })}><Clock3 size={17} /> Mark in progress</button>}
          {!terminal && <button type="button" className="button button-outline" onClick={() => setDialog('assign')}>Reassign department</button>}
          {!terminal && <button type="button" className="button button-outline" onClick={() => setDialog('update')}>Add student update</button>}
          {allowed('awaiting_student') && <button type="button" className="button button-outline" onClick={() => setDialog('request_information')}>Request information</button>}
          <button type="button" className="button button-outline" onClick={() => setDialog('internal_note')}><ClipboardList size={17} /> Add internal note</button>
          {allowed('resolved') && <button type="button" className="button button-outline" onClick={() => setDialog('resolve')}>Resolve case</button>}
          {allowed('closed') && <button type="button" className="button button-outline" onClick={() => setDialog('close')}>Close case</button>}
        </div>
      </aside>
    </div>
    {dialog && <CaseActionDialog action={dialog} item={item} onClose={() => setDialog(null)} onSave={save} />}
  </>
}
