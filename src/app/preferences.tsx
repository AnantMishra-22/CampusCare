import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Moon, Sun } from 'lucide-react'

type Theme = 'light' | 'dark'
const THEME_KEY = 'campuscare.theme'
const ThemeContext = createContext<{ theme: Theme; setTheme: (theme: Theme) => void } | null>(null)

export function useLocalPreference<Value>(key: string, initial: Value, accepts: (value: unknown) => value is Value) {
  const [value, setValue] = useState<Value>(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
      if (accepts(stored)) return stored
    } catch {
      // Preferences can still be changed when browser storage is unavailable.
    }
    return initial
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch {
      // Preserve the current session's preference.
    }
  }, [key, value])
  return [value, setValue] as const
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalPreference<Theme>(THEME_KEY, 'light', (value): value is Theme => value === 'light' || value === 'dark')
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

export function ThemeToggle() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('Theme toggle needs the CampusCare theme provider.')
  const { theme, setTheme } = context
  const dark = theme === 'dark'
  const Icon = dark ? Sun : Moon
  return <button type="button" className="button button-quiet theme-toggle" onClick={() => setTheme(dark ? 'light' : 'dark')} aria-pressed={dark}>
    <Icon size={16} /> Dark theme
  </button>
}
