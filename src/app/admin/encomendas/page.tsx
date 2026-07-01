import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getOrdersForStore, getStoreForOwner } from "@/lib/data/store";
import { formatKwanza } from "@/lib/utils";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const store = await getStoreForOwner(user!.id);
  const orders = await getOrdersForStore(store!.id);

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold text-gray-900">Encomendas</h1>

      {orders.length === 0 ? (
        <p className="text-sm text-gray-500">Ainda não recebeste encomendas.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {orders.map((order) => (
            <div key={order.id} className="flex items-center gap-3 rounded-md border bg-white p-3">
              <div className="flex-1">
                <Link href={`/admin/encomendas/${order.id}`} className="text-sm font-medium underline">
                  {order.customer_name}
                </Link>
                <p className="text-xs text-gray-500">{order.customer_phone}</p>
              </div>
              <p className="text-sm font-semibold">{formatKwanza(order.total_amount)}</p>
              <OrderStatusSelect orderId={order.id} status={order.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
