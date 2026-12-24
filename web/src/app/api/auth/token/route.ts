import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

/**
 * Same-origin proxy for POST/GET /api/auth/token.
 *
 * BetterAuth stores its session cookie on the frontend origin. In production
 * the Express API runs on a different origin, so the browser never sends that
 * cookie with a direct request to the API's token endpoint. This route runs on
 * the frontend origin, receives the cookie, and forwards it server-side to the
 * Express token endpoint, which exchanges the session for a JWT.
 */
async function proxyTokenRequest(request: Request) {
  const cookie = request.headers.get("cookie");
  if (!cookie) {
    return NextResponse.json(
      { success: false, message: "Please login first." },
      { status: 401 }
    );
  }

  try {
    const upstream = await fetch(`${API_URL}/api/auth/token`, {
      method: request.method,
      headers: {
        cookie,
        accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    const body = await upstream.text();
    return new NextResponse(body, {
      status: upstream.status,
      headers: {
        "content-type":
          upstream.headers.get("content-type") || "application/json",
        "cache-control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Could not reach the authentication service. Please try again.",
      },
      { status: 502 }
    );
  }
}

export async function GET(request: Request) {
  return proxyTokenRequest(request);
}

export async function POST(request: Request) {
  return proxyTokenRequest(request);
}
