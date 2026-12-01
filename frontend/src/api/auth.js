import api from './client';

const USER_STORAGE_KEY = 'nagardrishti_user';

export function getStoredUser() {
    try {
        const raw = localStorage.getItem(USER_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function setStoredUser(user) {
    if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
        localStorage.removeItem(USER_STORAGE_KEY);
    }
}

export async function loginUser(phoneNumber, password) {
    const { data } = await api.post('/auth/login', { phoneNumber, password });
    setStoredUser(data);
    return data;
}

export async function registerUser(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
}

export function logoutUser() {
    setStoredUser(null);
}