import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAllProductsForStore, getStoreForOwner } from "@/lib/data/store";
import { ProductRow } from "@/components/admin/ProductRow";

export default async function AdminProductsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const store = await getStoreForOwner(user!.id);
  const products = await getAllProductsForStore(store!.id);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Produtos</h1>
        <Link
          href="/admin/produtos/novo"
          className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white"
        >
          + Novo produto
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="text-sm text-gray-500">Ainda não tens produtos. Adiciona o primeiro.</p>
      ) : (
        <div>
          {products.map((product) => (
            <ProductRow key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
