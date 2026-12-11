import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CircleAlert, CircleCheck, HeartHandshake, Inbox, Info, X } from 'lucide-react'
import { priorities, statuses } from '../domain/types.js'
import type { Priority, Status } from '../domain/types.js'

export function Brand() {
  return <Link to="/" className="brand" aria-label="CampusCare home">
    <span className="brand-mark"><HeartHandshake size={22} strokeWidth={1.8} /></span>
    <span>Campus<span>Care</span></span>
  </Link>
}

export function StatusBadge({ status, staff = false }: { status: Status; staff?: boolean }) {
  return <span className={`badge status-${status}`}><span className="status-dot" />
    {staff && status === 'awaiting_student' ? 'Awaiting student' : statuses[status]}
  </span>
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`badge priority-${priority}`}><span className="status-dot" />{priorities[priority]}</span>
}

export function Notice({ kind = 'info', children }: { kind?: 'info' | 'error' | 'success'; children: ReactNode }) {
  const Icon = kind === 'error' ? CircleAlert : kind === 'success' ? CircleCheck : Info
  return <div className={`notice notice-${kind}`} role={kind === 'error' ? 'alert' : 'status'}><Icon size={19} /> <div>{children}</div></div>
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return <div className="empty-state"><span className="feature-icon"><Inbox size={23} /></span><h2>{title}</h2>{children}</div>
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="back-link" to={to}><ArrowLeft size={17} /> {children}</Link>
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => { node?.close() }
  }, [])
  return <dialog ref={dialog} className="modal" aria-labelledby="modal-title" onCancel={(event) => {
    event.preventDefault()
    onClose()
  }}>
    <div className="modal-header"><h2 id="modal-title">{title}</h2>
      <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={20} /></button>
    </div>
    {children}
  </dialog>
}

export function prettyDate(value: string, includeTime = false) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    ...(includeTime ? { timeStyle: 'short' } : {}),
  }).format(new Date(value))
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}
