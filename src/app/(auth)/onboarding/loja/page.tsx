"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useOnboarding } from "@/lib/onboarding-context";
import { slugify } from "@/lib/utils";
import { storeStep1Schema, subdomainSchema } from "@/lib/validations/store";

const BUSINESS_TYPES: { value: string; label: string }[] = [
  { value: "moda", label: "Moda e vestuário" },
  { value: "alimentacao", label: "Alimentação" },
  { value: "eletronica", label: "Eletrónica" },
  { value: "beleza", label: "Beleza e cosmética" },
  { value: "casa", label: "Casa e decoração" },
  { value: "outro", label: "Outro" },
];

export default function OnboardingLojaPage() {
  const router = useRouter();
  const { data, update } = useOnboarding();

  const [name, setName] = useState(data.name);
  const [businessType, setBusinessType] = useState(data.businessType);
  const [subdomain, setSubdomain] = useState(data.subdomain);
  const [subdomainTouched, setSubdomainTouched] = useState(Boolean(data.subdomain));
  const [logoUrl, setLogoUrl] = useState<string | null>(data.logoUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (!subdomainTouched) {
      setSubdomain(slugify(value));
    }
  }

  async function handleLogoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("bucket", "store-logos");

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    setUploading(false);

    if (!res.ok) {
      setError("Não foi possível enviar o logo. Tenta uma imagem mais pequena.");
      return;
    }

    const body = await res.json();
    setLogoUrl(body.url);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = storeStep1Schema.safeParse({ name, businessType, logoUrl });
    const subdomainParsed = subdomainSchema.safeParse(subdomain);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    if (!subdomainParsed.success) {
      setError(subdomainParsed.error.issues[0]?.message ?? "Subdomínio inválido");
      return;
    }

    update({
      name: parsed.data.name,
      businessType: parsed.data.businessType,
      logoUrl: logoUrl,
      subdomain: subdomainParsed.data,
    });
    router.push("/onboarding/cores");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h1 className="text-lg font-semibold text-gray-900">A tua loja</h1>

      <div>
        <label className="block text-sm font-medium text-gray-700">Nome da loja</label>
        <input
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          required
          minLength={2}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Tipo de negócio</label>
        <select
          value={businessType}
          onChange={(event) => setBusinessType(event.target.value as typeof businessType)}
          required
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="" disabled>
            Escolhe uma opção
          </option>
          {BUSINESS_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Endereço da loja</label>
        <div className="mt-1 flex items-center rounded-md border border-gray-300 text-sm">
          <input
            value={subdomain}
            onChange={(event) => {
              setSubdomainTouched(true);
              setSubdomain(slugify(event.target.value));
            }}
            required
            className="w-full px-3 py-2"
          />
          <span className="whitespace-nowrap px-3 text-gray-500">.ikaruspay.ao</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Logo (opcional)</label>
        {logoUrl ? (
          <div className="relative mt-1 h-16 w-16 overflow-hidden rounded-full bg-gray-100">
            <Image src={logoUrl} alt="" fill className="object-cover" />
          </div>
        ) : null}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleLogoChange}
          className="mt-1 text-sm"
        />
        {uploading ? <p className="text-xs text-gray-500">A enviar...</p> : null}
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={uploading}
        className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        Continuar
      </button>
    </form>
  );
}
