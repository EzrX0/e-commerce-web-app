import apiClient from './client';

export async function login(credentials) {
    const { data } = await apiClient.post('/login', credentials);
    return data;
}

export async function register(payload) {
    const { data } = await apiClient.post('/register', payload);
    return data;
}

export async function logout() {
    const { data } = await apiClient.post('/logout');
    return data;
}

export async function getUser() {
    const { data } = await apiClient.get('/user');
    return data;
}
