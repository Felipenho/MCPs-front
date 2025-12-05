# Integração de Histórico de Conversas com PostgreSQL

## Resumo das Mudanças

O histórico de conversas agora é **salvo automaticamente no PostgreSQL** através do backend `caerel-client`, substituindo o armazenamento local (localStorage).

## O que foi implementado

### 1. **Hook customizado: `useConversations`**
   - **Localização:** `caerel-app/app/hooks/useConversations.ts`
   - **Funcionalidades:**
     - Carregar conversas do PostgreSQL
     - Criar novas conversas
     - Adicionar mensagens
     - Deletar conversas
     - Atualizar título das conversas
     - Carregar mensagens de uma conversa específica

### 2. **Atualização da rota de chat**
   - **Localização:** `caerel-app/app/api/llama/chat/route.ts`
   - **Mudanças:**
     - Aceita parâmetro `conversationId` no payload
     - Salva automaticamente mensagem do usuário no PostgreSQL
     - Salva automaticamente resposta do assistente no PostgreSQL
     - Tratamento de erros robusto (continua funcionando mesmo se falhar ao salvar)

### 3. **Refatoração do componente principal**
   - **Localização:** `caerel-app/app/page.tsx`
   - **Mudanças:**
     - Removido uso de `localStorage`
     - Integrado com `useConversations` hook
     - Conversas são criadas no PostgreSQL via API
     - Mensagens são carregadas sob demanda
     - Estado local sincronizado com backend

### 4. **Variável de ambiente**
   - **Localização:** `caerel-app/.env.local`
   - **Adicionado:** `NEXT_PUBLIC_BACKEND_URL=http://backend:8080`

## Como funciona

### Fluxo de uma nova conversa:

1. **Usuário envia primeira mensagem** → Cria conversa no PostgreSQL
2. **Mensagem é enviada** → Salva no PostgreSQL via API
3. **Assistente responde** → Resposta também é salva no PostgreSQL
4. **Estado local atualizado** → Interface reflete mudanças

### Fluxo ao carregar o app:

1. **Usuário faz login** → Hook `useConversations` carrega lista de conversas
2. **Usuário clica em conversa** → Mensagens são carregadas do PostgreSQL
3. **Histórico completo disponível** → Mesmo após recarregar página

## Estrutura das APIs utilizadas (Backend já configurado)

### Endpoints do `caerel-client`:

- `GET /api/conversations` - Lista conversas do usuário
- `POST /api/conversations` - Cria nova conversa
- `GET /api/conversations/{id}` - Busca conversa com mensagens
- `PUT /api/conversations/{id}` - Atualiza conversa
- `DELETE /api/conversations/{id}` - Deleta conversa (soft delete)
- `POST /api/conversations/{id}/messages` - Adiciona mensagem

## Modelos no PostgreSQL

### Tabela `conversations`:
```sql
- id (PK)
- user_id (FK → users)
- title
- model_name
- system_prompt
- conversation_metadata (JSON)
- created_at
- updated_at
- is_active (para soft delete)
```

### Tabela `messages`:
```sql
- id (PK)
- conversation_id (FK → conversations)
- role (user, assistant, system)
- content
- model_response (JSON)
- token_count
- processing_time
- created_at
```

## Vantagens da implementação

[OK] **Persistência real** - Dados não são perdidos ao limpar cache  
[OK] **Multi-dispositivo** - Acesso ao histórico de qualquer lugar  
[OK] **Backup automático** - Dados seguros no PostgreSQL  
[OK] **Auditoria** - Histórico completo com timestamps  
[OK] **Escalabilidade** - Suporta milhares de conversas por usuário  
[OK] **Performance** - Carregamento sob demanda (lazy loading)  

## Próximos passos (opcional)

- [ ] Implementar paginação para lista de conversas
- [ ] Adicionar busca de conversas antigas
- [ ] Exportar conversas em diferentes formatos
- [ ] Implementar compartilhamento de conversas
- [ ] Adicionar estatísticas (total de tokens, tempo de resposta, etc)

## Testando

1. **Inicie os containers:**
   ```bash
   docker-compose up -d
   ```

2. **Acesse o frontend:**
   ```
   http://localhost:3000
   ```

3. **Faça login** e comece a conversar

4. **Verifique no PostgreSQL:**
   ```bash
   docker exec -it caerel-client-db psql -U postgres -d caerel_client
   SELECT * FROM conversations;
   SELECT * FROM messages;
   ```

## Observações importantes

- As conversas antigas do `localStorage` **não serão migradas automaticamente**
- Cada usuário tem seu próprio histórico isolado por `user_id`
- Soft delete permite recuperar conversas deletadas se necessário
- O backend já estava 100% preparado - apenas o frontend precisou ser integrado
