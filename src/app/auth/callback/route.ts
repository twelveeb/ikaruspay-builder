import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}/admin`);
    }
  }

  // sem código, ou troca falhou (ex: link já usado/expirado) — volta ao login com erro
  return NextResponse.redirect(`${origin}/login?error=link_invalido`);
}
