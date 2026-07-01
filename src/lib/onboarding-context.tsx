"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { BusinessType, ColorPaletteKey } from "@/types/database";

export interface ProductDraft {
  name: string;
  price: string;
  description: string;
  photoUrl: string | null;
}

export interface OnboardingData {
  name: string;
  subdomain: string;
  businessType: BusinessType | "";
  logoUrl: string | null;
  colorPalette: ColorPaletteKey;
  products: ProductDraft[];
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  province: string;
}

const EMPTY_DATA: OnboardingData = {
  name: "",
  subdomain: "",
  businessType: "",
  logoUrl: null,
  colorPalette: "ocean",
  products: [],
  phone: "",
  whatsapp: "",
  address: "",
  city: "",
  province: "",
};

const STORAGE_KEY = "ikaruspay-onboarding";

interface OnboardingContextValue {
  data: OnboardingData;
  update: (partial: Partial<OnboardingData>) => void;
  reset: () => void;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<OnboardingData>(EMPTY_DATA);

  useEffect(() => {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setData({ ...EMPTY_DATA, ...JSON.parse(raw) });
      } catch {
        // dados corrompidos no sessionStorage, ignora e começa do zero
      }
    }
  }, []);

  function update(partial: Partial<OnboardingData>) {
    setData((prev) => {
      const next = { ...prev, ...partial };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  function reset() {
    sessionStorage.removeItem(STORAGE_KEY);
    setData(EMPTY_DATA);
  }

  return (
    <OnboardingContext.Provider value={{ data, update, reset }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error("useOnboarding deve ser usado dentro de OnboardingProvider");
  }
  return context;
}
