import Image from "next/image";
import { notFound } from "next/navigation";
import { getProduct, getStoreBySubdomain } from "@/lib/data/store";
import { COLOR_PALETTES } from "@/config/color-palettes";
import { formatKwanza } from "@/lib/utils";
import { CheckoutForm } from "@/components/storefront/CheckoutForm";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ subdomain: string; productId: string }>;
}) {
  const { subdomain, productId } = await params;
  const store = await getStoreBySubdomain(subdomain);

  if (!store) {
    notFound();
  }

  const product = await getProduct(productId);

  if (!product || product.store_id !== store.id) {
    notFound();
  }

  const palette = COLOR_PALETTES[store.color_palette];

  return (
    <div className="min-h-screen px-4 py-6" style={{ backgroundColor: palette.background }}>
      <div className="mx-auto max-w-md">
        <h1 className="mb-4 text-lg font-semibold" style={{ color: palette.text }}>
          Finalizar encomenda
        </h1>

        <div className="mb-4 flex gap-3 rounded-lg border bg-white p-3">
          <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
            {product.photo_url ? (
              <Image src={product.photo_url} alt={product.name} fill className="object-cover" />
            ) : null}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{product.name}</p>
            <p className="text-sm font-semibold" style={{ color: palette.primary }}>
              {formatKwanza(product.price)}
            </p>
          </div>
        </div>

        <CheckoutForm storeId={store.id} productId={product.id} primaryColor={palette.primary} />
      </div>
    </div>
  );
}
