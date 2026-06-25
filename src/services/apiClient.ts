import axios, { AxiosHeaders } from "axios"

const AUTH_SESSION_STORAGE_KEY = "alquimia_cms_session"
const AUTH_LOCAL_STORAGE_KEY = "alquimia_cms_session_remembered"

function getStoredToken() {
    const storages = [window.sessionStorage, window.localStorage]
    const keys = [AUTH_SESSION_STORAGE_KEY, AUTH_LOCAL_STORAGE_KEY]

    for (const storage of storages) {
        for (const key of keys) {
            const storedValue = storage.getItem(key)

            if (!storedValue) {
                continue
            }

            try {
                const parsedValue = JSON.parse(storedValue) as { token?: string }

                if (parsedValue.token) {
                    return parsedValue.token
                }
            } catch {
                storage.removeItem(key)
            }
        }
    }

    return null
}

export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
})

apiClient.interceptors.request.use((config) => {
    const token = getStoredToken()

    if (token) {
        config.headers = AxiosHeaders.from(config.headers)
        config.headers.set("Authorization", `Bearer ${token}`)
    }

    return config
})