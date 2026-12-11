import { useState } from 'react'
import { ArrowRight, CalendarClock, Check, ChevronRight, ClipboardList, Plus } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useDemo } from '../../app/demo'
import { Timeline } from '../../components/Timeline'
import { BackLink, EmptyState, errorMessage, Modal, Notice, prettyDate, PriorityBadge, StatusBadge } from '../../components/ui'
import { canTransition, studentCaseDetail, studentCases } from '../../domain/cases.js'
import { concerns, departments } from '../../domain/types.js'

export function RequestList() {
  const { snapshot } = useDemo()
  const [filter, setFilter] = useState('all')
  const cases = studentCases(snapshot.state).slice().reverse()
  const terminal = ['resolved', 'closed', 'withdrawn']
  const visible = cases.filter((item) => filter === 'all' || (filter === 'past') === terminal.includes(item.status))
  return <div className="wrap page">
    <div className="page-heading page-heading-actions"><div><h1>My requests</h1><p>See where your requests are and follow updates from support teams.</p></div>
      <Link className="button button-primary" to="/request/new"><Plus size={19} /> New support request</Link>
    </div>
    <div className="segmented" role="group" aria-label="Filter requests">
      {[['all', 'All requests'], ['current', 'Current'], ['past', 'Past']].map(([key, label]) =>
        <button key={key} className={filter === key ? 'selected' : ''} type="button" aria-pressed={filter === key} onClick={() => setFilter(key!)}>{label}</button>,
      )}
    </div>
    {visible.length ? <ul className="request-list">
      {visible.map((item) => <li key={item.id}>
        <Link className="panel request-row" to={`/requests/${item.id}`}>
          <span className="feature-icon"><ClipboardList size={23} /></span>
          <div className="request-name"><span className="reference">{item.reference}</span><strong>{concerns[item.concern]}</strong><span>{departments[item.departmentId].name}</span></div>
          <div className="request-dates"><span>Created {prettyDate(item.createdAt, true)}</span><span>Updated {prettyDate(item.updatedAt, true)}</span></div>
          <StatusBadge status={item.status} /><ChevronRight className="row-arrow" size={19} />
        </Link>
      </li>)}
    </ul> : <EmptyState title={filter === 'past' ? 'No past requests' : filter === 'current' ? 'No current requests' : 'No support requests yet'}>
      <p>{filter === 'past' ? 'Completed and withdrawn requests will appear here.' : 'When you send a support request, you can follow it here.'}</p>
      <Link className="button button-outline" to="/request/new">Start a support request</Link>
    </EmptyState>}
  </div>
}

export function RequestDetail({ confirmation = false }: { confirmation?: boolean }) {
  const { id } = useParams()
  const { snapshot, withdraw } = useDemo()
  const [confirmWithdrawal, setConfirmWithdrawal] = useState(false)
  const [error, setError] = useState('')
  const detail = id ? studentCaseDetail(snapshot.state, id) : undefined
  if (!detail) return <div className="wrap page narrow-page">
    <BackLink to="/requests">My requests</BackLink>
    <h1>Request unavailable</h1>
    <EmptyState title="This request could not be found"><p>Open My requests to find a request in your demo account.</p><Link className="button button-outline" to="/requests">View my requests</Link></EmptyState>
  </div>
  const { item, events } = detail

  if (confirmation) return <div className="wrap page narrow-page">
    <section className="panel confirmation-panel">
      <span className="feature-icon success-icon"><Check size={32} /></span>
      <h1>Request sent in the demo</h1>
      <p>No real department has been notified.</p>
      <dl className="review-list">
        <div><dt>Reference</dt><dd className="reference">{item.reference}</dd></div>
        <div><dt>Support team</dt><dd>{departments[item.departmentId].name}</dd></div>
        <div><dt>Status</dt><dd><StatusBadge status={item.status} /></dd></div>
      </dl>
      <p>Use your reference to follow the request and see any staff updates.</p>
      <div className="action-row"><Link className="button button-primary" to={`/requests/${item.id}`}>Track request <ArrowRight size={18} /></Link>
        <Link className="button button-outline" to="/">Return home</Link></div>
    </section>
  </div>

  return <div className="wrap page student-detail">
    <BackLink to="/requests">My requests</BackLink>
    <div className="page-heading page-heading-actions">
      <div><div className="reference detail-reference">{item.reference}</div><h1>{concerns[item.concern]}</h1><p>{departments[item.departmentId].name}</p></div>
      <StatusBadge status={item.status} />
    </div>
    <div className="student-detail-grid">
      <section className="panel section-panel">
        <h2>Request activity</h2>
        <Timeline events={events} />
      </section>
      <aside className="panel section-panel">
        <h2>Request details</h2><dl className="summary-list">
          <div><dt>Priority</dt><dd><PriorityBadge priority={item.priority} /></dd></div>
          <div><dt><CalendarClock size={16} /> Submitted</dt><dd>{prettyDate(item.createdAt, true)}</dd></div>
          <div><dt>Last updated</dt><dd>{prettyDate(item.updatedAt, true)}</dd></div>
          <div><dt>Why this team</dt><dd>{item.routingReason}</dd></div>
        </dl>
        {canTransition(item.status, 'withdrawn') && <button type="button" className="button button-outline withdraw-button" onClick={() => {
          setError('')
          setConfirmWithdrawal(true)
        }}>Withdraw request</button>}
      </aside>
    </div>
    {confirmWithdrawal && <Modal title="Withdraw this request?" onClose={() => setConfirmWithdrawal(false)}>
      <p>The support team will see that you withdrew it. The request history will remain in the demo.</p>
      {error && <Notice kind="error">{error}</Notice>}
      <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setConfirmWithdrawal(false)}>Keep request</button>
        <button type="button" className="button button-danger" onClick={() => {
          try {
            withdraw(item.id)
            setConfirmWithdrawal(false)
          } catch (problem) {
            setError(errorMessage(problem))
          }
        }}>Withdraw request</button></div>
    </Modal>}
  </div>
}
