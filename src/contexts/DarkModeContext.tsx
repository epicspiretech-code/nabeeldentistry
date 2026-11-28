import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

type DarkModeContextType = {
  dark: boolean
  toggle: () => void
}

const DarkModeContext = createContext<DarkModeContextType>({
  dark: false,
  toggle: () => {},
})

export function DarkModeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState<boolean>(() => {
    try { return localStorage.getItem('pharmacy.theme') === 'dark' } catch { return false }
  })

  useEffect(() => {
    try { localStorage.setItem('pharmacy.theme', dark ? 'dark' : 'light') } catch {}
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return (
    <DarkModeContext.Provider value={{ dark, toggle: () => setDark(d => !d) }}>
      {children}
    </DarkModeContext.Provider>
  )
}

export function useDarkMode() {
  return useContext(DarkModeContext)
}
