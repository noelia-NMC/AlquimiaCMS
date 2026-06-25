import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { authService } from "../services/authService"
import type { AuthUser, LoginCredentials } from "../types/auth.types"

const AUTH_SESSION_STORAGE_KEY = "alquimia_cms_session"
const AUTH_LOCAL_STORAGE_KEY = "alquimia_cms_session_remembered"

interface AuthContextValue {
    user: AuthUser | null
    token: string | null
    isAuthenticated: boolean
    login: (credentials: LoginCredentials) => Promise<AuthUser>
    logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readStoredUser(storage: Storage, key: string) {
    const storedUser = storage.getItem(key)

    if (!storedUser) {
        return null
    }

    try {
        return JSON.parse(storedUser) as AuthUser
    } catch {
        storage.removeItem(key)
        return null
    }
}

function getStoredUser() {
    const sessionUser = readStoredUser(window.sessionStorage, AUTH_SESSION_STORAGE_KEY)

    if (sessionUser) {
        return sessionUser
    }

    return readStoredUser(window.localStorage, AUTH_LOCAL_STORAGE_KEY)
}

function persistUser(user: AuthUser, rememberMe?: boolean) {
    const serializedUser = JSON.stringify(user)

    if (rememberMe) {
        window.localStorage.setItem(AUTH_LOCAL_STORAGE_KEY, serializedUser)
        window.sessionStorage.removeItem(AUTH_SESSION_STORAGE_KEY)
        return
    }

    window.sessionStorage.setItem(AUTH_SESSION_STORAGE_KEY, serializedUser)
    window.localStorage.removeItem(AUTH_LOCAL_STORAGE_KEY)
}

function clearStoredUser() {
    window.sessionStorage.removeItem(AUTH_SESSION_STORAGE_KEY)
    window.localStorage.removeItem(AUTH_LOCAL_STORAGE_KEY)
}

interface AuthProviderProps {
    children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<AuthUser | null>(() => getStoredUser())

    const login = useCallback(async (credentials: LoginCredentials) => {
        const cleanEmail = credentials.email.trim()

        if (!cleanEmail || !credentials.password.trim()) {
            throw new Error("Ingresa tu correo electrónico y contraseña.")
        }

        const authenticatedUser = await authService.login({
            ...credentials,
            email: cleanEmail,
        })

        persistUser(authenticatedUser, credentials.rememberMe)
        setUser(authenticatedUser)

        return authenticatedUser
    }, [])

    const logout = useCallback(() => {
        clearStoredUser()
        setUser(null)
    }, [])

    const value = useMemo<AuthContextValue>(() => {
        return {
            user,
            token: user?.token ?? null,
            isAuthenticated: Boolean(user?.token),
            login,
            logout,
        }
    }, [user, login, logout])

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider.")
    }

    return context
}