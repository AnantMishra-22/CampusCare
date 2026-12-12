import { demoStaff, demoStudent } from '../domain/types.js'

export type AccountRole = 'student' | 'staff'
export type AccountProfile = { id: string; role: AccountRole; email: string; displayName: string; detail: string }
export type ProfileChanges = Pick<AccountProfile, 'displayName' | 'detail'>
type StoragePort = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export const DEMO_PASSWORD = 'CampusCareDemo!'
const SESSION_KEY = 'campuscare.account-session.v1'
const PROFILE_KEY = 'campuscare.account-profiles.v1'
const accounts: Record<AccountRole, AccountProfile> = {
  student: { id: demoStudent.id, role: 'student', email: 'ananya@student.campuscare.test', displayName: demoStudent.name, detail: 'Computer Science' },
  staff: { id: demoStaff.id, role: 'staff', email: 'meera@staff.campuscare.test', displayName: demoStaff.name, detail: 'Student Support Coordinator' },
}

export function demoEmail(role: AccountRole) {
  return accounts[role].email
}

function storageFor(key: 'localStorage' | 'sessionStorage') {
  try { return globalThis[key] } catch { return undefined }
}

function validateChanges(changes: ProfileChanges): ProfileChanges {
  const displayName = typeof changes.displayName === 'string' ? changes.displayName.trim() : ''
  const detail = typeof changes.detail === 'string' ? changes.detail.trim() : ''
  if (!displayName || displayName.length > 80) throw new Error('Enter a display name between 1 and 80 characters.')
  if (detail.length > 100) throw new Error('Use 100 characters or fewer for the profile detail.')
  return { displayName, detail }
}

export function createAccountRepository(
  profileStorage: StoragePort | undefined = storageFor('localStorage'),
  sessionStorage: StoragePort | undefined = storageFor('sessionStorage'),
) {
  const profiles: Record<AccountRole, AccountProfile> = structuredClone(accounts)
  let role: AccountRole | undefined

  try {
    const storedRole = sessionStorage?.getItem(SESSION_KEY)
    if (storedRole === 'staff' || storedRole === 'student') role = storedRole
  } catch {
    // A blocked browser store leaves the visitor signed out.
  }
  try {
    const stored = JSON.parse(profileStorage?.getItem(PROFILE_KEY) ?? 'null') as Record<AccountRole, ProfileChanges> | null
    for (const key of ['student', 'staff'] as const) {
      if (stored?.[key]) {
        try { Object.assign(profiles[key], validateChanges(stored[key])) } catch {
          // A malformed profile falls back to its sample values.
        }
      }
    }
  } catch {
    // Invalid JSON leaves both sample profiles intact.
  }

  function profile() { return role ? { ...profiles[role] } : undefined }

  return {
    profile,
    displayNameFor(id: string) {
      return Object.values(profiles).find((item) => item.id === id)?.displayName
    },
    signIn(expectedRole: AccountRole, email: string, password: string) {
      if (accounts[expectedRole].email !== email.trim().toLowerCase() || password !== DEMO_PASSWORD) {
        throw new Error('Email or password does not match this demo role.')
      }
      role = expectedRole
      try { sessionStorage?.setItem(SESSION_KEY, role) } catch {
        // Sign-in still works until the page reloads.
      }
      return { ...profiles[role] }
    },
    signOut() {
      role = undefined
      try { sessionStorage?.removeItem(SESSION_KEY) } catch {
        // The active page is signed out even when storage is blocked.
      }
    },
    updateProfile(changes: ProfileChanges) {
      if (!role) throw new Error('Sign in to update your profile.')
      Object.assign(profiles[role], validateChanges(changes))
      let saved = false
      try {
        if (profileStorage) {
          const { student, staff } = profiles
          profileStorage.setItem(PROFILE_KEY, JSON.stringify({
            student: { displayName: student.displayName, detail: student.detail },
            staff: { displayName: staff.displayName, detail: staff.detail },
          }))
          saved = true
        }
      } catch {
        // Keep edits for the current page and let the caller report the fallback.
      }
      return { profile: { ...profiles[role] }, saved }
    },
  }
}
