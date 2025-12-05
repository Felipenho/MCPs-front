import { NextRequest, NextResponse } from "next/server";

const BASE = process.env.MCP_CLIENT_BACKEND || "http://backend:8080/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { conversationId, userMessage, ...chatPayload } = body;
    
    const authHeader = req.headers.get("authorization");
    
    // Salva mensagem do usuário, se conversationId fornecido
    if (conversationId && userMessage) {
      try {
        await fetch(`${BASE}/conversations/${conversationId}/messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": authHeader ? authHeader : "",
          },
          body: JSON.stringify({
            role: "user",
            content: userMessage,
          })
        });
      } catch {
        // Continua mesmo se falhar ao salvar
      }
    }
    
    // Chama o chat
    const response = await fetch(`${BASE}/llama/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader ? authHeader : "",
      },
      body: JSON.stringify(chatPayload)
    });

    const text = await response.text();
    const contentType = response.headers.get("content-type") || "";

    // Valida se a resposta é JSON
    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { 
          error: "Upstream non-JSON response", 
          status: response.status, 
          body: text 
        },
        { status: response.status || 502 }
      );
    }

    // Salva mensagem do assistente, se conversationId fornecido
    if (conversationId && response.ok) {
      try {
        const chatResponse = JSON.parse(text);
        if (chatResponse.content) {
          await fetch(`${BASE}/conversations/${conversationId}/messages`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": authHeader ? authHeader : "",
            },
            body: JSON.stringify({
              role: "assistant",
              content: chatResponse.content,
            })
          });
        }
      } catch {
        // Continua mesmo se falhar ao salvar
      }
    }

    // Retorna o JSON sem reparsear
    return new NextResponse(text, {
      status: response.status,
      headers: { "content-type": "application/json" },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error", message: String(error) },
      { status: 500 }
    );
  }
}
