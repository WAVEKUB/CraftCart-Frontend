"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { ordersApi } from "@/lib/api";

const steps = [
  { id: 1, label: "Shipping" },
  { id: 2, label: "Payment" },
  { id: 3, label: "Review" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { subtotal, clearCart, cartId } = useCart();
  const [currentStep, setCurrentStep] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [shipping, setShipping] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    zip: "",
    country: "United States",
  });

  const [payment, setPayment] = useState({
    cardholder: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
  });

  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleNextStep = (step: number) => {
    setCurrentStep(step);
  };

  const handlePlaceOrder = async () => {
    setProcessing(true);
    setError(null);
    try {
      const userId = typeof window !== "undefined" ? localStorage.getItem("user_id") : null;
      if (!userId) {
        setError("Please log in to place an order.");
        setProcessing(false);
        return;
      }
      await ordersApi.placeOrder(Number(userId));
      clearCart();
      router.push("/account");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order.");
      setProcessing(false);
    }
  };

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-16">
          <div>
            <div className="flex justify-between mb-12 relative">
              <div className="absolute top-[18px] left-0 right-0 h-0.5 bg-border -z-10" />
              {steps.map((step) => (
                <div
                  key={step.id}
                  className={`flex flex-col items-center gap-3 w-24 ${
                    step.id < currentStep
                      ? "completed"
                      : step.id === currentStep
                      ? "active"
                      : ""
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm transition-all border-2 ${
                      step.id < currentStep
                        ? "bg-accent border-accent text-white"
                        : step.id === currentStep
                        ? "border-accent text-accent"
                        : "border-border bg-surface text-muted"
                    }`}
                  >
                    {step.id < currentStep ? (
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
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      step.id
                    )}
                  </div>
                  <div
                    className={`text-xs font-medium ${
                      step.id === currentStep ? "text-fg" : "text-muted"
                    }`}
                  >
                    {step.label}
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <div className="mb-6 p-4 bg-danger/10 border border-danger/20 rounded-md text-danger text-sm">
                {error}
              </div>
            )}

            {currentStep === 1 && (
              <div className="p-8 bg-surface border border-border rounded-md">
                <h3 className="text-xl font-semibold mb-6">
                  Shipping Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">First Name</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      placeholder="Jane"
                      value={shipping.firstName}
                      onChange={(e) =>
                        setShipping({ ...shipping, firstName: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Last Name</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      placeholder="Doe"
                      value={shipping.lastName}
                      onChange={(e) =>
                        setShipping({ ...shipping, lastName: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="text-sm font-medium">Address</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      placeholder="123 Minimalist St"
                      value={shipping.address}
                      onChange={(e) =>
                        setShipping({ ...shipping, address: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">City</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      placeholder="San Francisco"
                      value={shipping.city}
                      onChange={(e) =>
                        setShipping({ ...shipping, city: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Zip Code</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      placeholder="94103"
                      value={shipping.zip}
                      onChange={(e) =>
                        setShipping({ ...shipping, zip: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="text-sm font-medium">Country</label>
                    <select
                      className="w-full px-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      value={shipping.country}
                      onChange={(e) =>
                        setShipping({ ...shipping, country: e.target.value })
                      }
                    >
                      <option>United States</option>
                      <option>Canada</option>
                      <option>United Kingdom</option>
                      <option>Germany</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end mt-8">
                  <button
                    onClick={() => handleNextStep(2)}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-sm font-medium text-sm bg-accent text-white hover:opacity-90 transition-all"
                  >
                    Continue to Payment &rarr;
                  </button>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="p-8 bg-surface border border-border rounded-md">
                <h3 className="text-xl font-semibold mb-6">Payment Method</h3>
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Cardholder Name</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      placeholder="Jane Doe"
                      value={payment.cardholder}
                      onChange={(e) =>
                        setPayment({ ...payment, cardholder: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium">Card Number</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      placeholder="0000 0000 0000 0000"
                      value={payment.cardNumber}
                      onChange={(e) =>
                        setPayment({ ...payment, cardNumber: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-5">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium">Expiry Date</label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                        placeholder="MM/YY"
                        value={payment.expiry}
                        onChange={(e) =>
                          setPayment({ ...payment, expiry: e.target.value })
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium">CVC</label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                        placeholder="123"
                        value={payment.cvc}
                        onChange={(e) =>
                          setPayment({ ...payment, cvc: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-between mt-8">
                  <button
                    onClick={() => handleNextStep(1)}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-sm font-medium text-sm bg-surface text-fg border border-border hover:bg-border transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => handleNextStep(3)}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-sm font-medium text-sm bg-accent text-white hover:opacity-90 transition-all"
                  >
                    Review Order &rarr;
                  </button>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="p-8 bg-surface border border-border rounded-md">
                <h3 className="text-xl font-semibold mb-6">
                  Review Your Order
                </h3>
                <div className="flex flex-col gap-4 mb-8">
                  <div className="p-4 border border-border rounded-sm">
                    <div className="font-semibold text-sm mb-2">Shipping to:</div>
                    <div className="text-sm text-muted">
                      {shipping.firstName} {shipping.lastName}
                      <br />
                      {shipping.address}, {shipping.city}, {shipping.zip},{" "}
                      {shipping.country}
                    </div>
                  </div>
                  <div className="p-4 border border-border rounded-sm">
                    <div className="font-semibold text-sm mb-2">Payment:</div>
                    <div className="text-sm text-muted">
                      Visa ending in {payment.cardNumber.slice(-4) || "0000"}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between mt-8">
                  <button
                    onClick={() => handleNextStep(2)}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-sm font-medium text-sm bg-surface text-fg border border-border hover:bg-border transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={processing}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-sm font-medium text-sm bg-accent text-white hover:opacity-90 transition-all disabled:opacity-50"
                  >
                    {processing ? "Processing..." : "Place Order"}
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside>
            <div className="sticky top-24 p-8 bg-surface border border-border rounded-md flex flex-col gap-6">
              <h3 className="text-lg font-semibold">Order Total</h3>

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
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
