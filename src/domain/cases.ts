import { chooseRoute, recommend } from './routing.js'
import { demoStaff, demoStudent, departments, isOwnKey } from './types.js'
import type { CaseEvent, DemoState, RequestInput, StaffAction, Status, SupportCase } from './types.js'

const transitions: Readonly<Record<Status, readonly Status[]>> = {
  submitted: ['acknowledged', 'withdrawn'],
  acknowledged: ['in_progress', 'awaiting_student', 'withdrawn'],
  in_progress: ['awaiting_student', 'resolved', 'withdrawn'],
  awaiting_student: ['in_progress', 'withdrawn'],
  resolved: ['closed'],
  closed: [],
  withdrawn: [],
}

const terminalStatuses: readonly Status[] = ['resolved', 'closed', 'withdrawn']

export interface MutationContext {
  timestamp: string
  newId: () => string
}

export function canTransition(from: Status, to: Status): boolean {
  return transitions[from].includes(to)
}

function text(value: unknown, label: string, maximum: number, required = false): string | undefined {
  if (!required && (value === undefined || value === '')) return undefined
  if (typeof value !== 'string') throw new Error(`Enter a valid ${label.toLowerCase()}.`)
  const trimmed = value.trim()
  if (required && !trimmed) throw new Error(`${label} is required.`)
  if (trimmed.length > maximum) throw new Error(`${label} must be ${maximum} characters or fewer.`)
  return trimmed || undefined
}

function requiredText(value: string, label: string): string {
  return text(value, label, 1000, true)!
}

function nextReference(cases: readonly SupportCase[], timestamp: string): string {
  const prefix = `CC-${timestamp.slice(0, 4)}-`
  const last = cases.reduce((max, item) => item.reference.startsWith(prefix)
    ? Math.max(max, Number(item.reference.slice(prefix.length)))
    : max, 0)
  return prefix + String(last + 1).padStart(4, '0')
}

export function submitCase(
  state: DemoState,
  input: RequestInput,
  context: MutationContext,
  student = demoStudent,
): { state: DemoState; item: SupportCase } {
  const recommendation = recommend(input)
  if (input.urgency === 'immediate' || recommendation.immediateHelp) {
    throw new Error('Open the immediate-help guidance for this selection.')
  }
  if (input.consent !== true) throw new Error('Confirm what will be shared before sending your request.')
  if (typeof input.submissionId !== 'string' || !input.submissionId.trim() || input.submissionId.length > 80) {
    throw new Error('Start a new request before submitting.')
  }
  const existing = state.cases.find((item) => item.studentId === student.id && item.submissionId === input.submissionId)
  if (existing) return { state, item: existing }
  if (input.contactPreference !== undefined && input.contactPreference !== 'portal' && input.contactPreference !== 'email') {
    throw new Error('Choose a valid contact preference.')
  }
  const route = chooseRoute(recommendation, input.routeChoice)
  const accessibilityNeeds = text(input.accessibilityNeeds, 'Accessibility preference', 250)
  const note = text(input.note, 'Note', 500)
  const appointmentPreference = text(input.appointmentPreference, 'Appointment preference', 120)
  const item: SupportCase = {
    id: context.newId(),
    reference: nextReference(state.cases, context.timestamp),
    submissionId: input.submissionId,
    studentId: student.id,
    studentName: student.name,
    concern: input.concern,
    urgency: input.urgency,
    priority: route.priority,
    departmentId: route.departmentId,
    routingReason: route.explanation,
    needsHumanReview: route.needsHumanReview,
    consentAt: context.timestamp,
    status: 'submitted',
    createdAt: context.timestamp,
    updatedAt: context.timestamp,
    ...(input.secondaryConcern && { secondaryConcern: input.secondaryConcern }),
    ...(input.contactPreference && { contactPreference: input.contactPreference }),
    ...(accessibilityNeeds && { accessibilityNeeds }),
    ...(note && { note }),
    ...(appointmentPreference && { appointmentPreference }),
  }
  const event: CaseEvent = {
    id: context.newId(), caseId: item.id, actorId: student.id, actorRole: 'student',
    type: 'submitted', visibility: 'student', message: `Request sent to ${departments[item.departmentId].name} in the demo.`,
    createdAt: context.timestamp,
  }
  return { state: { ...state, cases: [...state.cases, item], events: [...state.events, event] }, item }
}

