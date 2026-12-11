import type { CaseEvent, DepartmentId, Priority, Status, SupportCase } from './types.js'

export interface QueueFilters {
  search?: string
  departmentId?: DepartmentId
  status?: Status
  priority?: Priority
  sort?: 'oldest' | 'newest' | 'priority'
}

const priorityRank: Record<Priority, number> = { standard: 0, elevated: 1, urgent_review: 2 }

export function filterQueue(cases: readonly SupportCase[], filters: QueueFilters = {}): SupportCase[] {
  const search = filters.search?.trim().toLowerCase() ?? ''
  return cases.filter((item) =>
    (!filters.departmentId || item.departmentId === filters.departmentId) &&
    (!filters.status || item.status === filters.status) &&
    (!filters.priority || item.priority === filters.priority) &&
    (!search || [item.reference, item.studentName].some((value) => value.toLowerCase().includes(search))),
  ).sort((left, right) => {
    const age = left.createdAt.localeCompare(right.createdAt) || left.reference.localeCompare(right.reference)
    if (filters.sort === 'oldest') return age
    if (filters.sort === 'priority') return priorityRank[right.priority] - priorityRank[left.priority] || age
    return -age
  })
}

export function queueCounts(cases: readonly SupportCase[]) {
  return {
    new: cases.filter((item) => item.status === 'submitted').length,
    active: cases.filter((item) => item.status === 'acknowledged' || item.status === 'in_progress').length,
    needsAttention: cases.filter((item) =>
      !['resolved', 'closed', 'withdrawn'].includes(item.status) &&
      (item.needsHumanReview || item.priority === 'urgent_review' || item.status === 'awaiting_student'),
    ).length,
    resolved: cases.filter((item) => item.status === 'resolved' || item.status === 'closed').length,
  }
}

export function acknowledgementSummary(cases: readonly SupportCase[], events: readonly CaseEvent[]) {
  const submittedAt = new Map(cases.map((item) => [item.id, Date.parse(item.createdAt)]))
  const minutesByCase = new Map<string, number>()
  for (const event of events) {
    const start = submittedAt.get(event.caseId)
    if (event.type !== 'acknowledge' || start === undefined || minutesByCase.has(event.caseId)) continue
    minutesByCase.set(event.caseId, Math.max(0, Date.parse(event.createdAt) - start) / 60_000)
  }
  const minutes = [...minutesByCase.values()].sort((left, right) => left - right)
  const middle = Math.floor(minutes.length / 2)
  const upper = minutes[middle]
  const median = upper === undefined || minutes.length % 2 !== 0 ? upper : (minutes[middle - 1]! + upper) / 2
  return { count: minutes.length, medianMinutes: median }
}
