import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/products";

interface ProductCardProps {
  product: Product;
  variant?: "default" | "minimal" | "related";
}

export default function ProductCard({ product, variant = "default" }: ProductCardProps) {
  const imageUrl = product.images[0];

  if (variant === "minimal") {
    return (
      <Link href={`/product/${product.id}`} className="block text-left">
        <div className="aspect-square bg-border rounded-md overflow-hidden mb-4">
          <Image
            src={imageUrl}
            alt={product.name}
            width={400}
            height={400}
            className="w-full h-full object-cover transition-transform duration-200 hover:scale-105"
          />
        </div>
        <div className="flex justify-between items-baseline">
          <div>
            <div className="font-medium text-base">{product.name}</div>
            <div className="text-muted text-sm">{product.category}</div>
          </div>
          <div className="font-semibold">${product.price}</div>
        </div>
      </Link>
    );
  }

  if (variant === "related") {
    return (
      <Link href={`/product/${product.id}`} className="block text-left">
        <div className="aspect-square bg-border rounded-md overflow-hidden mb-3">
          <Image
            src={imageUrl}
            alt={product.name}
            width={300}
            height={300}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex justify-between items-baseline">
          <div className="font-medium text-sm">{product.name}</div>
          <div className="font-semibold text-sm">${product.price}</div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/product/${product.id}`} className="block text-left">
      <div className="aspect-square bg-border rounded-md overflow-hidden mb-4 relative group">
        <Image
          src={imageUrl}
          alt={product.name}
          width={400}
          height={400}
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
    </Link>
  );
}