export function changeCase(
  state: DemoState,
  id: string,
  action: StaffAction | { type: 'withdraw' },
  context: MutationContext,
): DemoState {
  const item = state.cases.find((candidate) => candidate.id === id)
  if (!item || (action.type === 'withdraw' && item.studentId !== demoStudent.id)) throw new Error('Request not found.')

  const next = { ...item, updatedAt: context.timestamp }
  let message: string
  let internalMessage: string | undefined
  let visibility: CaseEvent['visibility'] = 'student'
  switch (action.type) {
    case 'acknowledge':
      next.status = 'acknowledged'
      next.assigneeId ??= demoStaff.id
      message = 'A staff member acknowledged your request.'
      break
    case 'start':
      next.status = 'in_progress'
      next.assigneeId ??= demoStaff.id
      message = 'A staff member is working on your request.'
      break
    case 'request_information':
      next.status = 'awaiting_student'
      message = requiredText(action.message, 'Information request')
      break
    case 'assign':
      if (terminalStatuses.includes(item.status)) throw new Error('This request is already complete.')
      if (!isOwnKey(departments, action.departmentId)) throw new Error('Choose a valid support team.')
      if (action.departmentId === item.departmentId) throw new Error('Choose a different support team.')
      internalMessage = requiredText(action.reason, 'Reassignment reason')
      next.departmentId = action.departmentId
      delete next.assigneeId
      next.routingReason = `Staff moved your request to ${departments[next.departmentId].name}.`
      message = next.routingReason
      break
    case 'update':
      if (terminalStatuses.includes(item.status)) throw new Error('This request is already complete.')
      message = requiredText(action.message, 'Student update')
      break
    case 'internal_note':
      message = requiredText(action.message, 'Internal note')
      visibility = 'internal'
      break
    case 'resolve':
      next.status = 'resolved'
      message = requiredText(action.summary, 'Resolution summary')
      break
    case 'close':
      next.status = 'closed'
      message = 'Your request was closed.'
      break
    case 'withdraw':
      next.status = 'withdrawn'
      message = 'You withdrew this request.'
      break
    default:
      throw new Error('Choose a valid case action.')
  }

  if ((next.status !== item.status && !canTransition(item.status, next.status)) ||
      (next.status === item.status && !['assign', 'update', 'internal_note'].includes(action.type))) {
    throw new Error('This action is unavailable for the current request status.')
  }

  const event: CaseEvent = {
    id: context.newId(), caseId: id,
    actorId: action.type === 'withdraw' ? demoStudent.id : demoStaff.id,
    actorRole: action.type === 'withdraw' ? 'student' : 'staff',
    type: action.type === 'withdraw' ? 'withdrawn' : action.type,
    message, visibility, createdAt: context.timestamp,
  }
  const events = [...state.events, event]
  if (internalMessage) {
    events.push({ ...event, id: context.newId(), message: internalMessage, visibility: 'internal' })
  }
  return { ...state, cases: state.cases.map((candidate) => candidate.id === id ? next : candidate), events }
}

export function studentCases(state: DemoState): SupportCase[] {
  return state.cases.filter((item) => item.studentId === demoStudent.id)
}

export function studentCaseDetail(state: DemoState, id: string) {
  const item = studentCases(state).find((candidate) => candidate.id === id)
  if (!item) return undefined
  return { item, events: state.events.filter((event) => event.caseId === id && event.visibility === 'student') }
}
