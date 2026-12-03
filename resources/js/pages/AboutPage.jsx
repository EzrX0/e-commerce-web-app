import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function AboutPage() {
    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-14">
            <header className="space-y-5 border-b border-[#EAE8E2] pb-10">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A88965]">
                    About ATELIER
                </p>
                <h1 className="text-3xl sm:text-5xl font-medium tracking-tight text-[#171717] leading-tight">
                    A modern marketplace built around clarity, utility, and restraint.
                </h1>
                <p className="text-base sm:text-lg text-[#777777] leading-relaxed max-w-2xl">
                    ATELIER brings together thoughtfully designed products across electronics,
                    apparel, home living, beauty, and everyday essentials in one cohesive
                    experience.
                </p>
            </header>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-[#FFFFFF] border border-[#EAE8E2] p-6 space-y-2.5">
                    <span className="text-xs font-semibold uppercase tracking-widest text-[#A88965]">
                        01 / Curation
                    </span>
                    <h2 className="text-base font-medium text-[#171717]">Multi-Category Depth</h2>
                    <p className="text-sm text-[#777777] leading-relaxed">
                        From technical specifications on gadgets to sizing and materials in fashion,
                        every product is presented with precision.
                    </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#EAE8E2] p-6 space-y-2.5">
                    <span className="text-xs font-semibold uppercase tracking-widest text-[#A88965]">
                        02 / Transparency
                    </span>
                    <h2 className="text-base font-medium text-[#171717]">Real-Time Inventory</h2>
                    <p className="text-sm text-[#777777] leading-relaxed">
                        Live variant stock levels, clear pricing, and direct integration with our
                        order management backend.
                    </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#EAE8E2] p-6 space-y-2.5">
                    <span className="text-xs font-semibold uppercase tracking-widest text-[#A88965]">
                        03 / Security
                    </span>
                    <h2 className="text-base font-medium text-[#171717]">Protected Accounts</h2>
                    <p className="text-sm text-[#777777] leading-relaxed">
                        Token-authenticated customer sessions and Stripe-powered payment workflows.
                    </p>
                </div>
            </section>

            <div>
                <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#171717] text-[#FFFFFF] text-sm font-medium tracking-wide hover:bg-[#2c2c2c] transition-colors"
                >
                    <span>Explore the Collection</span>
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </div>
    );
}
