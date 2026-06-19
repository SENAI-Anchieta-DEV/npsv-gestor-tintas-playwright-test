import { test, expect } from '@playwright/test';
import { realizarLoginPelaInterface } from '../helpers/auth.js';
import { ProdutosPage } from '../pages/ProdutosPage.js';
import { gerarInsumoValido } from '../fixtures/produtos.js';

test.describe('10 - Cadastro de Produtos e Insumos (RF02)', () => {

  // O beforeEach garante que, antes de cada teste, temos um utilizador logado
  test.beforeEach(async ({ page }) => {
    await realizarLoginPelaInterface(page);
  });

  test('CT-01: deve cadastrar um novo insumo com sucesso e exibi-lo na tabela', async ({ page }) => {
    const produtosPage = new ProdutosPage(page);
    const novoInsumo = gerarInsumoValido('Tinta Acrílica Premium');

    await produtosPage.acessar();
    await produtosPage.abrirModalNovoProduto();
    
    // O nosso POM já lida com toda a complexidade de preenchimento e clique no botão Salvar
    await produtosPage.preencherEConfirmarInsumo(novoInsumo);

    // Validação 1: O Toast de sucesso do Material UI deve aparecer
    await expect(produtosPage.toastMensagem).toBeVisible();
    await expect(produtosPage.toastMensagem).toContainText(/sucesso|salvo|cadastrado/i);

    // Validação 2: O produto deve constar na tabela (aguarda visibilidade da linha)
    const linhaTabela = page.getByRole('row', { name: novoInsumo.nome });
    await expect(linhaTabela).toBeVisible();
  });

  test('BUG-02: deve bloquear o cadastro de produto com código de barras duplicado (Erro 409)', async ({ page }) => {
    const produtosPage = new ProdutosPage(page);
    
    // Geramos a massa de dados
    const insumoOriginal = gerarInsumoValido('Solvente Base');
    
    // Criamos uma cópia propositada com um nome diferente, MAS o mesmo código de barras
    const insumoDuplicado = {
      ...gerarInsumoValido('Solvente Falso'),
      codigoBarras: insumoOriginal.codigoBarras 
    };

    await produtosPage.acessar();

    // 1º Passo: Cadastramos o insumo original (deve passar)
    await produtosPage.abrirModalNovoProduto();
    await produtosPage.preencherEConfirmarInsumo(insumoOriginal);
    // Aguardamos o toast de sucesso desaparecer para não atrapalhar a próxima ação
    await produtosPage.toastMensagem.waitFor({ state: 'hidden' });

    // 2º Passo: Tentamos cadastrar o duplicado
    await produtosPage.abrirModalNovoProduto();
    // Como preencherEConfirmarInsumo aguarda o modal fechar (o que não vai acontecer no erro 409),
    // vamos realizar as ações manualmente aqui para capturar o comportamento de falha.
    await produtosPage.inputNome.fill(insumoDuplicado.nome);
    await produtosPage.inputCodigoBarras.fill(insumoDuplicado.codigoBarras);
    await produtosPage.inputEstoqueAtual.fill('50');
    await produtosPage.btnSalvar.click();

    // Validação da correção do BUG-02: O modal deve permanecer aberto e um toast de erro deve surgir
    await expect(produtosPage.modalForm).toBeVisible();
    await expect(produtosPage.toastMensagem).toBeVisible();
    await expect(produtosPage.toastMensagem).toContainText(/duplicado|já existe|cadastrado|erro/i);
  });

});