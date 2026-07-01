import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000").toLowerCase();

function extractSubdomain(request: NextRequest): string | null {
  const host = request.headers.get("host")?.toLowerCase() ?? "";
  const hostWithoutPort = host.split(":")[0];
  const rootWithoutPort = ROOT_DOMAIN.split(":")[0];

  if (hostWithoutPort === rootWithoutPort || hostWithoutPort === `www.${rootWithoutPort}`) {
    return null;
  }

  if (!hostWithoutPort.endsWith(`.${rootWithoutPort}`)) {
    // host desconhecido (ex: domínio da Vercel antes do domínio custom estar configurado)
    return null;
  }

  const subdomain = hostWithoutPort.replace(`.${rootWithoutPort}`, "");
  return subdomain || null;
}

export async function middleware(request: NextRequest) {
  const subdomain = extractSubdomain(request);

  if (subdomain) {
    const url = request.nextUrl.clone();
    url.pathname = `/loja/${subdomain}${request.nextUrl.pathname}`;
    return NextResponse.rewrite(url);
  }

  // sem subdomínio: domínio principal (landing, onboarding, admin) — refresca sessão do lojista
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
