import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { createDemoRepository, STORAGE_KEY } from '../dist/data/repository.js'
import { createSeed } from '../dist/data/seed.js'
import { studentCaseDetail, studentCases } from '../dist/domain/cases.js'
import { acknowledgementSummary, filterQueue, queueCounts } from '../dist/domain/queue.js'

const request = {
  submissionId: 'demo-walkthrough',
  concern: 'wellbeing',
  urgency: 'soon',
  consent: true,
}

function fixture(initial = new Map()) {
  const storage = {
    getItem: (key) => initial.get(key) ?? null,
    setItem: (key, value) => initial.set(key, value),
  }
  let time = Date.parse('2026-12-11T04:00:00.000Z')
  const context = () => ({ timestamp: new Date(time += 1000).toISOString(), newId: randomUUID })
  const open = () => createDemoRepository(storage, context)
  return { open, repository: open() }
}

test('submission requires consent and valid inputs, with no writes for immediate danger', () => {
  const { repository } = fixture()
  const before = repository.snapshot()
  assert.throws(() => repository.submit({ ...request, consent: false }), /confirm/i)
  assert.throws(() => repository.submit({ ...request, urgency: 'immediate' }), /immediate-help/i)
  assert.throws(() => repository.submit({ ...request, note: 'x'.repeat(501) }), /500 characters/i)
  assert.throws(() => repository.submit({ ...request, contactPreference: 'phone' }), /contact preference/i)
  assert.deepEqual(repository.snapshot(), before)
})

test('submitting creates a unique reference and one event, including after retry or reload', () => {
  const { repository, open } = fixture()
  const item = repository.submit(request)
  assert.match(item.reference, /^CC-2026-\d{4}$/)
  assert.equal(item.departmentId, 'counselling')
  assert.equal(item.priority, 'elevated')
  assert.equal(item.status, 'submitted')
  assert.equal(repository.submit(request).id, item.id)
  const reopened = open()
  assert.equal(reopened.submit(request).id, item.id)
  const second = reopened.submit({ ...request, submissionId: 'another-request' })
  assert.notEqual(second.reference, item.reference)
  const { state } = reopened.snapshot()
  assert.equal(state.events.filter((event) => event.caseId === item.id).length, 1)
  assert.equal(filterQueue(state.cases, { search: item.reference })[0].id, item.id)
})

test('staff updates reach student tracking while internal notes and other student cases stay private', () => {
  const { repository, open } = fixture()
  const item = repository.submit(request)
  repository.act(item.id, { type: 'acknowledge' })
  repository.act(item.id, { type: 'update', message: 'We will review your preferred next steps.' })
  repository.act(item.id, { type: 'internal_note', message: 'Synthetic internal note.' })
  const { state } = open().snapshot()
  const detail = studentCaseDetail(state, item.id)
  assert.equal(detail.item.status, 'acknowledged')
  assert.deepEqual(detail.events.map((event) => event.type), ['submitted', 'acknowledge', 'update'])
  assert.equal(detail.events.at(-1).message, 'We will review your preferred next steps.')
  assert.ok(studentCases(state).every((candidate) => candidate.studentId === 'ananya'))
  assert.equal(studentCaseDetail(state, state.cases.find((candidate) => candidate.studentId === 'arjun').id), undefined)
  assert.equal(studentCaseDetail(state, 'missing'), undefined)
})

test('reassignment preserves prior history, keeps the reason internal and moves the request', () => {
  const { repository } = fixture()
  const item = repository.submit(request)
  repository.act(item.id, { type: 'acknowledge' })
  const before = repository.snapshot().state
  assert.throws(() => repository.act(item.id, { type: 'assign', departmentId: 'coordination', reason: ' ' }), /reason is required/i)
  assert.deepEqual(repository.snapshot().state, before)
  repository.act(item.id, { type: 'assign', departmentId: 'coordination', reason: 'Review overlapping support needs.' })
  const { state } = repository.snapshot()
  const detail = studentCaseDetail(state, item.id)
  assert.equal(detail.item.departmentId, 'coordination')
  assert.equal(detail.item.createdAt, item.createdAt)
  assert.equal(detail.item.status, 'acknowledged')
  assert.equal(detail.item.assigneeId, undefined)
  assert.ok(detail.item.updatedAt > item.updatedAt)
  assert.deepEqual(state.events.slice(0, before.events.length), before.events)
  assert.equal(state.events.at(-1).message, 'Review overlapping support needs.')
  assert.equal(state.events.at(-1).visibility, 'internal')
  assert.match(detail.events.at(-1).message, /Student Support Coordination/)
})

