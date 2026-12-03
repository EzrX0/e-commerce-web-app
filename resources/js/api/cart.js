import apiClient from './client';

/**
 * Fetches the authenticated user's cart.
 * Note: Backend CartController::index() currently calls `$cart->load('item.varient.product')`
 * (relation typo), which can return HTTP 500. We flag `backendBug: true` so the UI
 * can handle it gracefully without crashing.
 */
export async function getCart() {
    try {
        const { data } = await apiClient.get('/cart');
        return { cart: data, backendBug: false };
    } catch (err) {
        if (err?.response?.status === 500) {
            return { cart: null, backendBug: true, error: err };
        }
        throw err;
    }
}

export async function addToCart(productVariantId, quantity = 1) {
    const { data } = await apiClient.post('/cart/items', {
        product_variant_id: productVariantId,
        quantity,
    });
    return data;
}

export async function updateCartItem(itemId, quantity) {
    const { data } = await apiClient.patch(`/cart/items/${itemId}`, {
        quantity,
    });
    return data;
}

export async function removeCartItem(itemId) {
    const { data } = await apiClient.delete(`/cart/items/${itemId}`);
    return data;
}
