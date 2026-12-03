import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
    addToCart as apiAddToCart,
    getCart as apiGetCart,
    removeCartItem as apiRemoveCartItem,
    updateCartItem as apiUpdateCartItem,
} from '../api/cart';
import { extractApiError } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const { isAuthenticated } = useAuth();
    const { showToast } = useToast();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [mutating, setMutating] = useState(false);
    const [backendSyncWarning, setBackendSyncWarning] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const fetchCart = useCallback(async () => {
        if (!isAuthenticated) {
            setItems([]);
            setBackendSyncWarning(false);
            return;
        }
        setLoading(true);
        try {
            const { cart, backendBug } = await apiGetCart();
            if (backendBug) {
                setBackendSyncWarning(true);
            } else {
                setBackendSyncWarning(false);
                setItems(Array.isArray(cart?.items) ? cart.items : []);
            }
        } catch {
            // handled silently or by auth interceptor
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    const addItem = useCallback(
        async (productVariantId, quantity = 1, productName = 'Item') => {
            if (!isAuthenticated) {
                showToast('Please sign in to add items to your bag.', { type: 'info' });
                return { requiresAuth: true };
            }
            setMutating(true);
            try {
                const cart = await apiAddToCart(productVariantId, quantity);
                setItems(Array.isArray(cart?.items) ? cart.items : []);
                setBackendSyncWarning(false);
                showToast(`Added ${productName} to your bag.`, { type: 'success' });
                setIsDrawerOpen(true);
                return { ok: true };
            } catch (err) {
                showToast(extractApiError(err, 'Could not add item to bag.'), { type: 'error' });
                return { ok: false, error: err };
            } finally {
                setMutating(false);
            }
        },
        [isAuthenticated, showToast]
    );

    const updateQuantity = useCallback(
        async (itemId, quantity) => {
            if (quantity < 1) return;
            setMutating(true);
            try {
                const cart = await apiUpdateCartItem(itemId, quantity);
                setItems(Array.isArray(cart?.items) ? cart.items : []);
            } catch (err) {
                showToast(extractApiError(err, 'Could not update quantity.'), { type: 'error' });
            } finally {
                setMutating(false);
            }
        },
        [showToast]
    );

    const removeItem = useCallback(
        async (itemId) => {
            setMutating(true);
            try {
                await apiRemoveCartItem(itemId);
                setItems((prev) => prev.filter((item) => item.id !== itemId));
                showToast('Item removed from bag.', { type: 'info' });
            } catch (err) {
                showToast(extractApiError(err, 'Could not remove item.'), { type: 'error' });
            } finally {
                setMutating(false);
            }
        },
        [showToast]
    );

    const itemCount = useMemo(
        () => items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
        [items]
    );

    const subtotal = useMemo(
        () =>
            items.reduce((sum, item) => {
                const price = Number(item?.variant?.price ?? 0);
                return sum + price * Number(item.quantity || 0);
            }, 0),
        [items]
    );

    return (
        <CartContext.Provider
            value={{
                items,
                itemCount,
                subtotal,
                loading,
                mutating,
                backendSyncWarning,
                isDrawerOpen,
                openDrawer: () => setIsDrawerOpen(true),
                closeDrawer: () => setIsDrawerOpen(false),
                fetchCart,
                addItem,
                updateQuantity,
                removeItem,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used within CartProvider');
    return ctx;
}
