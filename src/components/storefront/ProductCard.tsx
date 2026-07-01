import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/database";
import { formatKwanza } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border bg-white shadow-sm">
      <div className="relative aspect-square w-full bg-gray-100">
        {product.photo_url ? (
          <Image
            src={product.photo_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
            Sem foto
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-medium text-gray-900">{product.name}</h3>
        {product.description ? (
          <p className="line-clamp-2 text-xs text-gray-500">{product.description}</p>
        ) : null}
        <p className="mt-auto font-semibold" style={{ color: "var(--store-primary)" }}>
          {formatKwanza(product.price)}
        </p>
        <Link
          href={`/checkout/${product.id}`}
          className="mt-2 rounded-md px-3 py-2 text-center text-sm font-medium text-white"
          style={{ backgroundColor: "var(--store-primary)" }}
        >
          Comprar
        </Link>
      </div>
    </div>
  );
}
