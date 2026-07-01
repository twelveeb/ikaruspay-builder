import { notFound } from "next/navigation";
import { getActiveProducts, getStoreBySubdomain } from "@/lib/data/store";
import { COLOR_PALETTES } from "@/config/color-palettes";
import { StoreHeader } from "@/components/storefront/StoreHeader";
import { ProductGrid } from "@/components/storefront/ProductGrid";
import { StoreFooter } from "@/components/storefront/StoreFooter";

export default async function StorePage({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  const store = await getStoreBySubdomain(subdomain);

  if (!store) {
    notFound();
  }

  const products = await getActiveProducts(store.id);
  const palette = COLOR_PALETTES[store.color_palette];

  return (
    <div
      className="min-h-screen"
      style={
        {
          "--store-primary": palette.primary,
          "--store-bg": palette.background,
          "--store-text": palette.text,
          backgroundColor: palette.background,
        } as React.CSSProperties
      }
    >
      <StoreHeader store={store} />
      <ProductGrid products={products} />
      <StoreFooter store={store} />
    </div>
  );
}
