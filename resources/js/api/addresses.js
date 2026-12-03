import apiClient from './client';

export async function getAddresses() {
    const { data } = await apiClient.get('/addresses');
    return data;
}

export async function createAddress(payload) {
    const { data } = await apiClient.post('/addresses', payload);
    return data;
}

export async function deleteAddress(id) {
    const { data } = await apiClient.delete(`/addresses/${id}`);
    return data;
}
