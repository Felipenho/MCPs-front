# Caerel Chat - Frontend MCP Client

Interface de chat moderna e intuitiva para interagir com o MCP Server usando llama3.1. Inspirado no design do Claude, oferece uma experiência de usuário fluida e agradável.

## [NEW] Características

- **Interface Moderna**: Design limpo e profissional inspirado no Claude
- **Histórico de Conversas**: Todas as conversas são salvas automaticamente no navegador
- **Múltiplas Conversas**: Gerencie várias conversas simultaneamente
- **Modo Escuro/Claro**: Suporte automático baseado nas preferências do sistema
- **Responsivo**: Funciona perfeitamente em desktop, tablet e mobile
- **Animações Suaves**: Transições e animações que tornam a experiência mais agradável
- **Persistência Local**: Histórico armazenado no localStorage do navegador

## [QUICKSTART] Como Usar

### Pré-requisitos

- Node.js 18+ instalado
- MCP Server rodando (caerel)

### Instalação

```bash
# Clone o repositório (se ainda não tiver)
git clone <url-do-repositorio>
cd caerel-app

# Instale as dependências
npm install

# Execute em modo de desenvolvimento
npm run dev
```

Acesse `http://localhost:3000` no seu navegador.

### Build para Produção

```bash
npm run build
npm start
```

## [FEATURES] Funcionalidades

### Sidebar (Barra Lateral)

- **Nova Conversa**: Clique no botão "Nova Conversa" para iniciar um novo chat
- **Lista de Conversas**: Veja todas as suas conversas anteriores
- **Seleção**: Clique em uma conversa para visualizá-la
- **Excluir**: Passe o mouse sobre uma conversa e clique no "×" para excluí-la
- **Limpar Tudo**: Botão no rodapé para limpar todas as conversas

### Área de Chat

- **Mensagens**: Visualize todo o histórico da conversa atual
- **Diferenciação**: Mensagens suas aparecem em roxo à direita, respostas do assistente em cinza à esquerda
- **Timestamp**: Cada mensagem mostra o horário de envio
- **Auto-scroll**: A página rola automaticamente para a mensagem mais recente

### Input de Mensagem

- **Texto**: Digite sua mensagem na caixa de texto
- **Enter**: Pressione Enter para enviar
- **Shift+Enter**: Adiciona uma nova linha sem enviar
- **Botão Enviar**: Clique no botão com seta para cima para enviar
- **Status**: Veja o status da conexão e modelo em uso abaixo do input

## [DESIGN] Personalização

### Cores e Temas

As cores são definidas em `app/globals.css` usando CSS Variables. Você pode personalizar:

```css
:root {
  --primary: #6366f1;          /* Cor principal (roxo) */
  --primary-hover: #4f46e5;    /* Cor ao passar o mouse */
  --background: #ffffff;        /* Fundo principal */
  --surface: #f8f8f8;          /* Fundo de superfícies */
  /* ... outras variáveis */
}
```

### Estilos dos Componentes

Os estilos dos componentes estão em `app/page.module.css`. Você pode modificar:

- Tamanhos de fonte
- Espaçamentos
- Bordas e sombras
- Animações
- Layout responsivo

## [CONFIG] Configuração do MCP Server

O frontend espera que o MCP Server esteja rodando em `/api/llama-chat`. Verifique o arquivo `app/api/llama-chat/route.ts` para ajustar a conexão se necessário.

### Parâmetros de Chat

Você pode ajustar os parâmetros do modelo em `app/page.tsx`:

```typescript
const payload = {
  messages: [...],
  model: "llama3.1",
  temperature: 0.7,    // Criatividade (0-1)
  max_tokens: 512,     // Tamanho máximo da resposta
  stream: false
};
```

## 📱 Responsividade

O design é totalmente responsivo:

- **Desktop (>768px)**: Sidebar sempre visível, layout de duas colunas
- **Mobile (<768px)**: Sidebar com toggle, ocupa tela cheia quando aberta

## 💾 Armazenamento Local

As conversas são armazenadas no `localStorage` do navegador:

- **Chave**: `caerel-conversations`
- **Formato**: JSON array de conversas
- **Persistência**: Dados permanecem mesmo após fechar o navegador
- **Privacidade**: Tudo fica local, nada é enviado para servidores externos

## [DEBUG] Troubleshooting

### Conversas não aparecem após recarregar
- Verifique se o localStorage está habilitado no navegador
- Tente limpar o cache do navegador

### Erro ao enviar mensagem
- Verifique se o MCP Server está rodando
- Verifique a URL da API em `app/api/llama-chat/route.ts`

### Layout quebrado
- Limpe o cache do Next.js: `rm -rf .next`
- Reinstale as dependências: `rm -rf node_modules && npm install`

## [CONTRIBUTING] Contribuindo

Sugestões e melhorias são bem-vindas! Sinta-se à vontade para:

- Reportar bugs
- Sugerir novas funcionalidades
- Enviar pull requests

## [LICENSE] Licença

Este projeto é parte do ecossistema Caerel MCP.

## [SUCCESS] Próximas Funcionalidades

- [ ] Suporte a Markdown nas mensagens
- [ ] Busca em conversas
- [ ] Exportar conversas
- [ ] Temas personalizáveis
- [ ] Atalhos de teclado
- [ ] Anexar arquivos
- [ ] Compartilhar conversas

---

Desenvolvido com [HEART] para o projeto Caerel MCP
