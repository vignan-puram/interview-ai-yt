import { createContext, useEffect, useState } from "react"
import { getMe } from "./services/auth.api"

export const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true
        getMe().then(({ user }) => {
            if (active) setUser(user)
        }).catch(() => {
            if (active) setUser(null)
        }).finally(() => {
            if (active) setLoading(false)
        })
        return () => { active = false }
    }, [])

    return <AuthContext.Provider value={{ user, setUser, loading }}>{children}</AuthContext.Provider>
}
