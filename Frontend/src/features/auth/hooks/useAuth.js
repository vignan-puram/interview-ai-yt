import { useContext } from "react"
import { AuthContext } from "../auth.context"
import { login, register, logout } from "../services/auth.api"

export function useAuth() {
    const { user, setUser, loading } = useContext(AuthContext)
    return {
        user,
        loading,
        handleRegister: async credentials => setUser((await register(credentials)).user),
        handleLogin: async credentials => setUser((await login(credentials)).user),
        handleLogout: async () => {
            await logout()
            setUser(null)
        },
    }
}
