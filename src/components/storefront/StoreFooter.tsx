import type { Store } from "@/types/database";

export function StoreFooter({ store }: { store: Store }) {
  return (
    <footer
      className="mt-6 border-t px-4 py-6 text-sm"
      style={{ borderColor: "var(--store-primary)", color: "var(--store-text)" }}
    >
      <p className="font-medium">{store.name}</p>
      <p>{store.address}, {store.city}</p>
      <p>Tel: {store.phone}</p>
      {store.whatsapp ? <p>WhatsApp: {store.whatsapp}</p> : null}
    </footer>
  );
}
