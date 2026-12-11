export const concerns = {
  wellbeing: 'Emotional wellbeing',
  academic: 'Academic difficulties',
  financial: 'Financial difficulties',
  accessibility: 'Accessibility or disability support',
  welfare: 'Accommodation or basic needs',
  unsure: 'Not sure',
} as const

export const urgencies = {
  routine: 'I can wait for a routine response',
  soon: 'I would like support soon',
  today: 'I need help today',
  immediate: 'I or someone else may be in immediate danger',
  unsure: 'I’m not sure how soon I need help',
} as const

export const priorities = {
  standard: 'Standard',
  elevated: 'Elevated',
  urgent_review: 'Urgent human review',
} as const

export const statuses = {
  submitted: 'Submitted',
  acknowledged: 'Acknowledged',
  in_progress: 'In progress',
  awaiting_student: 'Awaiting your reply',
  resolved: 'Resolved',
  closed: 'Closed',
  withdrawn: 'Withdrawn',
} as const

export type Concern = keyof typeof concerns
export type Urgency = keyof typeof urgencies
export type Priority = keyof typeof priorities
export type Status = keyof typeof statuses
export type ContactPreference = 'portal' | 'email'

export const departments = {
  counselling: { name: 'Student Counselling', description: 'Support with emotional wellbeing, stress and personal concerns.' },
  advising: { name: 'Academic Advising', description: 'Help with coursework, study planning and academic difficulties.' },
  financial_aid: { name: 'Financial Aid & Scholarships', description: 'Help with education costs, financial difficulties and funding options.' },
  accessibility: { name: 'Accessibility Services', description: 'Help with access needs, accommodations and barriers to participation.' },
  welfare: { name: 'Student Welfare & Residence Support', description: 'Help with housing, food and other basic needs.' },
  coordination: { name: 'Student Support Coordination', description: 'Guidance when the right department is unclear or several concerns overlap.' },
} as const

export type DepartmentId = keyof typeof departments
export type Department = { id: DepartmentId; name: string; description: string }

export interface RequestInput {
  submissionId: string
  concern: Concern
  secondaryConcern?: Concern
  urgency: Urgency
  contactPreference?: ContactPreference
  accessibilityNeeds?: string
  note?: string
  appointmentPreference?: string
  routeChoice?: 'suggested' | 'alternative' | 'human_review'
  consent: boolean
}

export interface SupportCase {
  id: string
  reference: string
  studentId: string
  studentName: string
  submissionId: string
  concern: Concern
  secondaryConcern?: Concern
  urgency: Exclude<Urgency, 'immediate'>
  priority: Priority
  departmentId: DepartmentId
  assigneeId?: string
  routingReason: string
  needsHumanReview: boolean
  contactPreference?: ContactPreference
  accessibilityNeeds?: string
  note?: string
  appointmentPreference?: string
  consentAt: string
  status: Status
  createdAt: string
  updatedAt: string
}

export type StaffAction =
  | { type: 'acknowledge' }
  | { type: 'start' }
  | { type: 'request_information'; message: string }
  | { type: 'assign'; departmentId: DepartmentId; reason: string }
  | { type: 'update'; message: string }
  | { type: 'internal_note'; message: string }
  | { type: 'resolve'; summary: string }
  | { type: 'close' }

export interface CaseEvent {
  id: string
  caseId: string
  actorId: string
  actorRole: 'student' | 'staff' | 'system'
  type: 'submitted' | 'withdrawn' | StaffAction['type']
  message: string
  visibility: 'student' | 'internal'
  createdAt: string
}

export interface DemoState {
  version: 1
  cases: SupportCase[]
  events: CaseEvent[]
}

export const demoStudent = { id: 'ananya', name: 'Ananya Rao' }
export const demoStaff = { id: 'meera', name: 'Meera Iyer' }

export function isOwnKey<T extends object>(record: T, value: unknown): value is Extract<keyof T, string> {
  return typeof value === 'string' && Object.hasOwn(record, value)
}
