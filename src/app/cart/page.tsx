"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, subtotal, loading } = useCart();

  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  if (loading) {
    return (
      <div className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-3xl font-semibold mb-8">Shopping Cart</h1>
          <div className="text-center py-20">
            <p className="text-muted">Loading cart...</p>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-3xl font-semibold mb-8">Shopping Cart</h1>
          <div className="text-center py-20">
            <p className="text-muted mb-6">Your cart is empty.</p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-sm font-medium text-sm bg-accent text-white hover:opacity-90 transition-all"
            >
              Continue Shopping &rarr;
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        <h1 className="text-3xl font-semibold mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12">
          <div>
            <div className="flex flex-col gap-6">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[100px_1fr_auto_auto] gap-6 items-center pb-6 border-b border-border"
                >
                  <div className="aspect-square bg-border rounded-sm overflow-hidden">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="font-medium text-base">{item.product.name}</div>
                    <div className="text-xs text-muted">
                      {Object.values(item.selectedOptions).join(" / ")}
                    </div>
                  </div>

                  <div className="flex items-center border border-border rounded-sm">
                    <button
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          item.quantity - 1
                        )
                      }
                      className="px-2 py-1.5 text-sm"
                    >
                      −
                    </button>
                    <div className="w-8 text-center text-sm font-medium">
                      {item.quantity}
                    </div>
                    <button
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          item.quantity + 1
                        )
                      }
                      className="px-2 py-1.5 text-sm"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="font-semibold w-20 text-right">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-muted hover:text-danger transition-colors p-2"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link
                href="/shop"
                className="inline-flex items-center text-sm font-semibold text-muted hover:text-fg transition-colors"
              >
                Continue Shopping &rarr;
              </Link>
            </div>
          </div>

          <aside>
            <div className="sticky top-24 p-8 bg-surface border border-border rounded-md flex flex-col gap-6">
              <h3 className="text-lg font-semibold">Order Summary</h3>

              <div className="flex justify-between text-sm text-muted">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between text-sm text-muted">
                <span>Estimated Tax</span>
                <span>${tax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-xl font-semibold pt-4 border-t border-border">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>

              <Link
                href="/checkout"
                className="w-full inline-flex items-center justify-center px-5 py-4 rounded-sm font-medium text-sm bg-accent text-white hover:opacity-90 transition-all"
              >
                Proceed to Checkout
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
