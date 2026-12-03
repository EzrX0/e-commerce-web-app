import apiClient from './client';

export async function getOrders(page = 1) {
    const { data } = await apiClient.get('/orders', { params: { page } });
    return data;
}

export async function getOrderById(id) {
    const { data } = await apiClient.get(`/orders/${id}`);
    return data;
}

export async function submitCheckout(addressId) {
    const { data } = await apiClient.post('/checkout', { address_id: addressId });
    return data;
}
