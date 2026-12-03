import React from 'react';
import { formatCurrency } from '../../api/products';

export default function OrderSummary({
    subtotal = 0,
    shipping = 0,
    tax = 0,
    discount = 0,
    total = null,
    children,
}) {
    const computedTotal =
        total !== null ? Number(total) : Math.max(0, Number(subtotal) + Number(shipping) + Number(tax) - Number(discount));

    return (
        <div className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[#171717] pb-4 border-b border-[#EAE8E2]">
                Order Summary
            </h2>

            <dl className="space-y-3 py-4 text-sm border-b border-[#EAE8E2]">
                <div className="flex items-center justify-between">
                    <dt className="text-[#777777]">Subtotal</dt>
                    <dd className="font-medium text-[#171717] tabular-nums">
                        {formatCurrency(subtotal)}
                    </dd>
                </div>
                {discount > 0 && (
                    <div className="flex items-center justify-between">
                        <dt className="text-[#777777]">Discount</dt>
                        <dd className="font-medium text-[#A88965] tabular-nums">
                            -{formatCurrency(discount)}
                        </dd>
                    </div>
                )}
                <div className="flex items-center justify-between">
                    <dt className="text-[#777777]">Shipping</dt>
                    <dd className="text-[#171717] tabular-nums">
                        {shipping > 0 ? formatCurrency(shipping) : 'Calculated at checkout'}
                    </dd>
                </div>
                <div className="flex items-center justify-between">
                    <dt className="text-[#777777]">Tax</dt>
                    <dd className="text-[#171717] tabular-nums">
                        {tax > 0 ? formatCurrency(tax) : 'Calculated at checkout'}
                    </dd>
                </div>
            </dl>

            <div className="flex items-center justify-between pt-4 pb-2">
                <span className="text-base font-medium text-[#171717]">Estimated Total</span>
                <span className="text-lg font-semibold text-[#171717] tabular-nums">
                    {formatCurrency(computedTotal)}
                </span>
            </div>

            {children && <div className="mt-5 space-y-3">{children}</div>}
        </div>
    );
}
