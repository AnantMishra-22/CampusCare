import { changeCase, submitCase } from '../domain/cases.js'
import type { MutationContext } from '../domain/cases.js'
import type { DemoState, RequestInput, StaffAction, SupportCase } from '../domain/types.js'
import { createSeed } from './seed.js'
import { decodeState } from './storage-schema.js'

export const STORAGE_KEY = 'campuscare.demo'

export type PersistenceStatus = 'saved' | 'recovered' | 'session_only'

type DemoSnapshot = { state: DemoState; persistence: PersistenceStatus }
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>

export interface DemoRepository {
  snapshot(): DemoSnapshot
  submit(input: RequestInput, student?: { id: string; name: string }): SupportCase
  act(id: string, action: StaffAction): void
  withdraw(id: string): void
  reset(): void
}

function browserStorage(): StoragePort | undefined {
  try {
    return globalThis.localStorage
  } catch {
    return undefined
  }
}

const liveContext = (): MutationContext => ({
  timestamp: new Date().toISOString(),
  newId: () => globalThis.crypto.randomUUID(),
})

export function createDemoRepository(
  storage: StoragePort | undefined = browserStorage(),
  createContext: () => MutationContext = liveContext,
): DemoRepository {
  let state = createSeed()
  let persistence: PersistenceStatus = 'session_only'

  function store(next: DemoState, success: PersistenceStatus = 'saved') {
    state = next
    if (!storage) return
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(next))
      persistence = success
    } catch {
      persistence = 'session_only'
    }
  }

  if (storage) {
    let raw: string | null | undefined
    try {
      raw = storage.getItem(STORAGE_KEY)
    } catch {
      // There is no persisted snapshot to load when access is denied.
    }
    if (raw === null) store(state)
    if (typeof raw === 'string') {
      try {
        state = decodeState(raw)
        persistence = 'saved'
      } catch {
        store(state, 'recovered')
      }
    }
  }

  return {
    snapshot: () => ({ state: structuredClone(state), persistence }),
    submit(input, student) {
      const result = submitCase(state, input, createContext(), student)
      if (state !== result.state) store(result.state)
      return { ...result.item }
    },
    act(id, action) {
      store(changeCase(state, id, action, createContext()))
    },
    withdraw(id) {
      store(changeCase(state, id, { type: 'withdraw' }, createContext()))
    },
    reset() {
      store(createSeed())
    },
  }
}
