"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Product } from "@/types/database";

async function uploadPhoto(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("bucket", "product-photos");

  const res = await fetch("/api/upload", { method: "POST", body: formData });

  if (!res.ok) {
    throw new Error("Falha no upload da imagem");
  }

  const data = await res.json();
  return data.url as string;
}

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [photoUrl, setPhotoUrl] = useState<string | null>(product?.photo_url ?? null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const url = await uploadPhoto(file);
      setPhotoUrl(url);
    } catch {
      setError("Não foi possível enviar a foto. Tenta uma imagem mais pequena.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      name,
      price: Number(price),
      description,
      photoUrl,
    };

    const res = await fetch(isEditing ? `/api/products/${product!.id}` : "/api/products", {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSubmitting(false);

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.message ?? "Não foi possível guardar o produto");
      return;
    }

    router.push("/admin/produtos");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-3">
      <div>
        <label className="block text-sm font-medium text-gray-700">Nome do produto</label>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          minLength={2}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Preço (Kz)</label>
        <input
          type="number"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          required
          min={1}
          step="0.01"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Descrição curta</label>
        <textarea
          value={description ?? ""}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={280}
          rows={2}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Foto</label>
        {photoUrl ? (
          <div className="relative mt-1 h-24 w-24 overflow-hidden rounded-md bg-gray-100">
            <Image src={photoUrl} alt="" fill className="object-cover" />
          </div>
        ) : null}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="mt-1 text-sm"
        />
        {uploading ? <p className="text-xs text-gray-500">A enviar...</p> : null}
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting || uploading}
        className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {submitting ? "A guardar..." : isEditing ? "Guardar alterações" : "Adicionar produto"}
      </button>
    </form>
  );
}
