"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ordersApi, productsApi } from "@/lib/api";
import type { Order, Product } from "@/lib/api";
import { PLACEHOLDER_IMAGE } from "@/lib/products";

interface OrderItemWithProduct {
  id: number;
  productId: number;
  quantity: number;
  price: number;
  product: Product | null;
}

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItemWithProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrder() {
      try {
        const data = await ordersApi.getOrder(Number(params.id));
        setOrder(data);

        const itemsWithProducts: OrderItemWithProduct[] = [];
        for (const item of data.items) {
          let product: Product | null = null;
          try {
            product = await productsApi.getById(item.productId);
          } catch {
            product = null;
          }
          itemsWithProducts.push({
            ...item,
            product,
          });
        }
        setOrderItems(itemsWithProducts);
      } catch {
        setOrder(null);
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [params.id]);

  if (loading) {
    return (
      <div className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center py-20">
            <p className="text-muted">Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold text-fg mb-4">Order Not Found</h2>
            <p className="text-muted mb-8">The order you are looking for does not exist.</p>
            <Link
              href="/account"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-sm font-medium text-sm bg-accent text-white hover:opacity-90 transition-all"
            >
              Back to Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-success/10 text-success";
      case "shipped":
        return "bg-accent/10 text-accent";
      case "processing":
        return "bg-warning/10 text-warning";
      default:
        return "bg-muted/10 text-muted";
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        <nav className="mb-8 text-sm font-medium text-muted flex items-center gap-2">
          <Link href="/" className="hover:text-fg transition-colors">Home</Link>
          <span>/</span>
          <Link href="/account" className="hover:text-fg transition-colors">Account</Link>
          <span>/</span>
          <span className="text-fg">Order #{order.id}</span>
        </nav>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-fg">Order #{order.id}</h1>
            <p className="text-muted mt-1">Placed on {formatDate(order.orderDate)}</p>
          </div>
          <span
            className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wider ${getStatusColor(order.orderStatus)}`}
          >
            {order.orderStatus}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12">
          <div>
            <h2 className="text-xl font-semibold text-fg mb-6">Order Items</h2>
            <div className="flex flex-col gap-6">
              {orderItems.map((item, index) => {
                const productName = item.product?.name || `Product #${item.productId}`;
                const rawImage = item.product?.images?.[0];
                const imageUrl = rawImage?.downloadUrl || rawImage?.url || PLACEHOLDER_IMAGE;
                const productImage = imageUrl.startsWith("http") ? imageUrl : `http://localhost:8080${imageUrl}`;
                return (
                  <div
                    key={item.id ?? `item-${index}`}
                    className="grid grid-cols-[100px_1fr_auto] gap-6 items-center pb-6 border-b border-border"
                  >
                    <div className="aspect-square bg-border rounded-sm overflow-hidden">
                      <img
                        src={productImage}
                        alt={productName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="font-medium text-base">{productName}</div>
                      <div className="text-xs text-muted">
                        Qty: {item.quantity} &times; ${item.price.toFixed(2)}
                      </div>
                    </div>

                    <div className="font-semibold">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8">
              <Link
                href="/account"
                className="inline-flex items-center text-sm font-semibold text-muted hover:text-fg transition-colors"
              >
                &larr; Back to Orders
              </Link>
            </div>
          </div>

          <aside>
            <div className="sticky top-24 p-8 bg-surface border border-border rounded-md flex flex-col gap-6">
              <h3 className="text-lg font-semibold">Order Summary</h3>

              <div className="flex flex-col gap-4">
                <div className="flex justify-between text-sm text-muted">
                  <span>Order ID</span>
                  <span className="text-fg font-medium">#{order.id}</span>
                </div>
                <div className="flex justify-between text-sm text-muted">
                  <span>Order Date</span>
                  <span className="text-fg font-medium">{formatDate(order.orderDate)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted">
                  <span>Status</span>
                  <span className={`font-bold ${getStatusColor(order.orderStatus).split(" ")[1]}`}>
                    {order.orderStatus}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-muted">
                  <span>Items</span>
                  <span className="text-fg font-medium">{order.items.length}</span>
                </div>
              </div>

              <div className="flex justify-between text-xl font-semibold pt-4 border-t border-border">
                <span>Total</span>
                <span>${order.orderTotalAmount.toFixed(2)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
