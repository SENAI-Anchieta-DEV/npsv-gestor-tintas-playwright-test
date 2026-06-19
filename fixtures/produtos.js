/**
 * Gera um código de barras numérico único baseado no timestamp atual.
 * Evita o BUG-02 (Conflito de código de barras 409).
 */
export function gerarCodigoBarrasUnico() {
  const timestamp = Date.now().toString();
  // Pega os últimos 8 a 10 dígitos para simular um código real
  return `789${timestamp.slice(-9)}`; 
}

/**
 * Retorna um objeto com dados válidos para o cadastro de um insumo comum.
 * (Cobre o CT-01 do RF02)
 */
export function gerarInsumoValido(prefixo = 'Insumo QA') {
  const timestamp = Date.now();
  
  return {
    nome: `${prefixo} ${timestamp}`,
    codigoBarras: gerarCodigoBarrasUnico(),
    unidadeMedida: 'L', // Conforme regra de negócio para insumos líquidos
    estoqueAtual: '100',
    estoqueMinimo: '20',
    custo: '45.50',
    descricao: 'Insumo gerado automaticamente pela suíte E2E Playwright'
  };
}

/**
 * Retorna um objeto configurado propositalmente com o estoque atual
 * abaixo do mínimo configurado para forçar o disparo do alerta visual.
 * (Cobre o CT-04 do RF11)
 */
export function gerarInsumoEstoqueBaixo() {
  const insumoBase = gerarInsumoValido('Insumo Crítico');
  
  return {
    ...insumoBase,
    estoqueMinimo: '50',
    estoqueAtual: '10' // Saldo intencionalmente menor que o mínimo
  };
}