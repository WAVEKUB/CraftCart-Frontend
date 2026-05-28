"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { productsApi } from "@/lib/api";
import type { Product as ApiProduct } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { PLACEHOLDER_IMAGE, adaptApiProductToProduct, type Product } from "@/lib/products";

function RelatedProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.id}`} className="group block text-left bg-surface rounded-2xl p-4 transition-all duration-300 hover:premium-shadow hover:-translate-y-1">
      <div className="aspect-[4/5] bg-bg rounded-xl overflow-hidden mb-4 relative">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      <div className="flex justify-between items-start">
        <div className="pr-4">
          <div className="font-semibold text-base text-fg mb-1 line-clamp-1">{product.name}</div>
          <div className="text-muted text-sm font-medium">{product.category}</div>
        </div>
        <div className="font-bold text-base text-fg whitespace-nowrap">${product.price.toFixed(2)}</div>
      </div>
    </Link>
  );
}

export default function ProductPage() {
  const params = useParams();
  const { addToCart, refreshCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [mainImage, setMainImage] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("details");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const data = await productsApi.getById(Number(params.id));
        const adapted = adaptApiProductToProduct(data);
        setProduct(adapted);
        if (adapted.images && adapted.images.length > 0) {
          setMainImage(adapted.images[0]);
        }
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [params.id]);

  useEffect(() => {
    async function fetchRelated() {
      if (!product) return;
      try {
        const all = await productsApi.getAll();
        const related = all
          .filter((p) => (p.category === product.category) && p.id !== product.id)
          .slice(0, 4)
          .map(adaptApiProductToProduct);
        setRelatedProducts(related);
      } catch {
        setRelatedProducts([]);
      }
    }
    fetchRelated();
  }, [product]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg pt-24 pb-20">
        <div className="w-12 h-12 border-4 border-border border-t-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-bg pt-24 pb-20">
        <h1 className="text-4xl font-bold mb-6 text-fg">Product Not Found</h1>
        <p className="text-muted text-lg mb-8">The product you are looking for does not exist or has been removed.</p>
        <Link href="/shop" className="inline-flex items-center justify-center px-8 py-3 rounded-full font-semibold text-sm bg-accent text-white hover:opacity-90 transition-all shadow-md hover:shadow-lg">
          Return to Shop
        </Link>
      </div>
    );
  }

  const images = product.images || [PLACEHOLDER_IMAGE];

  const handleSelectOption = (optionName: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [optionName]: value }));
  };

  const handleQtyChange = (delta: number) => {
    setQuantity((prev) => Math.max(1, prev + delta));
  };

  const handleAddToCart = async () => {
    try {
      const apiProduct: ApiProduct = {
        id: Number(product.id),
        name: product.name,
        description: product.description,
        price: product.price,
        brand: product.category,
        categoryId: 0,
        category: product.category,
        stock: 0,
        images: product.images.map((url) => ({ id: 0, url, productId: Number(product.id) })),
      };
      await addToCart(apiProduct, quantity, selectedOptions);
      await refreshCart();
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (error) {
      console.error("Failed to add to cart:", error);
    }
  };

  return (
    <div className="bg-bg min-h-screen">
      <div className="pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          {/* Breadcrumbs */}
          <nav className="mb-8 text-sm font-medium text-muted flex items-center gap-2">
            <Link href="/" className="hover:text-fg transition-colors">Home</Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-fg transition-colors">Shop</Link>
            <span>/</span>
            <span className="text-fg">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-20">
            {/* Image Gallery */}
            <div className="flex flex-col gap-4">
              <div className="aspect-[4/5] lg:aspect-square bg-surface rounded-3xl overflow-hidden relative premium-shadow border border-border">
                <img
                  src={mainImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-4 gap-4">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setMainImage(img)}
                    className={`aspect-square bg-surface rounded-2xl overflow-hidden cursor-pointer border-2 transition-all duration-300 ${
                      mainImage === img ? "border-accent scale-[1.02] shadow-md" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="flex flex-col py-4">
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold mb-4 text-fg tracking-tight">{product.name}</h1>
                <div className="text-3xl font-bold text-accent mb-6">${product.price.toFixed(2)}</div>
                <p className="text-muted text-lg leading-relaxed font-medium">{product.description}</p>
              </div>

              <div className="flex flex-col gap-6 py-8 border-y border-border">
                <div className="flex items-center gap-4">
                  <div className="w-24 text-sm font-bold text-fg uppercase tracking-wider">Category</div>
                  <div className="text-base font-medium text-muted">{product.category}</div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-24 text-sm font-bold text-fg uppercase tracking-wider">Quantity</div>
                  <div className="flex items-center border border-border rounded-full bg-surface">
                    <button
                      onClick={() => handleQtyChange(-1)}
                      className="w-10 h-10 flex items-center justify-center text-lg hover:text-accent transition-colors"
                    >
                      −
                    </button>
                    <div className="w-10 text-center font-bold text-fg">{quantity}</div>
                    <button
                      onClick={() => handleQtyChange(1)}
                      className="w-10 h-10 flex items-center justify-center text-lg hover:text-accent transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <button
                  onClick={handleAddToCart}
                  disabled={added}
                  className={`w-full inline-flex items-center justify-center px-8 py-4 rounded-full font-bold text-base transition-all duration-300 shadow-lg ${
                    added
                      ? "bg-success text-white shadow-success/30 transform scale-[0.98]"
                      : "bg-accent text-white shadow-accent/30 hover:shadow-xl hover:shadow-accent/40 hover:-translate-y-1"
                  }`}
                >
                  {added ? "✓ Added to Cart" : "Add to Cart"}
                </button>
              </div>

              {/* Tabs */}
              <div className="mt-16">
                <div className="flex gap-8 border-b border-border">
                  {["details", "shipping", "reviews"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`py-4 text-sm font-bold tracking-wide uppercase relative transition-colors duration-300 ${
                        activeTab === tab ? "text-fg" : "text-muted hover:text-fg"
                      }`}
                    >
                      {tab}
                      {activeTab === tab && (
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-t-full" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="py-8 text-base text-muted leading-relaxed font-medium min-h-[120px]">
                  {activeTab === "details" && (
                    <div className="animate-in fade-in duration-500">
                      <p>{product.description}</p>
                    </div>
                  )}
                  {activeTab === "shipping" && (
                    <div className="animate-in fade-in duration-500">
                      <p>Free standard shipping on all orders over $100. Express shipping available at checkout.</p>
                      <ul className="list-disc pl-5 mt-4 space-y-2">
                        <li>Standard Delivery: 3-5 business days</li>
                        <li>Express Delivery: 1-2 business days</li>
                      </ul>
                    </div>
                  )}
                  {activeTab === "reviews" && (
                    <div className="animate-in fade-in duration-500">
                      <p>Customer reviews will be available soon. We are collecting feedback from our early adopters.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="py-24 bg-surface border-t border-border">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-3xl font-bold mb-10 text-fg">You may also like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.map((p) => (
                <RelatedProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
