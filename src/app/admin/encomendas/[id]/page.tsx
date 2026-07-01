import { notFound } from "next/navigation";
import { getOrderById, getOrderItems } from "@/lib/data/store";
import { formatKwanza } from "@/lib/utils";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const items = await getOrderItems(order.id);

  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-lg font-semibold text-gray-900">Encomenda</h1>

      <div className="mb-4 rounded-md border bg-white p-4 text-sm">
        <p><span className="font-medium">Cliente:</span> {order.customer_name}</p>
        <p><span className="font-medium">Telefone:</span> {order.customer_phone}</p>
        <p><span className="font-medium">Morada:</span> {order.delivery_address}</p>
        {order.notes ? <p><span className="font-medium">Notas:</span> {order.notes}</p> : null}
        <div className="mt-2 flex items-center gap-2">
          <span className="font-medium">Estado:</span>
          <OrderStatusSelect orderId={order.id} status={order.status} />
        </div>
        <p className="mt-2">
          <span className="font-medium">Pagamento:</span> {order.payment_status}
        </p>
      </div>

      <h2 className="mb-2 text-sm font-semibold text-gray-900">Itens</h2>
      <div className="rounded-md border bg-white">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between border-b p-3 text-sm last:border-b-0">
            <span>{item.product_name} x{item.quantity}</span>
            <span>{formatKwanza(item.subtotal)}</span>
          </div>
        ))}
      </div>

      <p className="mt-3 text-right text-sm font-semibold">
        Total: {formatKwanza(order.total_amount)}
      </p>
    </div>
  );
}
