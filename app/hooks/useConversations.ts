import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../contexts/AuthContext";

export type ChatMessage = { 
  role: "user" | "assistant"; 
  content: string; 
  timestamp: number;
  id?: number;
};

export type Conversation = { 
  id: number | string;
  title: string; 
  messages: ChatMessage[]; 
  createdAt: number;
  updatedAt?: number;
  model_name?: string;
};

type BackendConversation = {
  id: number;
  title: string;
  model_name: string;
  system_prompt?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at?: string;
  message_count: number;
  last_message_at?: string;
};

type BackendConversationWithMessages = BackendConversation & {
  messages: {
    id: number;
    role: string;
    content: string;
    created_at: string;
    token_count?: number;
    processing_time?: number;
  }[];
};

export function useConversations() {
  const { token, isAuthenticated } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Função auxiliar para fazer requisições via Next.js API routes
  const fetchBackend = useCallback(async (
    endpoint: string,
    options: RequestInit = {}
  ) => {
    if (!token) {
      throw new Error("Token de autenticação não disponível");
    }

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      ...options.headers,
    };

    const response = await fetch(`/api${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erro ${response.status}: ${errorText}`);
    }

    return response.json();
  }, [token]);

  // Carregar conversas do backend
  const loadConversations = useCallback(async () => {
    if (!isAuthenticated || !token) return;

    setLoading(true);
    setError(null);

    try {
      const data: BackendConversation[] = await fetchBackend("/conversations");
      
      const mappedConversations: Conversation[] = data.map((conv) => ({
        id: conv.id,
        title: conv.title || "Nova Conversa",
        messages: [], // Mensagens serão carregadas sob demanda
        createdAt: new Date(conv.created_at).getTime(),
        updatedAt: conv.updated_at ? new Date(conv.updated_at).getTime() : undefined,
        model_name: conv.model_name,
      }));

      setConversations(mappedConversations);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar conversas");
      console.error("Erro ao carregar conversas:", err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, token, fetchBackend]);

  // Carregar mensagens de uma conversa específica
  const loadConversationMessages = useCallback(async (
    conversationId: number
  ): Promise<ChatMessage[]> => {
    try {
      const data: BackendConversationWithMessages = await fetchBackend(
        `/conversations/${conversationId}`
      );

      return data.messages.map((msg) => ({
        id: msg.id,
        role: msg.role as "user" | "assistant",
        content: msg.content,
        timestamp: new Date(msg.created_at).getTime(),
      }));
    } catch (err) {
      console.error("Erro ao carregar mensagens:", err);
      return [];
    }
  }, [fetchBackend]);

  // Criar nova conversa
  const createConversation = useCallback(async (
    title: string,
    modelName: string
  ): Promise<Conversation | null> => {
    try {
      const payload = {
        title,
        model_name: modelName,
        system_prompt: "Você é um assistente técnico e prestativo.",
        metadata: {}
      };

      const data: BackendConversation = await fetchBackend("/conversations", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const newConv: Conversation = {
        id: data.id,
        title: data.title,
        messages: [],
        createdAt: new Date(data.created_at).getTime(),
        model_name: data.model_name,
      };

      setConversations((prev) => [newConv, ...prev]);
      return newConv;
    } catch (err) {
      console.error("Erro ao criar conversa:", err);
      setError(err instanceof Error ? err.message : "Erro ao criar conversa");
      return null;
    }
  }, [fetchBackend]);

  // Adicionar mensagem a uma conversa
  const addMessage = useCallback(async (
    conversationId: number,
    role: "user" | "assistant",
    content: string
  ): Promise<void> => {
    try {
      const payload = {
        role,
        content,
      };

      await fetchBackend(`/conversations/${conversationId}/messages`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      // Atualiza localmente
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                messages: [
                  ...conv.messages,
                  { role, content, timestamp: Date.now() },
                ],
                updatedAt: Date.now(),
              }
            : conv
        )
      );
    } catch (err) {
      console.error("Erro ao adicionar mensagem:", err);
      throw err;
    }
  }, [fetchBackend]);

  // Deletar conversa
  const deleteConversation = useCallback(async (
    conversationId: number
  ): Promise<void> => {
    try {
      await fetchBackend(`/conversations/${conversationId}`, {
        method: "DELETE",
      });

      setConversations((prev) => prev.filter((c) => c.id !== conversationId));
    } catch (err) {
      console.error("Erro ao deletar conversa:", err);
      setError(err instanceof Error ? err.message : "Erro ao deletar conversa");
    }
  }, [fetchBackend]);

  // Atualizar título da conversa
  const updateConversationTitle = useCallback(async (
    conversationId: number,
    title: string
  ): Promise<void> => {
    try {
      await fetchBackend(`/conversations/${conversationId}`, {
        method: "PUT",
        body: JSON.stringify({ title }),
      });

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId ? { ...conv, title } : conv
        )
      );
    } catch (err) {
      console.error("Erro ao atualizar título:", err);
    }
  }, [fetchBackend]);

  // Carregar conversas ao montar (apenas se autenticado)
  useEffect(() => {
    if (isAuthenticated && token) {
      loadConversations();
    }
  }, [isAuthenticated, token, loadConversations]);

  return {
    conversations,
    loading,
    error,
    loadConversations,
    loadConversationMessages,
    createConversation,
    addMessage,
    deleteConversation,
    updateConversationTitle,
  };
}
