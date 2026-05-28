import Link from "next/link";

export default function Footer() {
  return (
    <footer className="py-20 bg-surface border-t border-border">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-start flex-wrap gap-8">
          <div className="text-left">
            <div className="font-display font-semibold text-xl mb-2">CraftCart</div>
            <p className="text-muted text-sm max-w-[300px]">
              The definitive collection of curated essentials for the modern life.
            </p>
          </div>

          <div className="flex gap-16">
            <div className="flex flex-col gap-3">
              <div className="font-semibold text-sm">Shop</div>
              <Link href="/shop" className="text-sm text-muted hover:text-fg transition-colors">
                All Products
              </Link>
              <Link href="/shop?cat=technology" className="text-sm text-muted hover:text-fg transition-colors">
                Technology
              </Link>
              <Link href="/shop?cat=home" className="text-sm text-muted hover:text-fg transition-colors">
                Home
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              <div className="font-semibold text-sm">Support</div>
              <Link href="#" className="text-sm text-muted hover:text-fg transition-colors">
                Shipping
              </Link>
              <Link href="#" className="text-sm text-muted hover:text-fg transition-colors">
                Returns
              </Link>
              <Link href="#" className="text-sm text-muted hover:text-fg transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border text-center text-xs text-muted">
          &copy; 2026 CraftCart Curations Ltd. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
