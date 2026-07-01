import Image from "next/image";
import type { Store } from "@/types/database";

export function StoreHeader({ store }: { store: Store }) {
  return (
    <header
      className="sticky top-0 z-10 flex items-center gap-3 border-b px-4 py-3"
      style={{ backgroundColor: "var(--store-bg)", borderColor: "var(--store-primary)" }}
    >
      {store.logo_url ? (
        <Image
          src={store.logo_url}
          alt={store.name}
          width={40}
          height={40}
          className="h-10 w-10 rounded-full object-cover"
        />
      ) : (
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white"
          style={{ backgroundColor: "var(--store-primary)" }}
        >
          {store.name.slice(0, 2).toUpperCase()}
        </div>
      )}
      <h1 className="truncate text-lg font-semibold" style={{ color: "var(--store-text)" }}>
        {store.name}
      </h1>
    </header>
  );
}
