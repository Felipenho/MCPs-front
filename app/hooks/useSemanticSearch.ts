/**
 * Hook para busca semântica usando backend
 */
import { useState } from 'react';

export interface SearchResult {
  message_id: number;
  conversation_id: number;
  conversation_title: string | null;
  role: string;
  content: string;
  created_at: string | null;
  similarity: number;
}

export interface SearchOptions {
  limit?: number;
  threshold?: number;
}

export function useSemanticSearch() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SearchResult[]>([]);

  const search = async (query: string, options: SearchOptions = {}) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/search/semantic', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          limit: options.limit || 10,
          threshold: options.threshold || 0.5,
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar');
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setResults([]);
    setError(null);
  };

  return {
    search,
    clearResults,
    results,
    loading,
    error,
  };
}
