import { test, expect } from '@playwright/test';
import { realizarLoginPelaInterface } from '../helpers/auth.js';
import { ProdutosPage } from '../pages/ProdutosPage.js';
import { gerarInsumoEstoqueBaixo } from '../fixtures/produtos.js';

test.describe('12 - Alerta Visual de Estoque Crítico (RF11)', () => {

  test.beforeEach(async ({ page }) => {
    await realizarLoginPelaInterface(page);
  });

  test('CT-04: deve exibir a tag de "Estoque baixo" na tabela quando o saldo for menor que o mínimo configurado', async ({ page }) => {
    const produtosPage = new ProdutosPage(page);
    
    // Utilizamos a fixture que cria propositadamente um produto com saldo atual menor que o mínimo
    const insumoAlerta = gerarInsumoEstoqueBaixo();

    await produtosPage.acessar();
    await produtosPage.abrirModalNovoProduto();
    
    // Preenche o formulário e regista o insumo no sistema
    await produtosPage.preencherEConfirmarInsumo(insumoAlerta);
    
    // Aguarda que o Toast de sucesso desapareça para não sobrepor elementos da tabela
    await produtosPage.toastMensagem.waitFor({ state: 'hidden' });

    // Validação: A nossa classe ProdutosPage já tem um método inteligente que isola a linha
    // do produto recém-criado e verifica se o status "Estoque baixo" está a ser exibido corretamente.
    await produtosPage.validarProdutoNaTabelaEStatus(insumoAlerta.nome, 'Estoque baixo');
  });

});