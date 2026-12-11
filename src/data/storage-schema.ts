import { concerns, departments, isOwnKey, priorities, statuses, urgencies } from '../domain/types.js'
import type { CaseEvent, DemoState, SupportCase } from '../domain/types.js'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isText(value: unknown, maximum = 1000): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maximum
}

function optionalText(value: unknown, maximum: number): boolean {
  return value === undefined || isText(value, maximum)
}

function isTimestamp(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(value)
}

function isCase(value: unknown): value is SupportCase {
  return isRecord(value) &&
    isId(value.id) && typeof value.reference === 'string' && /^CC-\d{4}-\d{4,12}$/.test(value.reference) &&
    isText(value.submissionId, 80) && isText(value.studentId, 100) && isText(value.studentName, 100) &&
    isOwnKey(concerns, value.concern) && (value.secondaryConcern === undefined || isOwnKey(concerns, value.secondaryConcern)) &&
    isOwnKey(urgencies, value.urgency) && value.urgency !== 'immediate' && isOwnKey(priorities, value.priority) &&
    isOwnKey(departments, value.departmentId) && optionalText(value.assigneeId, 100) && isText(value.routingReason) &&
    typeof value.needsHumanReview === 'boolean' &&
    (value.contactPreference === undefined || value.contactPreference === 'portal' || value.contactPreference === 'email') &&
    optionalText(value.accessibilityNeeds, 250) && optionalText(value.note, 500) && optionalText(value.appointmentPreference, 120) &&
    isTimestamp(value.consentAt) && isOwnKey(statuses, value.status) && isTimestamp(value.createdAt) && isTimestamp(value.updatedAt)
}

const eventTypes = new Set<unknown>([
  'submitted', 'withdrawn', 'acknowledge', 'start', 'request_information', 'assign', 'update', 'internal_note', 'resolve', 'close',
])

function isEvent(value: unknown): value is CaseEvent {
  return isRecord(value) && isId(value.id) && isId(value.caseId) && isText(value.actorId, 100) &&
    (value.actorRole === 'student' || value.actorRole === 'staff' || value.actorRole === 'system') &&
    eventTypes.has(value.type) && isText(value.message) &&
    (value.visibility === 'internal' || (value.visibility === 'student' && value.type !== 'internal_note')) &&
    isTimestamp(value.createdAt)
}

export function decodeState(raw: string): DemoState {
  const data: unknown = JSON.parse(raw)
  if (!isRecord(data) || data.version !== 1 ||
      !Array.isArray(data.cases) || !data.cases.every(isCase) || !Array.isArray(data.events) || !data.events.every(isEvent)) {
    throw new Error('Unsupported or invalid CampusCare data.')
  }
  const caseIds = new Set(data.cases.map((item) => item.id))
  const references = new Set(data.cases.map((item) => item.reference))
  const submissionKeys = new Set(data.cases.map((item) => JSON.stringify([item.studentId, item.submissionId])))
  const eventIds = new Set(data.events.map((event) => event.id))
  if (caseIds.size !== data.cases.length || references.size !== data.cases.length ||
      submissionKeys.size !== data.cases.length || eventIds.size !== data.events.length ||
      data.events.some((event) => !caseIds.has(event.caseId))) {
    throw new Error('CampusCare data contains duplicate or missing records.')
  }
  return { version: 1, cases: data.cases, events: data.events }
}
