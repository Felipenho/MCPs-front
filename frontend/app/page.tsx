"use client";
import { useState } from "react";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
type LlamaResponse = { content?: string; role?: string; [k: string]: unknown };
type FetchResult<T> = { ok: boolean; data: T | null; raw: string };

async function safeFetchJson<T>(url: string, payload: unknown): Promise<FetchResult<T>> {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const raw = await r.text();
  try { return { ok: r.ok, data: JSON.parse(raw) as T, raw }; }
  catch { return { ok: r.ok, data: null, raw }; }
}

export default function Page() {
  const [text, setText] = useState("Explique em 2 frases o que é FastMCP.");
  const [out, setOut] = useState("");

  async function callChat() {
    setOut("...");
    const payload = {
      messages: [
        { role: "system", content: "Você é técnico e sucinto." }, // opcional; server já injeta system global
        { role: "user", content: text }
      ],
      model: "llama3.1",
      temperature: 0.2,
      max_tokens: 256,
      stream: false
    };
    const { ok, data, raw } = await safeFetchJson<LlamaResponse>("/api/llama-chat", payload);
    if (!ok || !data) { setOut(`Resposta não-JSON ou erro do backend:\n${raw}`); return; }
    setOut(data.content ?? JSON.stringify(data, null, 2));
  }

  return (
    <main style={{ padding: 24, maxWidth: 800, margin: "0 auto" }}>
      <h1>Frontend → MCP-Client (Python) → MCP-Server</h1>
      <textarea rows={4} style={{ width: "100%" }} value={text} onChange={(e) => setText(e.target.value)} />
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button onClick={callChat}>llama_chat</button>
      </div>
      <pre style={{ marginTop: 16, background: "#111", color: "#0f0", padding: 12, borderRadius: 8, whiteSpace: "pre-wrap" }}>
        {out}
      </pre>
    </main>
  );
}
