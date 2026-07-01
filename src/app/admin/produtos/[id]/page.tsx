import { notFound } from "next/navigation";
import { getProductById } from "@/lib/data/store";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold text-gray-900">Editar produto</h1>
      <ProductForm product={product} />
    </div>
  );
}