test('invalid transitions fail, resolution requires a summary, and completed work cannot reopen', () => {
  const { repository } = fixture()
  const item = repository.submit(request)
  assert.throws(() => repository.act(item.id, { type: 'start' }), /current request status/i)
  repository.act(item.id, { type: 'acknowledge' })
  assert.throws(() => repository.act(item.id, { type: 'acknowledge' }), /current request status/i)
  repository.act(item.id, { type: 'request_information', message: 'What would you like help with first?' })
  repository.act(item.id, { type: 'start' })
  assert.throws(() => repository.act(item.id, { type: 'resolve', summary: '' }), /summary is required/i)
  repository.act(item.id, { type: 'resolve', summary: 'Shared next steps.' })
  assert.throws(() => repository.withdraw(item.id), /current request status/i)
  repository.act(item.id, { type: 'close' })
  assert.throws(() => repository.act(item.id, { type: 'start' }), /current request status/i)
})

test('withdrawal retains the record and cannot affect another student’s request', () => {
  const { repository } = fixture()
  const item = repository.submit(request)
  const other = repository.snapshot().state.cases.find((candidate) => candidate.studentId !== 'ananya')
  assert.throws(() => repository.withdraw(other.id), /not found/i)
  repository.withdraw(item.id)
  const detail = studentCaseDetail(repository.snapshot().state, item.id)
  assert.equal(detail.item.status, 'withdrawn')
  assert.deepEqual(detail.events.map((event) => event.type), ['submitted', 'withdrawn'])
})

test('queue search, filters, sorting, counts and empty results use the same cases', () => {
  const { cases } = createSeed()
  assert.equal(filterQueue(cases, { search: '  aRuN  ' }).length, 0)
  assert.equal(filterQueue(cases, { search: '  arjun  ' })[0].studentId, 'arjun')
  assert.equal(filterQueue(cases, { departmentId: 'financial_aid', status: 'awaiting_student', priority: 'elevated' }).length, 1)
  assert.equal(filterQueue(cases, { sort: 'oldest' })[0].studentId, 'ananya')
  assert.equal(filterQueue(cases, { sort: 'newest' })[0].studentId, 'tara')
  assert.equal(filterQueue(cases, { sort: 'priority' })[0].studentId, 'leela')
  assert.deepEqual(queueCounts(cases), { new: 2, active: 1, needsAttention: 3, resolved: 1 })
})

test('response sample uses time to the first acknowledgement and excludes unacknowledged cases', () => {
  const { cases, events } = createSeed()
  assert.deepEqual(acknowledgementSummary(cases, events), { count: 3, medianMinutes: 60 })
  assert.deepEqual(acknowledgementSummary(cases, []), { count: 0, medianMinutes: undefined })
})

test('reset restores exactly the same seed state and persists on reload', () => {
  const { repository, open } = fixture()
  repository.submit(request)
  repository.reset()
  assert.deepEqual(repository.snapshot(), { state: createSeed(), persistence: 'saved' })
  assert.deepEqual(open().snapshot(), repository.snapshot())
})

test('malformed and unsupported stored snapshots recover safely', () => {
  for (const raw of ['{', JSON.stringify({ ...createSeed(), version: 2 }),
    JSON.stringify({ ...createSeed(), events: [{ message: 'invalid' }] })]) {
    const { repository, open } = fixture(new Map([[STORAGE_KEY, raw]]))
    assert.deepEqual(repository.snapshot(), { state: createSeed(), persistence: 'recovered' })
    assert.equal(open().snapshot().persistence, 'saved')
  }
})

test('unavailable storage keeps the current session functional and reports the fallback', () => {
  const inaccessible = () => { throw new Error('storage unavailable') }
  const repository = createDemoRepository({ getItem: inaccessible, setItem: inaccessible })
  const item = repository.submit(request)
  assert.equal(repository.snapshot().persistence, 'session_only')
  assert.equal(studentCaseDetail(repository.snapshot().state, item.id).item.reference, item.reference)
  repository.reset()
  assert.deepEqual(repository.snapshot().state, createSeed())
})
