import { useState } from 'react'
import { ArrowRight, Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDemo } from '../../app/demo'
import { useLocalPreference } from '../../app/preferences'
import { Modal, prettyDate } from '../../components/ui'
import { studentCases } from '../../domain/cases.js'

function stringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string')
}

export function Notifications() {
  const { snapshot: { state } } = useDemo()
  const [readIds, setReadIds] = useLocalPreference<string[]>('campuscare.notifications', [], stringList)
  const [open, setOpen] = useState(false)
  const cases = new Map(studentCases(state).map((item) => [item.id, item]))
  const updates = state.events.filter((event) =>
    cases.has(event.caseId) && event.actorRole === 'staff' && event.visibility === 'student',
  ).reverse().slice(0, 8)
  const read = new Set(readIds)
  const unread = updates.filter((event) => !read.has(event.id)).length

  return <>
    <button className="icon-button notification-trigger" type="button" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <Bell size={20} />{unread > 0 && <span className="notification-dot" />}
    </button>
    {open && <Modal title="Notifications" onClose={() => setOpen(false)}>
      {updates.length ? <>
        <ul className="notification-list">
          {updates.map((event) => <li key={event.id}>
            <Link to={`/requests/${event.caseId}`} onClick={() => {
              setReadIds([...new Set([...readIds, event.id])])
              setOpen(false)
            }}>
              <span className="notification-copy">
                <span><strong className="reference">{cases.get(event.caseId)?.reference}</strong>
                  {!read.has(event.id) && <span className="badge">Unread</span>}</span>
                <span>{event.message}</span><time dateTime={event.createdAt}>{prettyDate(event.createdAt, true)}</time>
              </span>
              <ArrowRight size={17} />
            </Link>
          </li>)}
        </ul>
        {unread > 0 && <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setReadIds(updates.map((event) => event.id))}>Mark all as read</button></div>}
      </> : <p>Updates from your support team will appear here.</p>}
    </Modal>}
  </>
}
