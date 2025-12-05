import { NextRequest, NextResponse } from "next/server";

const OAUTH_SERVER = process.env.OAUTH_SERVER || "http://oauth-server:8000";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const registerUrl = `${OAUTH_SERVER}/auth/register`;
    
    const response = await fetch(registerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { 
        detail: "Erro ao conectar ao servidor de autenticação",
        error: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
