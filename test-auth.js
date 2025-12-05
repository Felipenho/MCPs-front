// Script de teste para verificar se o problema foi resolvido
// Execute: node test-auth.js

const FRONTEND_URL = 'http://localhost:3000';
const BACKEND_URL = 'http://localhost:8080';

async function testAuth() {
  console.log('[SEARCH] Testando fluxo de autenticação...\n');
  
  try {
    // 1. Fazer login para obter token
    console.log('1. Fazendo login...');
    const loginResponse = await fetch(`${FRONTEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'seu_usuario', // Substitua pelo seu usuário
        password: 'sua_senha'    // Substitua pela sua senha
      })
    });
    
    if (!loginResponse.ok) {
      throw new Error(`Login falhou: ${loginResponse.status}`);
    }
    
    const authData = await loginResponse.json();
    const token = authData.access_token;
    console.log('[OK] Login OK - Token obtido');
    
    // 2. Testar diretamente no backend (que já funcionava)
    console.log('\n2. Testando backend diretamente...');
    const backendResponse = await fetch(`${BACKEND_URL}/api/llama/models`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`Backend direto: ${backendResponse.status} ${backendResponse.statusText}`);
    
    // 3. Testar via API route do frontend (que estava com problema)
    console.log('\n3. Testando via API route do frontend...');
    const frontendResponse = await fetch(`${FRONTEND_URL}/api/llama/models`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`Frontend API route: ${frontendResponse.status} ${frontendResponse.statusText}`);
    
    if (frontendResponse.ok) {
      const models = await frontendResponse.json();
      console.log('[OK] Sucesso! Modelos:', models.models?.length || 0, 'encontrados');
    } else {
      const error = await frontendResponse.text();
      console.log('[ERROR] Erro:', error);
    }
    
  } catch (error) {
    console.error('[ERROR] Erro no teste:', error.message);
  }
}

testAuth();
