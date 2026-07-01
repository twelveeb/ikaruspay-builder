"use client";

import { usePathname } from "next/navigation";

const STEPS = [
  { path: "/onboarding/loja", label: "Loja" },
  { path: "/onboarding/cores", label: "Cores" },
  { path: "/onboarding/produtos", label: "Produtos" },
  { path: "/onboarding/contacto", label: "Contacto" },
];

export function OnboardingProgress() {
  const pathname = usePathname();
  const currentIndex = STEPS.findIndex((step) => step.path === pathname);

  return (
    <div className="mb-6 flex gap-2">
      {STEPS.map((step, index) => (
        <div key={step.path} className="flex-1">
          <div
            className={`h-1.5 rounded-full ${index <= currentIndex ? "bg-gray-900" : "bg-gray-200"}`}
          />
          <p className="mt-1 text-center text-xs text-gray-500">{step.label}</p>
        </div>
      ))}
    </div>
  );
}
