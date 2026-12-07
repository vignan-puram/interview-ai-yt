import axios from "axios"

const api = axios.create({ withCredentials: true, timeout: 20_000 })

export async function register(credentials) {
    return (await api.post('/api/auth/register', credentials)).data
}

export async function login(credentials) {
    return (await api.post('/api/auth/login', credentials)).data
}

export async function logout() {
    return (await api.post('/api/auth/logout')).data
}

export async function getMe() {
    return (await api.get('/api/auth/get-me')).data
}
