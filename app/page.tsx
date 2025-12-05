"use client";
import { useState, useEffect, useRef } from "react";
import styles from "./page.module.css";
import MessageContent from "./components/MessageContent";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import UserHeader from "./components/auth/UserHeader";
import { useAuth } from "./contexts/AuthContext";
import { useConversations, type ChatMessage, type Conversation } from "./hooks/useConversations";
import { fetchWithAuth } from "./utils/fetchWithAuth";

type LlamaResponse = { content?: string; role?: string; [k: string]: unknown };
type FetchResult<T> = { ok: boolean; data: T | null; raw: string };
type Model = { 
  name: string; 
  size?: number; 
  modified_at?: string;
  description?: string;
  featured?: boolean;
};

async function safeFetchJson<T>(url: string, payload: unknown): Promise<FetchResult<T>> {
  const r = await fetchWithAuth(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const raw = await r.text();
  try { return { ok: r.ok, data: JSON.parse(raw) as T, raw }; }
  catch { return { ok: r.ok, data: null, raw }; }
}

function generateTitle(firstMessage: string): string {
  const cleaned = firstMessage.trim().slice(0, 50);
  return cleaned.length < firstMessage.trim().length ? `${cleaned}...` : cleaned;
}

function ChatPage() {
  const { token } = useAuth();
  const {
    conversations,
    loading: conversationsLoading,
    loadConversationMessages,
    createConversation,
    deleteConversation: deleteConversationDB,
  } = useConversations();
  
  const [currentConvId, setCurrentConvId] = useState<number | string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [availableModels, setAvailableModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showAllModels, setShowAllModels] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Busca modelos disponíveis
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetchWithAuth("/api/llama/models", { method: "GET" });
        if (response.ok) {
          const data = await response.json();
          
          if (data.models && Array.isArray(data.models)) {
            // Filtra apenas modelos de chat (exclui modelos de embeddings)
            const chatModels = data.models.filter((m: Model) => 
              !m.name.includes('embed') && !m.name.includes('embedding')
            );
            
            setAvailableModels(chatModels);
            setIsConnected(true);
            
            // Se tem modelos e não tem selecionado, usa o primeiro modelo de chat
            if (chatModels.length > 0 && !selectedModel) {
              setSelectedModel(chatModels[0].name);
            }
          } else {
            setIsConnected(false);
          }
        } else {
          setIsConnected(false);
        }
      } catch {
        setIsConnected(false);
      }
    };
    fetchModels();
  }, [token, selectedModel]);

  // Define a primeira conversa como ativa ao carregar
  useEffect(() => {
    if (conversations.length > 0 && !currentConvId) {
      setCurrentConvId(conversations[0].id);
    }
  }, [conversations, currentConvId]);

  // Auto-scroll para última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, currentConvId]);

  const [currentConvState, setCurrentConvState] = useState<Conversation | null>(null);

  // Carrega mensagens quando a conversa atual muda
  useEffect(() => {
    const loadMessages = async () => {
      if (!currentConvId || typeof currentConvId !== "number") return;
      
      const conv = conversations.find((c) => c.id === currentConvId);
      if (!conv) return;

      // Se já tem mensagens carregadas, usa elas
      if (conv.messages && conv.messages.length > 0) {
        setCurrentConvState(conv);
        return;
      }

      // Senão, carrega do backend
      const messages = await loadConversationMessages(currentConvId);
      setCurrentConvState({ ...conv, messages });
    };

    loadMessages();
  }, [currentConvId, conversations, loadConversationMessages]);

  const currentConv = currentConvState;

  const createNewConversation = async () => {
    const newConv = await createConversation(
      "Nova Conversa",
      selectedModel || "llama3.2:latest"
    );
    
    if (newConv) {
      setCurrentConvId(newConv.id);
      setCurrentConvState(newConv);
    }
  };

  const handleDeleteConversation = async (id: number | string) => {
    if (typeof id === "number") {
      await deleteConversationDB(id);
      if (currentConvId === id) {
        setCurrentConvId(conversations.length > 1 ? conversations[0].id : null);
        setCurrentConvState(null);
      }
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    let convId = currentConvId;
    
    // Se não há conversa atual, cria uma nova
    if (!convId) {
      const newConv = await createConversation(
        generateTitle(input),
        selectedModel || "llama3.2:latest"
      );
      
      if (!newConv) {
        console.error("Falha ao criar conversa");
        return;
      }
      
      convId = newConv.id;
      setCurrentConvId(convId);
      setCurrentConvState(newConv);
    }

    const userMessage: ChatMessage = {
      role: "user",
      content: input,
      timestamp: Date.now(),
    };

    // Adiciona mensagem do usuário localmente
    setCurrentConvState((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        messages: [...prev.messages, userMessage],
      };
    });

    setInput("");
    setLoading(true);

    try {
      // Monta o histórico completo da conversa
      const conversationHistory = currentConv?.messages || [];
      const allMessages = [
        { role: "system", content: "Você é um assistente técnico e prestativo." },
        ...conversationHistory.map(m => ({ role: m.role, content: m.content })),
        { role: "user", content: userMessage.content },
      ];

      const payload = {
        conversationId: typeof convId === "number" ? convId : undefined,
        userMessage: userMessage.content,
        messages: allMessages,
        model: selectedModel,
        temperature: 0.2,
        max_tokens: 4096,
        stream: false,
      };

      const { ok, data, raw } = await safeFetchJson<LlamaResponse>("/api/llama/chat", payload);

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: ok && data?.content ? data.content : `Erro: ${raw}`,
        timestamp: Date.now(),
      };

      // Adiciona mensagem do assistente localmente
      setCurrentConvState((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: [...prev.messages, assistantMessage],
        };
      });
    } catch (error) {
      const errorMessage: ChatMessage = {
        role: "assistant",
        content: `Erro ao enviar mensagem: ${error}`,
        timestamp: Date.now(),
      };

      setCurrentConvState((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: [...prev.messages, errorMessage],
        };
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className={styles.container}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : ""}`}>
        <UserHeader />
        
        <div className={styles.sidebarHeader}>
          <h2 className={styles.sidebarTitle}>Caerel Chat</h2>
          <button className={styles.newChatBtn} onClick={createNewConversation}>
            <span className={styles.icon}>+</span> Nova Conversa
          </button>
        </div>

        <div className={styles.conversationList}>
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`${styles.conversationItem} ${
                conv.id === currentConvId ? styles.active : ""
              }`}
              onClick={() => setCurrentConvId(conv.id)}
            >
              <div className={styles.conversationTitle}>{conv.title}</div>
              <button
                className={styles.deleteBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteConversation(conv.id);
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className={styles.sidebarFooter}>
          {conversationsLoading && (
            <div className={styles.loadingText}>Carregando conversas...</div>
          )}
        </div>
      </aside>

      {/* Toggle Sidebar Button (Mobile) */}
      <button
        className={styles.toggleSidebar}
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? "←" : "→"}
      </button>

      {/* Main Chat Area */}
      <main className={styles.main}>
        <div className={styles.messagesContainer}>
          {!currentConv || currentConv.messages.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>[CHAT]</div>
              <h2>Bem-vindo à Caerel Chat</h2>
              <p>Comece uma conversa enviando uma mensagem abaixo</p>
            </div>
          ) : (
            <div className={styles.messages}>
              {currentConv.messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`${styles.message} ${
                    msg.role === "user" ? styles.userMessage : styles.assistantMessage
                  } fade-in`}
                >
                  <div className={styles.messageHeader}>
                    <span className={styles.messageRole}>
                      {msg.role === "user" ? "Você" : "Assistente"}
                    </span>
                    <span className={styles.messageTime}>
                      {new Date(msg.timestamp).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <MessageContent content={msg.content} />
                </div>
              ))}
              {loading && (
                <div className={`${styles.message} ${styles.assistantMessage} fade-in`}>
                  <div className={styles.messageHeader}>
                    <span className={styles.messageRole}>Assistente</span>
                  </div>
                  <div className={styles.messageContent}>
                    <div className={styles.loadingDots}>
                      <span>•</span>
                      <span>•</span>
                      <span>•</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className={styles.inputContainer}>
          <div className={styles.inputWrapper}>
            <textarea
              className={styles.input}
              placeholder="Digite sua mensagem... (Enter para enviar, Shift+Enter para nova linha)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              rows={1}
              disabled={loading}
            />
            <button
              className={styles.sendBtn}
              onClick={sendMessage}
              disabled={!input.trim() || loading}
            >
              <span className={styles.sendIcon}>↑</span>
            </button>
          </div>
          
          <div className={styles.inputFooter}>
            {/* Seletor de Modelo */}
            <div className={styles.modelSelectorInline}>
              {showModelSelector && availableModels.length > 0 && (
                <div className={styles.modelDropdownInline}>
                  <div className={styles.modelDropdownHeader}>
                    <h3>Selecionar modelo</h3>
                    <button 
                      className={styles.closeBtn}
                      onClick={() => setShowModelSelector(false)}
                    >
                      ×
                    </button>
                  </div>
                  
                  <div className={styles.modelList}>
                    {availableModels
                      .slice(0, showAllModels ? undefined : 3)
                      .map((model) => (
                        <div
                          key={model.name}
                          className={`${styles.modelCard} ${
                            model.name === selectedModel ? styles.selected : ""
                          }`}
                          onClick={() => {
                            setSelectedModel(model.name);
                            setShowModelSelector(false);
                            setShowAllModels(false);
                          }}
                        >
                          <div className={styles.modelCardHeader}>
                            <span className={styles.modelName}>{model.name}</span>
                            {model.name === selectedModel && (
                              <span className={styles.activeBadge}>✓</span>
                            )}
                          </div>
                          {model.description && (
                            <p className={styles.modelDescription}>
                              {model.description}
                            </p>
                          )}
                        </div>
                      ))}
                  </div>

                  {availableModels.length > 3 && !showAllModels && (
                    <button 
                      className={styles.moreModelsBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowAllModels(true);
                      }}
                    >
                      Mais modelos →
                    </button>
                  )}
                </div>
              )}
              
              <button 
                className={styles.modelBtnInline}
                onClick={() => setShowModelSelector(!showModelSelector)}
                disabled={!isConnected}
                title="Selecionar modelo"
              >
                {selectedModel || "Carregando..."}
              </button>
            </div>

            {/* Status de Conexão */}
            <span className={`${styles.connectionStatus} ${isConnected ? styles.connected : styles.disconnected}`}>
              <span className={styles.statusDot}></span>
              {isConnected ? "Conectado" : "Não conectado"}
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <ProtectedRoute>
      <ChatPage />
    </ProtectedRoute>
  );
}
