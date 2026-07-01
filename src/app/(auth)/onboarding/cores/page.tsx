"use client";

import { useRouter } from "next/navigation";
import { useOnboarding } from "@/lib/onboarding-context";
import { COLOR_PALETTE_LIST } from "@/config/color-palettes";
import type { ColorPaletteKey } from "@/types/database";

export default function OnboardingCoresPage() {
  const router = useRouter();
  const { data, update } = useOnboarding();

  function handleSelect(key: ColorPaletteKey) {
    update({ colorPalette: key });
  }

  function handleContinue() {
    router.push("/onboarding/produtos");
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-semibold text-gray-900">Escolhe as cores da tua loja</h1>

      <div className="grid grid-cols-2 gap-3">
        {COLOR_PALETTE_LIST.map((palette) => (
          <button
            key={palette.key}
            type="button"
            onClick={() => handleSelect(palette.key)}
            className={`rounded-lg border-2 p-3 text-left ${
              data.colorPalette === palette.key ? "border-gray-900" : "border-transparent"
            }`}
            style={{ backgroundColor: palette.background }}
          >
            <div className="flex gap-1">
              <span
                className="h-6 w-6 rounded-full"
                style={{ backgroundColor: palette.primary }}
              />
              <span
                className="h-6 w-6 rounded-full"
                style={{ backgroundColor: palette.accent }}
              />
            </div>
            <p className="mt-2 text-sm font-medium" style={{ color: palette.text }}>
              {palette.label}
            </p>
          </button>
        ))}
      </div>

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
