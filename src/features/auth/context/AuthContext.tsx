import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react"
import { authService } from "../services/authService"
import type { AuthUser, LoginCredentials } from "../types/auth.types"
import {
    canAccessRoute,
    getFirstAllowedPath,
    hasMenuPermission,
} from "../utils/accessControl"
import type { NavigationPermission } from "../../../config/navigation"

const AUTH_SESSION_STORAGE_KEY = "alquimia_cms_session"
const AUTH_LOCAL_STORAGE_KEY = "alquimia_cms_session_remembered"

interface AuthContextValue {
    user: AuthUser | null
    token: string | null
    isAuthenticated: boolean
    isRefreshingSession: boolean
    sessionError: string
    login: (credentials: LoginCredentials) => Promise<AuthUser>
    logout: () => void
    refreshSession: () => Promise<AuthUser | null>
    canAccess: (pathname: string) => boolean
    hasMenuAccess: (permission?: NavigationPermission) => boolean
    firstAllowedPath: string | null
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

function getStoragePreference() {
    return Boolean(window.localStorage.getItem(AUTH_LOCAL_STORAGE_KEY))
}

function persistUser(user: AuthUser, rememberMe: boolean) {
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
    const [isRefreshingSession, setIsRefreshingSession] = useState(Boolean(user?.token))
    const [sessionError, setSessionError] = useState("")

    const logout = useCallback(() => {
        clearStoredUser()
        setUser(null)
        setSessionError("")
        setIsRefreshingSession(false)
    }, [])

    const refreshSession = useCallback(async () => {
        if (!user?.token) {
            setIsRefreshingSession(false)
            return null
        }

        setIsRefreshingSession(true)
        setSessionError("")

        try {
            const refreshedUser = await authService.getCurrentSession(user)
            persistUser(refreshedUser, getStoragePreference())
            setUser(refreshedUser)
            return refreshedUser
        } catch (error) {
            const message = error instanceof Error ? error.message : "No se pudo actualizar la sesión."
            setSessionError(message)

            if (/sesión venció|401|no autorizado/i.test(message)) {
                logout()
            }

            return null
        } finally {
            setIsRefreshingSession(false)
        }
    }, [logout, user])

    useEffect(() => {
        if (!user?.token) {
            setIsRefreshingSession(false)
            return
        }

        void refreshSession()
        // Se ejecuta una vez al restaurar la sesión. Los cambios posteriores se refrescan manualmente.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const login = useCallback(async (credentials: LoginCredentials) => {
        const cleanEmail = credentials.email.trim()

        if (!cleanEmail || !credentials.password.trim()) {
            throw new Error("Ingresa tu correo electrónico y contraseña.")
        }

        const authenticatedUser = await authService.login({
            ...credentials,
            email: cleanEmail,
        })

        persistUser(authenticatedUser, Boolean(credentials.rememberMe))
        setUser(authenticatedUser)
        setSessionError("")

        try {
            const refreshedUser = await authService.getCurrentSession(authenticatedUser)
            persistUser(refreshedUser, Boolean(credentials.rememberMe))
            setUser(refreshedUser)
            return refreshedUser
        } catch {
            return authenticatedUser
        }
    }, [])

    const value = useMemo<AuthContextValue>(() => {
        const roles = user?.roles ?? []
        const menus = user?.menus ?? []

        return {
            user,
            token: user?.token ?? null,
            isAuthenticated: Boolean(user?.token),
            isRefreshingSession,
            sessionError,
            login,
            logout,
            refreshSession,
            canAccess: (pathname) => canAccessRoute(pathname, menus, roles),
            hasMenuAccess: (permission) => hasMenuPermission(menus, roles, permission),
            firstAllowedPath: getFirstAllowedPath(menus, roles),
        }
    }, [user, isRefreshingSession, sessionError, login, logout, refreshSession])

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider.")
    }

    return context
}
