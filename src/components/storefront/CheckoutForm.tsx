"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CheckoutForm({
  storeId,
  productId,
  primaryColor,
}: {
  storeId: string;
  productId: string;
  primaryColor: string;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(event.currentTarget);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        storeId,
        productId,
        quantity: 1,
        customerName: form.get("customerName"),
        customerPhone: form.get("customerPhone"),
        deliveryAddress: form.get("deliveryAddress"),
        notes: form.get("notes"),
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.message ?? "Não foi possível registar a encomenda. Tenta novamente.");
      return;
    }

    const data = await res.json();
    setOrderId(data.orderId);
    router.refresh();
  }

  if (orderId) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
        <p className="font-medium">Encomenda registada com sucesso!</p>
        <p className="mt-1">
          A loja vai entrar em contacto para confirmar a entrega e o pagamento.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div>
        <label className="block text-sm font-medium text-gray-700">Nome</label>
        <input
          name="customerName"
          required
          minLength={2}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Telefone</label>
        <input
          name="customerPhone"
          required
          placeholder="9XX XXX XXX"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Morada de entrega</label>
        <textarea
          name="deliveryAddress"
          required
          minLength={5}
          rows={2}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Notas (opcional)</label>
        <textarea
          name="notes"
          rows={2}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 rounded-md px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        style={{ backgroundColor: primaryColor }}
      >
        {submitting ? "A confirmar..." : "Confirmar encomenda"}
      </button>
    </form>
  );
}
