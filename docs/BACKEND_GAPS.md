# Backend API Gaps & Known Limitations

This document records backend endpoints, features, and controller issues identified while building the React Admin interface and updating the Customer Account page. Per project constraints, backend files were **not** modified.

## Missing Endpoints & Features

1. **Categories Management (`GET /api/categories`, `POST/PATCH/DELETE /api/admin/categories`)**
   - No dedicated categories endpoint exists. Categories are derived by de-duplicating the `category` relation returned inside `GET /api/products`.
   - Category creation, editing, and deletion are not supported.

2. **Admin Product List (`GET /api/admin/products`)**
   - No dedicated admin product list endpoint exists; the admin Products table and Dashboard low-stock check use the public `GET /api/products` endpoint (12 items per page).

3. **Variant Editing & Deletion (`PATCH/DELETE /api/admin/variants/{id}`)**
   - Only `POST /api/admin/products/{productId}/variants` exists. Existing variants cannot be updated (price, stock, SKU, attributes) or deleted from the admin UI.

4. **Product Image Upload / Media Management**
   - No image upload endpoint or `image` column exists on `products`, `product_variants`, or `categories`.

5. **Analytics & Reporting (`GET /api/admin/stats`)**
   - No dashboard analytics or revenue summary endpoint exists. The Admin Dashboard computes status counts and low-stock items strictly from loaded paginated data and labels them **"Based on loaded data"**.

6. **Admin Customer Management (`GET /api/admin/users`)**
   - No admin customer list or user role management endpoint exists.

7. **Coupons / Promotions**
   - No coupon or discount code endpoints exist.

8. **Order Shipping Address in Admin Orders List**
   - `GET /api/admin/orders` eager-loads `user`, `items.variant.product`, and `payment`, but does **not** include `address`. The Admin Order Detail drawer displays the shipping address only if `order.address` is present in the payload.

9. **Inventory Restock on Order Cancellation**
   - Setting an order's status to `cancelled` via `PATCH /api/admin/orders/{id}/status` does **not** restock variant `stock_quantity` (stock is decremented at checkout). The admin UI warns the operator before confirming cancellation.

10. **Address Update Endpoint (`PATCH /api/addresses/{id}`)**
    - Customer addresses support `GET /api/addresses`, `POST /api/addresses`, and `DELETE /api/addresses/{id}` (which returns `409` if referenced by an existing order). Updating an existing address is not supported.

## Observed Backend Controller Bugs (Not Modified)

- **`app/Http/Controllers/Api/Admin/ProductController.php` (`update`, lines 31 & 33)**:
  - Line 31 has typo `'somteimes|exists:categories,id'` (validation rule `somteimes` instead of `sometimes`).
  - Line 33 has `'unique:product,slug,' . $id` (references table `product` instead of `products`).
- **`app/Http/Controllers/Api/Admin/ProductController.php` (`storeVariant`, line 54)**:
  - Calls `Product::findOFail($product)` (typo for `findOrFail`), which throws an error when invoked.
