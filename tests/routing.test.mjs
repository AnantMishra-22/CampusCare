import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chooseRoute, recommend } from '../dist/domain/routing.js'

const routes = [
  ['wellbeing', 'counselling'],
  ['academic', 'advising'],
  ['financial', 'financial_aid'],
  ['accessibility', 'accessibility'],
  ['welfare', 'welfare'],
  ['unsure', 'coordination'],
]

for (const [concern, departmentId] of routes) {
  test(`routes ${concern} to ${departmentId} with an explanation`, () => {
    const route = recommend({ concern, urgency: 'routine' })
    assert.equal(route.departmentId, departmentId)
    assert.ok(route.explanation.length > 20)
    assert.equal(route.needsHumanReview, concern === 'unsure')
  })
}

for (const [urgency, priority, needsHumanReview] of [
  ['routine', 'standard', false],
  ['soon', 'elevated', false],
  ['today', 'urgent_review', true],
  ['unsure', 'elevated', true],
]) {
  test(`maps ${urgency} to ${priority}`, () => {
    const route = recommend({ concern: 'wellbeing', urgency })
    assert.equal(route.priority, priority)
    assert.equal(route.needsHumanReview, needsHumanReview)
  })
}

test('immediate danger bypasses ordinary routing even without an earlier answer', () => {
  const route = recommend({ urgency: 'immediate' })
  assert.equal(route.immediateHelp, true)
  assert.equal('departmentId' in route, false)
  assert.equal('priority' in route, false)
})

test('a secondary concern flags review and provides an alternative without changing the default destination', () => {
  const route = recommend({ concern: 'wellbeing', secondaryConcern: 'academic', urgency: 'routine' })
  assert.equal(route.departmentId, 'counselling')
  assert.equal(route.alternativeDepartmentId, 'advising')
  assert.equal(route.needsHumanReview, true)
  assert.equal(chooseRoute(route, 'alternative').departmentId, 'advising')
  assert.equal(chooseRoute(route, 'human_review').departmentId, 'counselling')
  const coordination = recommend({ concern: 'unsure', urgency: 'routine' })
  assert.throws(() => chooseRoute(coordination, 'alternative'), /no alternative/i)
})

test('rejects unknown concerns and urgency codes', () => {
  assert.throws(() => recommend({ concern: 'constructor', urgency: 'routine' }), /valid concern/i)
  assert.throws(() => recommend({ concern: 'academic', urgency: 'unexpected' }), /valid concern/i)
})
