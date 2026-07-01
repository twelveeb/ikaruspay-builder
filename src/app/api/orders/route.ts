import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createOrderSchema } from "@/lib/validations/order";

const bodySchema = createOrderSchema.extend({
  storeId: z.string().uuid(),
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

  const { storeId, productId, quantity, customerName, customerPhone, deliveryAddress, notes } =
    parsed.data;

  const supabase = createAdminClient();

  const { data: store } = await supabase
    .from("stores")
    .select("id")
    .eq("id", storeId)
    .eq("status", "active")
    .maybeSingle();

  if (!store) {
    return NextResponse.json({ message: "Loja não encontrada" }, { status: 404 });
  }

  const { data: product } = await supabase
    .from("products")
    .select("id, name, price, store_id")
    .eq("id", productId)
    .eq("store_id", storeId)
    .eq("is_active", true)
    .maybeSingle();

  if (!product) {
    return NextResponse.json({ message: "Produto não encontrado" }, { status: 404 });
  }

  const totalAmount = product.price * quantity;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      store_id: storeId,
      customer_name: customerName,
      customer_phone: customerPhone,
      delivery_address: deliveryAddress,
      notes: notes || null,
      status: "pending",
      payment_status: "pending",
      payment_method: null,
      payment_reference: null,
      total_amount: totalAmount,
    })
    .select("id")
    .single();

  if (orderError || !order) {
    return NextResponse.json({ message: "Não foi possível criar a encomenda" }, { status: 500 });
  }

  const { error: itemError } = await supabase.from("order_items").insert({
    order_id: order.id,
    product_id: product.id,
    product_name: product.name,
    unit_price: product.price,
    quantity,
    subtotal: totalAmount,
  });

  if (itemError) {
    return NextResponse.json({ message: "Não foi possível registar o item da encomenda" }, { status: 500 });
  }

  return NextResponse.json({ orderId: order.id }, { status: 201 });
}
