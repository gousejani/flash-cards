import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const configuredApiKey = process.env.API_KEY;

  if (!configuredApiKey) {
    return NextResponse.json(
      { error: "API key is not configured on server" },
      { status: 500 },
    );
  }

  const { pathname } = request.nextUrl;
  if (pathname === "/api/health") {
    return NextResponse.next();
  }

  const requestApiKey = request.headers.get("x-api-key");
  if (requestApiKey !== configuredApiKey) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
