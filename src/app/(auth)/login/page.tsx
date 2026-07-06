"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Nota: usamos código de 6 dígitos em vez de link clicável.
// O Gmail (e outros clientes de email) faz scan automático de links por segurança,
// o que consome o token de uso único do magic link antes do utilizador clicar —
// resultando em "link inválido ou expirado" mesmo no primeiro clique.
// Um código introduzido manualmente não sofre desse problema.
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithOtp({
      email,
    });

    setSubmitting(false);

    if (signInError) {
      setError(
        signInError.message.includes("rate limit") || signInError.message.includes("security")
          ? "Demasiados pedidos. Espera um pouco antes de tentar novamente."
          : "Não foi possível enviar o código. Verifica o email e tenta novamente.",
      );
      return;
    }

    setStep("code");
  }

  async function handleVerifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "email",
    });

    setSubmitting(false);

    if (verifyError) {
      setError("Código inválido ou expirado. Pede um novo código.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <h1 className="mb-2 text-xl font-semibold">Entrar</h1>
      <p className="mb-6 text-sm text-gray-500">
        {step === "email"
          ? "Recebe um código de acesso por email — sem password."
          : `Introduz o código enviado para ${email}.`}
      </p>

      {step === "email" ? (
        <form onSubmit={handleSendCode} className="flex flex-col gap-3">
          <input
            type="email"
            required
            placeholder="o-teu-email@exemplo.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {submitting ? "A enviar..." : "Enviar código de acesso"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyCode} className="flex flex-col gap-3">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            placeholder="123456"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-center text-lg tracking-widest"
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {submitting ? "A verificar..." : "Confirmar código"}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setCode("");
              setError(null);
            }}
            className="text-sm text-gray-500 underline"
          >
            Usar outro email
          </button>
        </form>
      )}
    </div>
  );
}
