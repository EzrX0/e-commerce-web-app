import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer({ categories = [] }) {
    return (
        <footer className="bg-[#FFFFFF] border-t border-[#EAE8E2] mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                    {/* Brand info */}
                    <div className="space-y-4">
                        <Link
                            to="/"
                            className="inline-block text-base font-semibold tracking-[0.22em] text-[#171717] uppercase"
                        >
                            ATELIER
                        </Link>
                        <p className="text-sm text-[#777777] leading-relaxed max-w-xs">
                            A curated general marketplace for modern electronics, refined apparel,
                            home objects, beauty essentials, and thoughtful everyday goods.
                        </p>
                    </div>

                    {/* Navigation */}
                    <div>
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-[#171717] mb-4">
                            Explore
                        </h4>
                        <ul className="space-y-2.5 text-sm text-[#777777]">
                            <li>
                                <Link to="/shop" className="hover:text-[#171717] transition-colors">
                                    All Products
                                </Link>
                            </li>
                            {categories.slice(0, 4).map((cat) => (
                                <li key={cat.slug || cat.id}>
                                    <Link
                                        to={`/category/${cat.slug}`}
                                        className="hover:text-[#171717] transition-colors"
                                    >
                                        {cat.name}
                                    </Link>
                                </li>
                            ))}
                            <li>
                                <Link to="/about" className="hover:text-[#171717] transition-colors">
                                    Our Story
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Customer Support */}
                    <div>
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-[#171717] mb-4">
                            Customer Care
                        </h4>
                        <ul className="space-y-2.5 text-sm text-[#777777]">
                            <li>
                                <Link to="/account" className="hover:text-[#171717] transition-colors">
                                    My Account
                                </Link>
                            </li>
                            <li>
                                <Link to="/orders" className="hover:text-[#171717] transition-colors">
                                    Order History
                                </Link>
                            </li>
                            <li>
                                <Link to="/wishlist" className="hover:text-[#171717] transition-colors">
                                    Saved Wishlist
                                </Link>
                            </li>
                            <li>
                                <Link to="/cart" className="hover:text-[#171717] transition-colors">
                                    Shopping Bag
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-[#171717] mb-4">
                            Contact
                        </h4>
                        <ul className="space-y-2.5 text-sm text-[#777777]">
                            <li>concierge@atelier-store.example</li>
                            <li>Mon – Fri, 9:00 AM – 6:00 PM</li>
                            <li className="pt-2 flex items-center gap-4 text-xs uppercase tracking-wider">
                                <a href="#/about" className="hover:text-[#171717] transition-colors">
                                    Instagram
                                </a>
                                <a href="#/about" className="hover:text-[#171717] transition-colors">
                                    Journal
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 pt-8 border-t border-[#EAE8E2] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#777777]">
                    <p>&copy; {new Date().getFullYear()} ATELIER Marketplace. All rights reserved.</p>
                    <div className="flex items-center gap-6">
                        <Link to="/about" className="hover:text-[#171717] transition-colors">
                            Privacy Policy
                        </Link>
                        <Link to="/about" className="hover:text-[#171717] transition-colors">
                            Terms of Service
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
