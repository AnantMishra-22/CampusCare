import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createAccountRepository, DEMO_PASSWORD, demoEmail } from '../dist/data/accounts.js'

function storage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  }
}

test('demo credentials are checked against the selected role and sign-out clears the session', () => {
  const profiles = storage()
  const session = storage()
  const accounts = createAccountRepository(profiles, session)
  assert.equal(accounts.profile(), undefined)
  assert.throws(() => accounts.signIn('staff', demoEmail('student'), DEMO_PASSWORD), /does not match/)
  assert.throws(() => accounts.signIn('student', demoEmail('student'), 'wrong password'), /does not match/)
  assert.equal(accounts.signIn('student', demoEmail('student').toUpperCase(), DEMO_PASSWORD).role, 'student')
  assert.equal(createAccountRepository(profiles, session).profile().role, 'student')
  accounts.signOut()
  assert.equal(createAccountRepository(profiles, session).profile(), undefined)
})

test('profile changes apply to the signed-in role and survive reload and sign-out', () => {
  const profiles = storage()
  const session = storage()
  const accounts = createAccountRepository(profiles, session)
  assert.throws(() => accounts.updateProfile({ displayName: 'Demo', detail: '' }), /sign in/i)
  accounts.signIn('student', demoEmail('student'), DEMO_PASSWORD)
  assert.throws(() => accounts.updateProfile({ displayName: '   ', detail: '' }), /display name/)
  const result = accounts.updateProfile({ displayName: ' Ananya Demo ', detail: ' Computing ' })
  assert.equal(result.saved, true)
  assert.equal(result.profile.displayName, 'Ananya Demo')
  assert.equal(result.profile.email, demoEmail('student'))
  assert.equal(createAccountRepository(profiles, session).profile().detail, 'Computing')
  accounts.signIn('staff', demoEmail('staff'), DEMO_PASSWORD)
  accounts.updateProfile({ displayName: 'Meera Demo', detail: 'Support Adviser' })
  accounts.signOut()
  const reopened = createAccountRepository(profiles, session)
  assert.equal(reopened.signIn('student', demoEmail('student'), DEMO_PASSWORD).displayName, 'Ananya Demo')
  assert.equal(reopened.signIn('staff', demoEmail('staff'), DEMO_PASSWORD).detail, 'Support Adviser')
})

test('invalid stored profile data and missing browser storage preserve a usable demo', () => {
  const invalid = { ...storage(), getItem: () => '{' }
  const blocked = { ...invalid, setItem: () => { throw new Error('blocked') } }
  const accounts = createAccountRepository(blocked, invalid)
  assert.equal(accounts.profile(), undefined)
  assert.equal(accounts.signIn('staff', demoEmail('staff'), DEMO_PASSWORD).displayName, 'Meera Iyer')
  assert.equal(accounts.updateProfile({ displayName: 'Demo Adviser', detail: '' }).saved, false)
  assert.equal(accounts.profile().displayName, 'Demo Adviser')
})
