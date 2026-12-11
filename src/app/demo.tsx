import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { createDemoRepository } from '../data/repository.js'
import type { DemoRepository } from '../data/repository.js'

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
  const [snapshot, setSnapshot] = useState(() => repository.snapshot())
  const refresh = () => setSnapshot(repository.snapshot())
  const value: DemoContext = {
    snapshot,
    submit(input) {
      const item = repository.submit(input)
      refresh()
      return item
    },
    act(id, action) {
      repository.act(id, action)
      refresh()
    },
    withdraw(id) {
      repository.withdraw(id)
      refresh()
    },
    reset() {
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
