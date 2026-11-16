import { gameOrigin } from "@/lib/game-origin";
import { previewMediaPolicy } from "@/lib/game-preview";
import { y8FrameSources } from "@/lib/y8-demo";
import { aiGameFrameSources } from "@/lib/ai-game-frame-policy";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const development = process.env.NODE_ENV === "development";
  const aiFrames = await aiGameFrameSources(request.nextUrl.pathname, request.nextUrl.hostname,
    process.env.GAVIX_API_INTERNAL_URL ?? "http://127.0.0.1:8080");
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${development ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "worker-src 'self'",
    previewMediaPolicy(request.nextUrl.pathname),
    "font-src 'self'",
    `connect-src 'self' https://www.googleapis.com/upload/drive/v3/files${gameOrigin(process.env.GAVIX_GAME_ORIGIN) ? " " + gameOrigin(process.env.GAVIX_GAME_ORIGIN) : ""}${development ? " ws://127.0.0.1:3000" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    `frame-src https://challenges.cloudflare.com${gameOrigin(process.env.GAVIX_GAME_ORIGIN) ? " " + gameOrigin(process.env.GAVIX_GAME_ORIGIN) : ""}${y8FrameSources(request.nextUrl.pathname)}${aiFrames}`,
  ].join("; ");
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  if (/\/(?:admin\/)?ai-games\//.test(request.nextUrl.pathname)) response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = { matcher: ["/vi/:path*", "/en/:path*"] };
