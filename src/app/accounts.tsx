import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { createAccountRepository } from '../data/accounts.js'
import type { AccountProfile } from '../data/accounts.js'

type AccountRepository = ReturnType<typeof createAccountRepository>
type AccountContext = Pick<AccountRepository, 'signIn' | 'signOut' | 'updateProfile' | 'displayNameFor'> & { profile?: AccountProfile }
const Accounts = createContext<AccountContext | null>(null)
const repository = createAccountRepository()

export function AccountProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(repository.profile)
  const value: AccountContext = {
    profile,
    displayNameFor: repository.displayNameFor,
    signIn(...args) {
      const account = repository.signIn(...args)
      setProfile(account)
      return account
    },
    signOut() {
      repository.signOut()
      setProfile(undefined)
    },
    updateProfile(changes) {
      const result = repository.updateProfile(changes)
      setProfile(result.profile)
      return result
    },
  }
  return <Accounts.Provider value={value}>{children}</Accounts.Provider>
}

export function useAccount() {
  const account = useContext(Accounts)
  if (!account) throw new Error('CampusCare needs an account provider.')
  return account
}
