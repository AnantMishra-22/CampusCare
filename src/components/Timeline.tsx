import { Check, ClipboardList, LockKeyhole, MessageSquare, MoveRight } from 'lucide-react'
import type { CaseEvent } from '../domain/types.js'
import { prettyDate } from './ui'

const labels: Record<CaseEvent['type'], string> = {
  submitted: 'Request submitted',
  acknowledge: 'Request acknowledged',
  start: 'Work started',
  request_information: 'Information requested',
  assign: 'Team changed',
  update: 'Staff update',
  internal_note: 'Internal note',
  resolve: 'Request resolved',
  close: 'Request closed',
  withdrawn: 'Request withdrawn',
}

export function Timeline({ events }: { events: CaseEvent[] }) {
  if (!events.length) return <p className="muted">No activity to show yet.</p>
  return <ol className="timeline">
    {events.map((event) => {
      const Icon = event.visibility === 'internal' ? LockKeyhole
        : event.type === 'submitted' ? ClipboardList
        : event.type === 'assign' ? MoveRight
        : event.type === 'acknowledge' || event.type === 'resolve' ? Check : MessageSquare
      return <li key={event.id}>
        <span className="timeline-icon"><Icon size={16} /></span>
        <div className="timeline-body"><div className="timeline-heading"><strong>{labels[event.type]}</strong>
          {event.visibility === 'internal' && <span className="badge">Staff only</span>}
          <time dateTime={event.createdAt}>{prettyDate(event.createdAt, true)}</time>
        </div><p>{event.message}</p></div>
      </li>
    })}
  </ol>
}
