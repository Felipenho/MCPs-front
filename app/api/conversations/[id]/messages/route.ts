import { NextRequest, NextResponse } from "next/server";

const BASE = process.env.MCP_CLIENT_BACKEND || "http://backend:8080/api";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeader = req.headers.get("authorization");
    const { id } = await params;
    const body = await req.json();
    
    const response = await fetch(`${BASE}/conversations/${id}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader || "",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error", message: String(error) },
      { status: 500 }
    );
  }
}
