import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

type User = {
  username: string
  role: string
  [key: string]: any
} | null

type UserContextType = {
  user: User
  setUser: (u: User) => void
}

const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
})

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(() => {
    try {
      const stored = localStorage.getItem('pharmacy.user')
      if (stored) return JSON.parse(stored)
    } catch {}
    return null
  })

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('pharmacy.user', JSON.stringify(user))
      } else {
        localStorage.removeItem('pharmacy.user')
      }
    } catch {}
  }, [user])

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  return useContext(UserContext)
}
