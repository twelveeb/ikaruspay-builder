"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useOnboarding, type ProductDraft } from "@/lib/onboarding-context";
import { productSchema } from "@/lib/validations/product";

const EMPTY_DRAFT: ProductDraft = { name: "", price: "", description: "", photoUrl: null };

export default function OnboardingProdutosPage() {
  const router = useRouter();
  const { data, update } = useOnboarding();

  const [draft, setDraft] = useState<ProductDraft>(EMPTY_DRAFT);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("bucket", "product-photos");

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    setUploading(false);

    if (!res.ok) {
      setError("Não foi possível enviar a foto. Tenta uma imagem mais pequena.");
      return;
    }

    const body = await res.json();
    setDraft((prev) => ({ ...prev, photoUrl: body.url }));
  }

  function handleAddProduct() {
    const parsed = productSchema.safeParse({
      name: draft.name,
      price: draft.price,
      description: draft.description,
      photoUrl: draft.photoUrl,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados do produto inválidos");
      return;
    }

    update({ products: [...data.products, draft] });
    setDraft(EMPTY_DRAFT);
    setError(null);
  }

  function handleRemoveProduct(index: number) {
    update({ products: data.products.filter((_, i) => i !== index) });
  }

  function handleContinue() {
    if (data.products.length === 0) {
      setError("Adiciona pelo menos um produto antes de continuar");
      return;
    }
    router.push("/onboarding/contacto");
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-semibold text-gray-900">Adiciona os teus produtos</h1>

      {data.products.length > 0 ? (
        <div className="flex flex-col gap-2">
          {data.products.map((product, index) => (
            <div key={index} className="flex items-center gap-3 rounded-md border bg-white p-2">
              <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
                {product.photoUrl ? (
                  <Image src={product.photoUrl} alt="" fill className="object-cover" />
                ) : null}
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium">{product.name}</p>
                <p className="text-gray-500">{product.price} Kz</p>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveProduct(index)}
                className="text-sm text-red-600 underline"
              >
                Remover
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="rounded-md border border-dashed p-3">
        <p className="mb-2 text-sm font-medium text-gray-700">Novo produto</p>
        <div className="flex flex-col gap-2">
          <input
            placeholder="Nome do produto"
            value={draft.name}
            onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Preço (Kz)"
            value={draft.price}
            onChange={(event) => setDraft((prev) => ({ ...prev, price: event.target.value }))}
            min={1}
            step="0.01"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <textarea
            placeholder="Descrição curta (opcional)"
            value={draft.description}
            onChange={(event) => setDraft((prev) => ({ ...prev, description: event.target.value }))}
            maxLength={280}
            rows={2}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handlePhotoChange}
            className="text-sm"
          />
          {uploading ? <p className="text-xs text-gray-500">A enviar...</p> : null}

          <button
            type="button"
            onClick={handleAddProduct}
            disabled={uploading}
            className="rounded-md border border-gray-900 px-3 py-2 text-sm font-medium text-gray-900 disabled:opacity-60"
          >
            + Adicionar à lista
          </button>
        </div>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="button"
        onClick={handleContinue}
        className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
      >
        Continuar
      </button>
    </div>
  );
}
