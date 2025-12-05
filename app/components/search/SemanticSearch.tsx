/**
 * Componente de busca semântica
 */
'use client';

import { useState } from 'react';
import { useSemanticSearch } from '@/app/hooks/useSemanticSearch';
import styles from './SemanticSearch.module.css';

interface SemanticSearchProps {
  onResultClick?: (conversationId: number, messageId: number) => void;
}

export default function SemanticSearch({ onResultClick }: SemanticSearchProps) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(10);
  const [threshold, setThreshold] = useState(0.5);
  
  const { search, clearResults, results, loading, error } = useSemanticSearch();

  const handleSearch = async () => {
    await search(query, { limit, threshold });
  };

  const handleClear = () => {
    setQuery('');
    clearResults();
  };

  const handleResultClick = (conversationId: number, messageId: number) => {
    if (onResultClick) {
      onResultClick(conversationId, messageId);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={styles.searchContainer}>
      <div className={styles.searchBox}>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Buscar mensagens..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          disabled={loading}
        />
        <button
          className={styles.searchButton}
          onClick={handleSearch}
          disabled={loading || !query.trim()}
        >
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
        {results.length > 0 && (
          <button className={styles.clearButton} onClick={handleClear}>
            Limpar
          </button>
        )}
      </div>

      <div className={styles.options}>
        <div className={styles.optionGroup}>
          <label className={styles.optionLabel}>Máximo de resultados:</label>
          <input
            type="number"
            className={styles.optionInput}
            min={1}
            max={50}
            value={limit}
            onChange={(e) => setLimit(parseInt(e.target.value) || 10)}
          />
        </div>
        <div className={styles.optionGroup}>
          <label className={styles.optionLabel}>Similaridade mínima:</label>
          <input
            type="number"
            className={styles.optionInput}
            min={0}
            max={1}
            step={0.1}
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value) || 0.5)}
          />
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {loading && <div className={styles.loading}>Buscando...</div>}

      {!loading && results.length > 0 && (
        <>
          <div className={styles.resultsCount}>
            {results.length} resultado{results.length !== 1 ? 's' : ''} encontrado{results.length !== 1 ? 's' : ''}
          </div>
          <div className={styles.results}>
            {results.map((result) => (
              <div
                key={result.message_id}
                className={styles.resultCard}
                onClick={() => handleResultClick(result.conversation_id, result.message_id)}
              >
                <div className={styles.resultHeader}>
                  <span className={styles.conversationTitle}>
                    {result.conversation_title || `Conversa #${result.conversation_id}`}
                  </span>
                  <span className={styles.similarity}>
                    {(result.similarity * 100).toFixed(1)}%
                  </span>
                </div>
                <div className={styles.resultContent}>
                  {result.content.length > 300
                    ? result.content.substring(0, 300) + '...'
                    : result.content}
                </div>
                <div className={styles.resultFooter}>
                  <span
                    className={`${styles.roleBadge} ${
                      result.role === 'user' ? styles.roleUser : styles.roleAssistant
                    }`}
                  >
                    {result.role === 'user' ? 'Usuário' : 'Assistente'}
                  </span>
                  <span>{formatDate(result.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {!loading && !error && results.length === 0 && query && (
        <div className={styles.noResults}>
          Nenhum resultado encontrado para &quot;{query}&quot;
        </div>
      )}
    </div>
  );
}
