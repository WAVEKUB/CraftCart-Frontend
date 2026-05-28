"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { productsApi, categoriesApi } from "@/lib/api";
import type { Product as ApiProduct, Category } from "@/lib/api";
import { PLACEHOLDER_IMAGE, adaptApiProductToProduct, type Product } from "@/lib/products";
import { useCart } from "@/context/CartContext";

function ProductCard({ product, onQuickAdd }: { product: Product; onQuickAdd: (product: Product) => void }) {
  return (
    <div className="group relative">
      <a href={`/product/${product.id}`} className="block text-left">
        <div className="aspect-square bg-border rounded-md overflow-hidden mb-4 relative">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        </div>
        <div className="flex justify-between items-baseline">
          <div>
            <div className="font-medium text-base">{product.name}</div>
            <div className="text-muted text-xs">{product.category}</div>
          </div>
          <div className="font-semibold text-base">${product.price}</div>
        </div>
      </a>
      <button
        onClick={() => onQuickAdd(product)}
        className="absolute bottom-16 right-0 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all bg-accent text-white p-2 rounded-sm hover:opacity-90"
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
          <path d="M5 12h14" />
          <path d="M12 5v14" />
        </svg>
      </button>
    </div>
  );
}

function ShopContent() {
  const searchParams = useSearchParams();
  const { addToCart, refreshCart } = useCart();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [apiCategories, setApiCategories] = useState<string[]>(["All Products"]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("cat") ? decodeURIComponent(searchParams.get("cat")!) : "All Products"
  );
  const [selectedPrice, setSelectedPrice] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState("recommended");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [prods, cats] = await Promise.all([
          productsApi.getAll().catch(() => []),
          categoriesApi.getAll().catch(() => []),
        ]);
        setAllProducts(prods.map(adaptApiProductToProduct));
        const catNames = ["All Products", ...cats.map((c: Category) => c.name)];
        setApiCategories(catNames);
      } catch {
        setAllProducts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const priceRanges = [
    { label: "Under $50", min: 0, max: 50 },
    { label: "$50 — $200", min: 50, max: 200 },
    { label: "$200 — $500", min: 200, max: 500 },
    { label: "Over $500", min: 500, max: Infinity },
  ];

  const filteredProducts = useMemo(() => {
    let filtered = allProducts;

    if (selectedCategory !== "All Products") {
      filtered = filtered.filter(
        (p) =>
          p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (selectedPrice) {
      const range = priceRanges.find((r) => r.label === selectedPrice);
      if (range) {
        filtered = filtered.filter((p) => p.price >= range.min && p.price < range.max);
      }
    }

    if (search) {
      const query = search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      );
    }

    if (sortBy === "price-asc") {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    }

    return filtered;
  }, [allProducts, selectedCategory, selectedPrice, search, sortBy]);

  const handleQuickAdd = async (product: Product) => {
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
      await addToCart(apiProduct, 1, {});
      await refreshCart();
    } catch (error) {
      console.error("Failed to add to cart:", error);
    }
  };

  const categories = apiCategories.length > 1 ? apiCategories : ["All Products", "Technology", "Home & Living", "Apparel", "Wellness"];

  if (loading) {
    return (
      <div className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-6">Loading...</div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        <header className="mb-10">
          <h1 className="text-3xl font-semibold mb-2">Catalog</h1>
          <p className="text-muted mb-8">
            Browse our meticulously curated selection of essentials.
          </p>

          <div className="flex justify-between items-center gap-6">
            <div className="flex-1 max-w-xl relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                className="w-full pl-10 pr-4 py-3 rounded-sm border border-border bg-surface text-fg focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-muted">Sort by:</span>
              <select
                className="px-3 py-2 rounded-sm border border-border bg-surface text-fg cursor-pointer"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-[260px_1fr] gap-10">
          <aside className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Categories
              </h4>
              {categories.map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2 text-sm cursor-pointer text-fg hover:text-accent transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategory === cat}
                    onChange={() => setSelectedCategory(cat)}
                    className="accent-accent"
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Price Range
              </h4>
              {priceRanges.map((range) => (
                <label
                  key={range.label}
                  className="flex items-center gap-2 text-sm cursor-pointer text-fg hover:text-accent transition-colors"
                >
                  <input
                    type="radio"
                    name="price"
                    checked={selectedPrice === range.label}
                    onChange={() =>
                      setSelectedPrice(
                        selectedPrice === range.label ? null : range.label
                      )
                    }
                    className="accent-accent"
                  />
                  <span>{range.label}</span>
                </label>
              ))}
            </div>
          </aside>

          <main>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-20 text-muted">
                No products found matching your criteria.
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="pt-24 pb-20"><div className="max-w-7xl mx-auto px-6">Loading...</div></div>}>
      <ShopContent />
    </Suspense>
  );
}
