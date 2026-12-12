import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { createDemoRepository } from '../data/repository.js'
import type { DemoRepository } from '../data/repository.js'
import { useAccount } from './accounts'

type DemoContext = {
  snapshot: ReturnType<DemoRepository['snapshot']>
  submit: DemoRepository['submit']
  act: DemoRepository['act']
  withdraw: DemoRepository['withdraw']
  reset: DemoRepository['reset']
}

const Context = createContext<DemoContext | null>(null)
const repository = createDemoRepository()

export function DemoProvider({ children }: { children: ReactNode }) {
  const { profile } = useAccount()
  const [snapshot, setSnapshot] = useState(() => repository.snapshot())
  const refresh = () => setSnapshot(repository.snapshot())
  const value: DemoContext = {
    snapshot,
    submit(input) {
      if (profile?.role !== 'student') throw new Error('Sign in as a student to send a request.')
      const item = repository.submit(input, { id: profile.id, name: profile.displayName })
      refresh()
      return item
    },
    act(id, action) {
      if (profile?.role !== 'staff') throw new Error('Sign in as staff to update a case.')
      repository.act(id, action)
      refresh()
    },
    withdraw(id) {
      if (profile?.role !== 'student') throw new Error('Sign in as a student to withdraw a request.')
      repository.withdraw(id)
      refresh()
    },
    reset() {
      if (profile?.role !== 'staff') throw new Error('Sign in as staff to reset the demo cases.')
      repository.reset()
      refresh()
    },
  }
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useDemo() {
  const context = useContext(Context)
  if (!context) throw new Error('CampusCare needs a demo repository.')
  return context
}
