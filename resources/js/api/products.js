import apiClient from './client';

export async function getProducts({ category, search, page = 1 } = {}) {
    const params = { page };
    if (category) params.category = category;
    if (search) params.search = search;

    const { data } = await apiClient.get('/products', { params });
    return data;
}

/**
 * Fetches a single product by slug.
 * Note: The backend ProductController::show() currently has a known bug
 * referencing an undefined `$products` variable (HTTP 500).
 * If `/products/{slug}` fails with 500, we gracefully fall back to
 * locating the product via the paginated `/products` endpoint.
 */
export async function getProductBySlug(slug) {
    try {
        const { data } = await apiClient.get(`/products/${encodeURIComponent(slug)}`);
        if (data && data.slug) {
            return { product: data, usedFallback: false };
        }
    } catch (err) {
        if (err?.response?.status && err.response.status !== 500) {
            throw err;
        }
    }

    // Fallback: search through paginated /products list
    let page = 1;
    let lastPage = 1;
    do {
        const res = await getProducts({ page });
        const list = Array.isArray(res?.data) ? res.data : [];
        const match = list.find((item) => item.slug === slug);
        if (match) {
            return { product: match, usedFallback: true };
        }
        lastPage = res?.last_page || 1;
        page += 1;
    } while (page <= lastPage && page <= 5);

    const notFound = new Error('Product not found');
    notFound.status = 404;
    throw notFound;
}

export function getProductGallery(product) {
    const attrs = product?.attributes || {};
    const images = [];

    if (Array.isArray(attrs.images)) {
        attrs.images.forEach((img) => {
            if (typeof img === 'string' && img.trim()) images.push(img);
        });
    }
    if (typeof attrs.image === 'string' && attrs.image.trim() && !images.includes(attrs.image)) {
        images.unshift(attrs.image);
    }
    if (typeof attrs.image_url === 'string' && attrs.image_url.trim() && !images.includes(attrs.image_url)) {
        images.unshift(attrs.image_url);
    }

    return images;
}

export function getProductPriceInfo(product, selectedVariant = null) {
    const price = Number(selectedVariant?.price ?? product?.base_price ?? 0);
    const attrs = product?.attributes || {};
    const compareAt = Number(attrs.compare_at_price ?? attrs.original_price ?? 0);
    const hasDiscount = compareAt > price && price > 0;
    const discountPercent = hasDiscount ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

    return {
        price,
        compareAt: hasDiscount ? compareAt : null,
        hasDiscount,
        discountPercent,
    };
}

export function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
    }).format(Number(amount || 0));
}
