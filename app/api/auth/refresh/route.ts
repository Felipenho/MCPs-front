import { NextRequest, NextResponse } from "next/server";

const OAUTH_SERVER_URL = process.env.OAUTH_SERVER_URL || "http://oauth-server:8000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { refresh_token } = body;

    if (!refresh_token) {
      return NextResponse.json(
        { detail: "Refresh token é obrigatório" },
        { status: 400 }
      );
    }

    // Envia para o OAuth Server
    const response = await fetch(`${OAUTH_SERVER_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token }),
    });

    // Verificar se a resposta é JSON
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      console.error("Erro no refresh: Resposta não-JSON", { status: response.status, text });
      return NextResponse.json(
        { detail: "Erro ao renovar token - resposta inválida do servidor" },
        { status: 500 }
      );
    }

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Erro no refresh:", error);
    return NextResponse.json(
      { detail: "Erro ao renovar token" },
      { status: 500 }
    );
  }
}
