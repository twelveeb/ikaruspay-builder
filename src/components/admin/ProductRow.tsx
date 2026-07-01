"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Product } from "@/types/database";
import { formatKwanza } from "@/lib/utils";

export function ProductRow({ product }: { product: Product }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggleActive() {
    setBusy(true);
    await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !product.is_active }),
    });
    setBusy(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm(`Remover "${product.name}"? Esta ação não pode ser desfeita.`)) return;
    setBusy(true);
    await fetch(`/api/products/${product.id}`, { method: "DELETE" });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3 border-b py-3">
      <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
        {product.photo_url ? (
          <Image src={product.photo_url} alt="" fill className="object-cover" />
        ) : null}
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900">{product.name}</p>
        <p className="text-sm text-gray-500">{formatKwanza(product.price)}</p>
        {!product.is_active ? (
          <span className="text-xs font-medium text-amber-600">Inativo</span>
        ) : null}
      </div>
      <Link
        href={`/admin/produtos/${product.id}`}
        className="text-sm font-medium text-gray-700 underline"
      >
        Editar
      </Link>
      <button
        onClick={toggleActive}
        disabled={busy}
        className="text-sm font-medium text-gray-700 underline disabled:opacity-60"
      >
        {product.is_active ? "Desativar" : "Ativar"}
      </button>
      <button
        onClick={handleDelete}
        disabled={busy}
        className="text-sm font-medium text-red-600 underline disabled:opacity-60"
      >
        Remover
      </button>
    </div>
  );
}
