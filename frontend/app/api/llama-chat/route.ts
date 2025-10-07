import { NextRequest, NextResponse } from "next/server";
const BASE = process.env.MCP_CLIENT_BACKEND || "http://localhost:8080/api";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const r = await fetch(`${BASE}/llama/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const text = await r.text();
  const ct = r.headers.get("content-type") || "";

  // se não vier JSON do backend, devolve payload claro para debug
  if (!ct.includes("application/json")) {
    return NextResponse.json(
      { error: "Upstream non-JSON response", status: r.status, body: text },
      { status: r.status || 502 }
    );
  }

  // passa o JSON *como texto* sem reparsear (evita double parse)
  return new NextResponse(text, {
    status: r.status,
    headers: { "content-type": "application/json" },
  });
}