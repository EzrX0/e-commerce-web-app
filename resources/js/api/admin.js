import apiClient from './client';

export async function createAdminProduct(payload) {
    const { data } = await apiClient.post('/admin/products', payload);
    return data;
}

export async function updateAdminProduct(id, payload) {
    const { data } = await apiClient.patch(`/admin/products/${id}`, payload);
    return data;
}

export async function deleteAdminProduct(id) {
    const { data } = await apiClient.delete(`/admin/products/${id}`);
    return data;
}

export async function createAdminVariant(productId, payload) {
    const { data } = await apiClient.post(`/admin/products/${productId}/variants`, payload);
    return data;
}

export async function getAdminOrders({ status, page = 1 } = {}) {
    const params = { page };
    if (status) params.status = status;
    const { data } = await apiClient.get('/admin/orders', { params });
    return data;
}

export async function updateAdminOrderStatus(id, status) {
    const { data } = await apiClient.patch(`/admin/orders/${id}/status`, { status });
    return data;
}
