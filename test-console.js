// [TEST] Script de Teste - MessageContent
// Cole este script no console do navegador enquanto estiver no caerel-app
// para testar a detecção e formatação de diferentes tipos de conteúdo

console.log("[TEST] Iniciando testes do MessageContent...\n");

// ====================================
// Função auxiliar para testar
// ====================================
function testContent(name, content, expectedType) {
  console.group(`\n[COMPONENTS] Teste: ${name}`);
  console.log("Conteúdo:", content);
  
  // Simula a lógica do MessageContent
  const isJson = (text) => {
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
  
  const hasMarkdown = (text) => {
    return /```\w*\n[\s\S]*?```/.test(text);
  };
  
  // Detecta tipo
  let detectedType;
  if (isJson(content)) {
    detectedType = "JSON Puro";
  } else if (hasMarkdown(content)) {
    detectedType = "Markdown com Código";
  } else {
    detectedType = "Texto Normal";
  }
  
  // Valida resultado
  const passed = detectedType === expectedType;
  
  console.log(`Tipo esperado: ${expectedType}`);
  console.log(`Tipo detectado: ${detectedType}`);
  console.log(`Status: ${passed ? "[OK] PASSOU" : "[ERROR] FALHOU"}`);
  console.groupEnd();
  
  return passed;
}

// ====================================
// TESTES
// ====================================

let testsPassed = 0;
let totalTests = 0;

// Teste 1: JSON Simples
totalTests++;
if (testContent(
  "JSON Simples",
  '{"type":"button","label":"Click"}',
  "JSON Puro"
)) testsPassed++;

// Teste 2: JSON Complexo
totalTests++;
if (testContent(
  "JSON Complexo",
  `{
    "type": "form",
    "fields": [
      {"name": "email", "required": true}
    ]
  }`,
  "JSON Puro"
)) testsPassed++;

// Teste 3: Array JSON
totalTests++;
if (testContent(
  "Array JSON",
  '[{"id":1},{"id":2}]',
  "JSON Puro"
)) testsPassed++;

// Teste 4: Markdown com JSON
totalTests++;
if (testContent(
  "Markdown com JSON",
  `Aqui está um exemplo:

\`\`\`json
{
  "type": "button"
}
\`\`\`

Este é o formato.`,
  "Markdown com Código"
)) testsPassed++;

// Teste 5: Markdown com JavaScript
totalTests++;
if (testContent(
  "Markdown com JavaScript",
  `\`\`\`javascript
const x = 10;
console.log(x);
\`\`\``,
  "Markdown com Código"
)) testsPassed++;

// Teste 6: Texto Normal
totalTests++;
if (testContent(
  "Texto Normal",
  "O Miraclle é um sistema de design inteligente.",
  "Texto Normal"
)) testsPassed++;

// Teste 7: Texto com quebras de linha
totalTests++;
if (testContent(
  "Texto com quebras",
  `Primeira linha
Segunda linha
Terceira linha`,
  "Texto Normal"
)) testsPassed++;

// Teste 8: JSON Inválido (deve ser detectado como texto)
totalTests++;
if (testContent(
  "JSON Inválido",
  '{isso não é json válido}',
  "Texto Normal"
)) testsPassed++;

// Teste 9: Markdown sem linguagem especificada
totalTests++;
if (testContent(
  "Markdown sem linguagem",
  `\`\`\`
código genérico
\`\`\``,
  "Markdown com Código"
)) testsPassed++;

// Teste 10: Múltiplos blocos markdown
totalTests++;
if (testContent(
  "Múltiplos blocos",
  `Exemplo 1:
\`\`\`json
{"a":1}
\`\`\`

Exemplo 2:
\`\`\`json
{"b":2}
\`\`\``,
  "Markdown com Código"
)) testsPassed++;

// ====================================
// RELATÓRIO FINAL
// ====================================

console.log("\n" + "=".repeat(50));
console.log("[DATABASE] RELATÓRIO DE TESTES");
console.log("=".repeat(50));
console.log(`Total de testes: ${totalTests}`);
console.log(`Testes passados: ${testsPassed}`);
console.log(`Testes falhados: ${totalTests - testsPassed}`);
console.log(`Taxa de sucesso: ${((testsPassed / totalTests) * 100).toFixed(1)}%`);

if (testsPassed === totalTests) {
  console.log("\n[SUCCESS] TODOS OS TESTES PASSARAM! [SUCCESS]");
} else {
  console.log("\n[WARNING]  Alguns testes falharam. Revise os resultados acima.");
}

console.log("=".repeat(50) + "\n");

// ====================================
// FUNÇÕES ÚTEIS PARA DEBUG
// ====================================

console.log("\n[CONFIG] Funções úteis disponíveis no console:");
console.log("───────────────────────────────────────");

// Função para testar formatação de JSON
window.testJsonFormat = (jsonString) => {
  try {
    const parsed = JSON.parse(jsonString);
    const formatted = JSON.stringify(parsed, null, 2);
    console.log("[OK] JSON válido e formatado:");
    console.log(formatted);
    return formatted;
  } catch (e) {
    console.error("[ERROR] JSON inválido:", e.message);
    return null;
  }
};

console.log("• testJsonFormat(jsonString) - Testa formatação de JSON");

// Função para testar extração de blocos
window.testExtractBlocks = (text) => {
  const regex = /```(\w+)?\n([\s\S]*?)```/g;
  const matches = [];
  let match;
  
  while ((match = regex.exec(text)) !== null) {
    matches.push({
      language: match[1] || "text",
      code: match[2].trim(),
      startIndex: match.index
    });
  }
  
  console.log(`Encontrados ${matches.length} blocos de código:`);
  matches.forEach((m, i) => {
    console.log(`\nBloco ${i + 1}:`, m);
  });
  
  return matches;
};

console.log("• testExtractBlocks(text) - Extrai blocos de código markdown");

// Função para testar cores de syntax highlighting
window.testSyntaxColors = () => {
  const colors = {
    "json-key": "#9cdcfe",
    "json-string": "#ce9178",
    "json-number": "#b5cea8",
    "json-boolean": "#569cd6",
    "json-null": "#569cd6"
  };
  
  console.log("\n[DESIGN] Cores de Syntax Highlighting:");
  console.log("─────────────────────────────────");
  
  Object.entries(colors).forEach(([className, color]) => {
    console.log(`%c${className}`, `color: ${color}; font-weight: bold;`, `→ ${color}`);
  });
};

console.log("• testSyntaxColors() - Mostra cores de syntax highlighting");

// ====================================
// EXEMPLOS DE USO
// ====================================

console.log("\n[DOCS] Exemplos de uso:");
console.log("──────────────────");
console.log('testJsonFormat(\'{"name":"Felipe","role":"dev"}\')');
console.log('testExtractBlocks("Exemplo:\\n```json\\n{\\\"a\\\":1}\\n```")');
console.log('testSyntaxColors()');
console.log("\n");

// ====================================
// INFO SOBRE O COMPONENTE
// ====================================

console.log("[INFO]  Informações do MessageContent:");
console.log("──────────────────────────────────");
console.log("Localização: app/components/MessageContent.tsx");
console.log("Estilos: app/components/MessageContent.module.css");
console.log("Integração: app/page.tsx (linha ~268)");
console.log("\n");
