import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);
const WISHLIST_KEY = 'atelier_wishlist';

export function WishlistProvider({ children }) {
    const [items, setItems] = useState(() => {
        try {
            const raw = localStorage.getItem(WISHLIST_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    });
    const { showToast } = useToast();

    useEffect(() => {
        try {
            localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
        } catch {
            // ignore storage quota errors
        }
    }, [items]);

    const isWishlisted = useCallback(
        (productId) => items.some((p) => p.id === productId),
        [items]
    );

    const toggleWishlist = useCallback(
        (product) => {
            if (!product?.id) return;
            setItems((prev) => {
                const exists = prev.some((p) => p.id === product.id);
                if (exists) {
                    showToast(`Removed "${product.name}" from wishlist.`, { type: 'info' });
                    return prev.filter((p) => p.id !== product.id);
                }
                showToast(`Saved "${product.name}" to wishlist.`, { type: 'success' });
                return [product, ...prev];
            });
        },
        [showToast]
    );

    const clearWishlist = useCallback(() => {
        setItems([]);
    }, []);

    return (
        <WishlistContext.Provider
            value={{
                items,
                count: items.length,
                isWishlisted,
                toggleWishlist,
                clearWishlist,
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    const ctx = useContext(WishlistContext);
    if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
    return ctx;
}
