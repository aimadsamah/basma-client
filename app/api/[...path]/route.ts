import type { NextRequest } from "next/server";

const API_ORIGIN =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxyApiRequest(
  request: NextRequest,
  { params }: RouteContext,
) {
  const { path } = await params;
  const destination = new URL(
    `/api/${path.map(encodeURIComponent).join("/")}`,
    API_ORIGIN,
  );
  destination.search = request.nextUrl.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("origin");
  headers.delete("content-length");

  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.arrayBuffer();
  const upstream = await fetch(destination, {
    method: request.method,
    headers,
    body,
    cache: "no-store",
    redirect: "manual",
  });

  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");
  responseHeaders.delete("transfer-encoding");

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxyApiRequest;
export const POST = proxyApiRequest;
export const PUT = proxyApiRequest;
export const PATCH = proxyApiRequest;
export const DELETE = proxyApiRequest;
