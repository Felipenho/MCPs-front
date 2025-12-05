"use client";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import styles from "./MessageContent.module.css";

interface MessageContentProps {
  content: string;
}

interface CodeBlock {
  language: string;
  code: string;
}

// Estilo inline para garantir que nada saia do container
const containerStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '100%',
  minWidth: 0,
  overflow: 'visible',
  overflowX: 'auto' as const,
};

export default function MessageContent({ content }: MessageContentProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Detecta se é JSON puro (sem markdown)
  const isPlainJson = (text: string): boolean => {
    const trimmed = text.trim();
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      try {
        JSON.parse(trimmed);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  };

  // Formata JSON com indentação e syntax highlighting
  const formatJson = (text: string): string => {
    try {
      const parsed = JSON.parse(text);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return text;
    }
  };

  // Adiciona syntax highlighting para JSON
  const highlightJson = (json: string): React.ReactNode => {
    try {
      const parsed = JSON.parse(json);
      const formatted = JSON.stringify(parsed, null, 2);
      
      return formatted.split('\n').map((line, i) => {
        // Colore as chaves (keys)
        let highlighted = line.replace(
          /"([^"]+)":/g,
          '<span class="json-key">"$1"</span>:'
        );
        
        // Colore strings
        highlighted = highlighted.replace(
          /:([\s]*)"([^"]*)"/g,
          ':<span class="json-string">"$2"</span>'
        );
        
        // Colore números
        highlighted = highlighted.replace(
          /:\s*(-?\d+\.?\d*)/g,
          ': <span class="json-number">$1</span>'
        );
        
        // Colore booleanos
        highlighted = highlighted.replace(
          /:\s*(true|false)/g,
          ': <span class="json-boolean">$1</span>'
        );
        
        // Colore null
        highlighted = highlighted.replace(
          /:\s*(null)/g,
          ': <span class="json-null">$1</span>'
        );
        
        return (
          <div key={i} dangerouslySetInnerHTML={{ __html: highlighted }} />
        );
      });
    } catch {
      return json;
    }
  };

  // Extrai blocos de código markdown
  const extractCodeBlocks = (text: string): (string | CodeBlock)[] => {
    const parts: (string | CodeBlock)[] = [];
    const regex = /```(\w+)?\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      // Adiciona texto antes do código
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }

      // Adiciona bloco de código
      const language = match[1] || "text";
      let code = match[2].trim();

      // Se for JSON, formata automaticamente
      if (language === "json") {
        code = formatJson(code);
      }

      parts.push({ language, code });
      lastIndex = regex.lastIndex;
    }

    // Adiciona texto restante
    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts.length > 0 ? parts : [text];
  };

  // Copia código para clipboard
  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      console.error("Erro ao copiar:", error);
    }
  };

  // Se for JSON puro, renderiza como JSON formatado com highlighting
  if (isPlainJson(content)) {
    const formatted = formatJson(content);
    return (
      <div className={styles.messageContent} style={containerStyle}>
        <div className={styles.codeBlock}>
          <div className={styles.codeHeader}>
            <span className={styles.language}>json</span>
            <button
              className={styles.copyBtn}
              onClick={() => copyToClipboard(formatted, 0)}
              title="Copiar código"
            >
              {copiedIndex === 0 ? "✓ Copiado" : "Copiar"}
            </button>
          </div>
          <pre className={styles.code}>
            <code>{highlightJson(formatted)}</code>
          </pre>
        </div>
      </div>
    );
  }

  // Processa conteúdo com blocos de código markdown
  const parts = extractCodeBlocks(content);

  // Se não tem blocos de código, renderiza com markdown
  if (parts.length === 1 && typeof parts[0] === "string") {
    return (
      <div className={styles.messageContent} style={containerStyle}>
        <ReactMarkdown className={styles.markdown}>{content}</ReactMarkdown>
      </div>
    );
  }

  // Renderiza partes com código e texto
  return (
    <div className={styles.messageContent} style={containerStyle}>
      {parts.map((part, index) => {
        if (typeof part === "string") {
          return (
            <ReactMarkdown key={index} className={styles.markdown}>
              {part}
            </ReactMarkdown>
          );
        }

        const codeContent = part.language === 'json' 
          ? highlightJson(part.code) 
          : part.code;

        return (
          <div key={index} className={styles.codeBlock}>
            <div className={styles.codeHeader}>
              <span className={styles.language}>{part.language}</span>
              <button
                className={styles.copyBtn}
                onClick={() => copyToClipboard(part.code, index)}
                title="Copiar código"
              >
                {copiedIndex === index ? "✓ Copiado" : "Copiar"}
              </button>
            </div>
            <pre className={styles.code}>
              <code>{codeContent}</code>
            </pre>
          </div>
        );
      })}
    </div>
  );
}
