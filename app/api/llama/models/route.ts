import { NextRequest, NextResponse } from "next/server";

const BASE = process.env.MCP_CLIENT_BACKEND || "http://backend:8080/api";

export async function GET(req: NextRequest) {
  // Pega o header de Authorization da requisição original
  const authorization = req.headers.get("Authorization");
  
  try {
    // Monta os headers, incluindo Authorization se disponível
    const headers: Record<string, string> = {
      "Content-Type": "application/json"
    };
    
    if (authorization) {
      headers.Authorization = authorization;
    }

    const response = await fetch(`${BASE}/llama/models`, {
      method: "GET",
      headers
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch models", models: [] },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", models: [] },
      { status: 500 }
    );
  }
}
