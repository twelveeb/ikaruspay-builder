"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOnboarding } from "@/lib/onboarding-context";
import { storeStep4Schema } from "@/lib/validations/store";

export default function OnboardingContactoPage() {
  const router = useRouter();
  const { data, update, reset } = useOnboarding();

  const [phone, setPhone] = useState(data.phone);
  const [whatsapp, setWhatsapp] = useState(data.whatsapp);
  const [address, setAddress] = useState(data.address);
  const [city, setCity] = useState(data.city);
  const [province, setProvince] = useState(data.province);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = storeStep4Schema.safeParse({ phone, whatsapp, address, city, province });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }

    update(parsed.data);
    setSubmitting(true);

    const res = await fetch("/api/stores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.name,
        subdomain: data.subdomain,
        businessType: data.businessType,
        logoUrl: data.logoUrl,
        colorPalette: data.colorPalette,
        products: data.products,
        ...parsed.data,
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.message ?? "Não foi possível criar a loja");
      return;
    }

    reset();
    router.push("/admin");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h1 className="text-lg font-semibold text-gray-900">Contacto e localização</h1>

      <div>
        <label className="block text-sm font-medium text-gray-700">Telefone</label>
        <input
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          required
          placeholder="9XX XXX XXX"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">WhatsApp (opcional)</label>
        <input
          value={whatsapp}
          onChange={(event) => setWhatsapp(event.target.value)}
          placeholder="9XX XXX XXX"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Morada</label>
        <input
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          required
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Cidade</label>
        <input
          value={city}
          onChange={(event) => setCity(event.target.value)}
          required
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Província</label>
        <input
          value={province}
          onChange={(event) => setProvince(event.target.value)}
          required
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {submitting ? "A criar loja..." : "Criar a minha loja"}
      </button>
    </form>
  );
}
