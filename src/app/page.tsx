"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { productsApi, categoriesApi } from "@/lib/api";
import type { Product as ApiProduct, Category } from "@/lib/api";
import { PLACEHOLDER_IMAGE, adaptApiProductToProduct, type Product } from "@/lib/products";

const defaultCategories = [
  { name: "Technology", href: "/shop?cat=technology", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80" },
  { name: "Home & Living", href: "/shop?cat=home", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80" },
  { name: "Apparel", href: "/shop?cat=apparel", image: "https://images.unsplash.com/photo-1523381210434-271e8be11523?auto=format&fit=crop&w=600&q=80" },
  { name: "Wellness", href: "/shop?cat=wellness", image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80" },
];

function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.id}`} className="group block text-left bg-surface rounded-2xl p-4 transition-all duration-300 hover:premium-shadow hover:-translate-y-1">
      <div className="aspect-[4/5] bg-bg rounded-xl overflow-hidden mb-5 relative">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      <div className="flex justify-between items-start">
        <div className="pr-4">
          <div className="font-semibold text-lg text-fg mb-1 line-clamp-1">{product.name}</div>
          <div className="text-muted text-sm font-medium">{product.category}</div>
        </div>
        <div className="font-bold text-lg text-fg whitespace-nowrap">${product.price.toFixed(2)}</div>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const [categories, setCategories] = useState(defaultCategories);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [cats, prods] = await Promise.all([
          categoriesApi.getAll().catch(() => []),
          productsApi.getAll().catch(() => []),
        ]);

        if (cats.length > 0) {
          setCategories(cats.map((c: Category, i: number) => ({
            name: c.name,
            href: `/shop?cat=${encodeURIComponent(c.name.toLowerCase())}`,
            image: defaultCategories[i % defaultCategories.length].image,
          })));
        }

        setFeaturedProducts(prods.slice(0, 3).map(adaptApiProductToProduct));
      } catch {
        setFeaturedProducts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="w-12 h-12 border-4 border-border border-t-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-bg min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-24 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-accent/5 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <span className="inline-block py-1.5 px-4 rounded-full bg-surface border border-border text-sm font-medium text-accent mb-8 shadow-sm">
            Welcome to the new standard
          </span>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.05] mb-8 text-fg">
            Elevate your <br />
            <span className="text-accent">everyday.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted max-w-2xl mx-auto mb-12 font-medium">
            A disciplined collection of the world&apos;s finest essentials, thoughtfully designed for the modern home and lifestyle.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full font-semibold text-base bg-accent text-white shadow-lg shadow-accent/30 hover:shadow-xl hover:shadow-accent/40 hover:-translate-y-1 transition-all duration-300"
            >
              Explore Collection
            </Link>
            <a
              href="#categories"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full font-semibold text-base bg-surface text-fg border border-border hover:bg-bg hover:border-muted transition-all duration-300"
            >
              View Domains
            </a>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <h2 className="text-4xl font-bold text-fg mb-3">Curated Domains</h2>
              <p className="text-muted text-lg font-medium">Explore our thoughtfully organized categories.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat, index) => (
              <Link key={cat.name} href={cat.href} className="group block">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden mb-4 shadow-sm group-hover:premium-shadow transition-shadow duration-300">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute bottom-0 inset-x-0 p-6 flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-white">{cat.name}</h3>
                    <div className="w-10 h-10 rounded-full glass flex items-center justify-center text-white transform translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                      →
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <h2 className="text-4xl font-bold text-fg mb-3">Seasonal Highlights</h2>
              <p className="text-muted text-lg font-medium">Our current focus for the season.</p>
            </div>
            <Link href="/shop" className="inline-flex items-center font-semibold text-accent hover:text-fg transition-colors duration-300">
              View all products <span className="ml-2">→</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {featuredProducts.length === 0 && (
            <div className="text-center py-20 bg-surface rounded-2xl border border-border">
              <p className="text-muted text-lg font-medium">No products available yet.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
