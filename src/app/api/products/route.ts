import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { productSchema } from "@/lib/validations/product";
import { getStoreForOwner } from "@/lib/data/store";

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Dados inválidos" },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
  }

  const store = await getStoreForOwner(user.id);

  if (!store) {
    return NextResponse.json({ message: "Loja não encontrada" }, { status: 404 });
  }

  const { name, price, description, photoUrl } = parsed.data;

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      store_id: store.id,
      name,
      price,
      description: description || null,
      photo_url: photoUrl ?? null,
      is_active: true,
      sort_order: 0,
    })
    .select("id")
    .single();

  if (error || !product) {
    return NextResponse.json({ message: "Não foi possível criar o produto" }, { status: 500 });
  }

  return NextResponse.json({ productId: product.id }, { status: 201 });
}
