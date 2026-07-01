import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getStoreForOwner } from "@/lib/data/store";
import { getStoreUrl } from "@/lib/urls";
import { SignOutButton } from "@/components/admin/SignOutButton";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const store = await getStoreForOwner(user.id);

  if (!store) {
    redirect("/onboarding/loja");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between border-b bg-white px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-gray-900">{store.name}</p>
          <a
            href={getStoreUrl(store.subdomain)}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-gray-500 underline"
          >
            Ver loja pública
          </a>
        </div>
        <SignOutButton />
      </header>

      <nav className="flex gap-4 border-b bg-white px-4 py-2 text-sm">
        <Link href="/admin/produtos" className="font-medium text-gray-700 hover:text-gray-900">
          Produtos
        </Link>
        <Link href="/admin/encomendas" className="font-medium text-gray-700 hover:text-gray-900">
          Encomendas
        </Link>
      </nav>

      <main className="p-4">{children}</main>
    </div>
  );
}
