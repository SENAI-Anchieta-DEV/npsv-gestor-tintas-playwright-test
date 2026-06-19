import { test, expect } from '@playwright/test';
import { realizarLoginPelaInterface } from '../helpers/auth.js';
import { ProdutosPage } from '../pages/ProdutosPage.js';
import { ProducoesPage } from '../pages/ProducoesPage.js';
import { gerarInsumoValido } from '../fixtures/produtos.js';

test.describe('11 - Baixa de Estoque em Produção (RF07)', () => {

  test.beforeEach(async ({ page }) => {
    await realizarLoginPelaInterface(page);
  });

  test('CT-02: deve abater o estoque corretamente ao concluir uma produção', async ({ page }) => {
    const produtosPage = new ProdutosPage(page);
    const producoesPage = new ProducoesPage(page);
    
    // 1. Cadastra um insumo com estoque inicial conhecido (ex: 100)
    const insumoBase = gerarInsumoValido('Pigmento Azul');
    await produtosPage.acessar();
    await produtosPage.abrirModalNovoProduto();
    await produtosPage.preencherEConfirmarInsumo(insumoBase);
    await produtosPage.toastMensagem.waitFor({ state: 'hidden' });

    // 2. Inicia uma produção consumindo parte do estoque (ex: 20)
    await producoesPage.acessar();
    await producoesPage.iniciarProducao(insumoBase.nome, '20');
    
    // 3. Conclui a produção (ação que engatilha o abatimento no backend)
    await producoesPage.concluirProducao(insumoBase.nome);
    
    // Validação 1: O sistema deve confirmar a conclusão com sucesso
    await expect(producoesPage.toastMensagem).toBeVisible();
    await expect(producoesPage.toastMensagem).toContainText(/sucesso|conclu[íi]da/i);

    // 4. Volta na tela de produtos e valida a baixa matemática
    await produtosPage.acessar();
    const linhaTabela = page.getByRole('row', { name: insumoBase.nome });
    await expect(linhaTabela).toBeVisible();
    
    // Validação 2: O estoque de 100 menos 20 deve resultar em 80 na tabela
    await expect(linhaTabela).toContainText('80');
  });

  test('CT-03: deve bloquear a conclusão de produção com estoque insuficiente (Erro 422)', async ({ page }) => {
    const produtosPage = new ProdutosPage(page);
    const producoesPage = new ProducoesPage(page);
    
    // 1. Cadastra um insumo com estoque BAIXO intencionalmente (ex: 10)
    const insumoCritico = {
      ...gerarInsumoValido('Verniz Rápido'),
      estoqueAtual: '10'
    };
    
    await produtosPage.acessar();
    await produtosPage.abrirModalNovoProduto();
    await produtosPage.preencherEConfirmarInsumo(insumoCritico);
    await produtosPage.toastMensagem.waitFor({ state: 'hidden' });

    // 2. Inicia uma produção exigindo mais do que o saldo (ex: 50)
    await producoesPage.acessar();
    await producoesPage.iniciarProducao(insumoCritico.nome, '50');
    
    // 3. Tenta concluir a produção (o backend vai recusar e lançar o 422)
    await producoesPage.concluirProducao(insumoCritico.nome);
    
    // Validação: A UI deve interceptar o erro e exibir o Toast de saldo insuficiente
    await producoesPage.validarMensagemErroEstoque();
  });

});