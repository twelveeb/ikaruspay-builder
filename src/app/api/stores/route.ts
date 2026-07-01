import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createStoreSchema } from "@/lib/validations/store";
import { productListSchema } from "@/lib/validations/product";

const bodySchema = createStoreSchema.extend({
  products: productListSchema,
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);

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

  const { products, ...store } = parsed.data;

  const { data: createdStore, error: storeError } = await supabase
    .from("stores")
    .insert({
      owner_id: user.id,
      name: store.name,
      subdomain: store.subdomain,
      business_type: store.businessType,
      logo_url: store.logoUrl ?? null,
      color_palette: store.colorPalette,
      phone: store.phone,
      whatsapp: store.whatsapp || null,
      address: store.address,
      city: store.city,
      province: store.province,
      status: "active",
    })
    .select("id, subdomain")
    .single();

  if (storeError || !createdStore) {
    const message =
      storeError?.code === "23505" ? "Esse subdomínio já está a ser usado" : "Não foi possível criar a loja";
    return NextResponse.json({ message }, { status: storeError?.code === "23505" ? 409 : 500 });
  }

  const { error: productsError } = await supabase.from("products").insert(
    products.map((product, index) => ({
      store_id: createdStore.id,
      name: product.name,
      price: product.price,
      description: product.description || null,
      photo_url: product.photoUrl ?? null,
      is_active: true,
      sort_order: index,
    })),
  );

  if (productsError) {
    return NextResponse.json(
      { message: "Loja criada, mas houve um erro ao guardar os produtos" },
      { status: 500 },
    );
  }

  return NextResponse.json({ storeId: createdStore.id, subdomain: createdStore.subdomain }, { status: 201 });
}

export const runtime = "nodejs";
