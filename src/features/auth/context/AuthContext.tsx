import { createContext, useContext, useMemo, useState, type ReactNode } from "react"
import type { AuthUser, LoginCredentials } from "../types/auth.types"

const AUTH_STORAGE_KEY = "alquimia_cms_user"

interface AuthContextValue {
    user: AuthUser | null
    isAuthenticated: boolean
    login: (credentials: LoginCredentials) => Promise<void>
    logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function getStoredUser() {
    const storedUser = window.sessionStorage.getItem(AUTH_STORAGE_KEY)

    if (!storedUser) {
        return null
    }

    try {
        return JSON.parse(storedUser) as AuthUser
    } catch {
        window.sessionStorage.removeItem(AUTH_STORAGE_KEY)
        return null
    }
}

interface AuthProviderProps {
    children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<AuthUser | null>(() => getStoredUser())

    async function login(credentials: LoginCredentials) {
        const cleanEmail = credentials.email.trim()

        if (!cleanEmail || !credentials.password.trim()) {
            throw new Error("Enter your email and password.")
        }

        const authenticatedUser: AuthUser = {
            id: "1",
            fullName: "Alquimia Admin",
            email: cleanEmail,
            role: "admin",
        }

        window.sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authenticatedUser))
        setUser(authenticatedUser)
    }

    function logout() {
        window.sessionStorage.removeItem(AUTH_STORAGE_KEY)
        setUser(null)
    }

    const value = useMemo<AuthContextValue>(() => {
        return {
            user,
            isAuthenticated: Boolean(user),
            login,
            logout,
        }
    }, [user])

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider.")
    }

    return context
}