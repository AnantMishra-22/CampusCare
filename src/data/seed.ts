import { changeCase, submitCase } from '../domain/cases.js'
import { demoStudent } from '../domain/types.js'
import type { Concern, DemoState, StaffAction, Urgency } from '../domain/types.js'

const records: Array<{
  student: { id: string; name: string }
  concern: Concern
  urgency: Exclude<Urgency, 'immediate'>
  actions: StaffAction[]
}> = [
  { student: demoStudent, concern: 'academic', urgency: 'routine', actions: [
    { type: 'acknowledge' }, { type: 'start' },
    { type: 'update', message: 'We can help you make a study plan for your upcoming coursework.' },
  ] },
  { student: { id: 'arjun', name: 'Arjun Sen' }, concern: 'financial', urgency: 'soon', actions: [
    { type: 'acknowledge' }, { type: 'request_information', message: 'Which type of education cost would you like help with?' },
  ] },
  { student: { id: 'leela', name: 'Leela Das' }, concern: 'welfare', urgency: 'today', actions: [] },
  { student: { id: 'ibrahim', name: 'Ibrahim Khan' }, concern: 'accessibility', urgency: 'routine', actions: [
    { type: 'acknowledge' }, { type: 'start' },
    { type: 'resolve', summary: 'We shared the process for requesting classroom accommodations.' },
  ] },
  { student: { id: 'tara', name: 'Tara Menon' }, concern: 'unsure', urgency: 'unsure', actions: [] },
]

export function createSeed(): DemoState {
  let state: DemoState = { version: 1, cases: [], events: [] }
  let sequence = 0
  const newId = () => `00000000-0000-4000-8000-${String(++sequence).padStart(12, '0')}`

  records.forEach(({ student, concern, urgency, actions }, index) => {
    const day = String(index + 1).padStart(2, '0')
    const result = submitCase(state, {
      submissionId: `seed-${student.id}`, concern, urgency, contactPreference: 'portal', consent: true,
    }, { newId, timestamp: `2026-12-${day}T04:00:00.000Z` }, student)
    state = result.state

    actions.forEach((action, actionIndex) => {
      const hour = String(5 + actionIndex).padStart(2, '0')
      state = changeCase(state, result.item.id, action, { newId, timestamp: `2026-12-${day}T${hour}:00:00.000Z` })
    })
  })
  return state
}
