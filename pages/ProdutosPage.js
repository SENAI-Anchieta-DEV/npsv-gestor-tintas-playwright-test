import { routes } from '../helpers/routes';

export class ProdutosPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // --- Localizadores da Página Principal ---
    // Busca o botão de criar novo produto (adaptável para "Novo", "Novo Produto", etc.)
    this.btnNovoProduto = page.getByRole('button', { name: /novo|adicionar/i });
    
    // Localizador genérico para o Toast/Snackbar de sucesso do MUI ou Notistack
    this.toastMensagem = page.getByRole('alert'); 

    // --- Localizadores do Modal (AppFormDialog) ---
    this.modalForm = page.getByRole('dialog');
    this.inputNome = page.getByLabel(/nome|descri[çc][ãa]o/i);
    this.inputCodigoBarras = page.getByLabel(/c[óo]digo de barras/i);
    this.inputUnidadeMedida = page.getByLabel(/unidade/i);
    this.inputEstoqueAtual = page.getByLabel(/estoque atual|quantidade/i);
    this.inputEstoqueMinimo = page.getByLabel(/estoque m[íi]nimo|alerta/i);
    this.inputCusto = page.getByLabel(/custo|pre[çc]o/i);
    
    // Botão de salvar dentro do contexto do modal
    this.btnSalvar = this.modalForm.getByRole('button', { name: /salvar|cadastrar/i });
  }

  /**
   * Navega diretamente para a rota de produtos
   */
  async acessar() {
    await this.page.goto(routes.produtos);
  }

  /**
   * Clica no botão de novo produto e aguarda a animação do Modal abrir
   */
  async abrirModalNovoProduto() {
    await this.btnNovoProduto.click();
    await this.modalForm.waitFor({ state: 'visible' });
  }

  /**
   * Preenche os dados do insumo e submete o formulário
   * @param {Object} dadosProduto - Objeto gerado pela fixture produtos.js
   */
  async preencherEConfirmarInsumo(dadosProduto) {
    await this.inputNome.fill(dadosProduto.nome);
    await this.inputCodigoBarras.fill(dadosProduto.codigoBarras);
    
    // Se Unidade de Medida for um Select do MUI em vez de input de texto,
    // usamos uma lógica de clique + seleção da opção. 
    // Como padrão de fallback, tentamos preencher primeiro.
    try {
      await this.inputUnidadeMedida.fill(dadosProduto.unidadeMedida);
    } catch (e) {
      await this.inputUnidadeMedida.click();
      await this.page.getByRole('option', { name: dadosProduto.unidadeMedida }).click();
    }

    await this.inputEstoqueAtual.fill(dadosProduto.estoqueAtual);
    await this.inputEstoqueMinimo.fill(dadosProduto.estoqueMinimo);
    await this.inputCusto.fill(dadosProduto.custo);

    // Clica em salvar e aguarda o modal fechar (indicando que a requisição POST foi feita)
    await this.btnSalvar.click();
    await this.modalForm.waitFor({ state: 'hidden' });
  }

  /**
   * Busca a linha da tabela que contém o nome do produto e valida a Tag/Chip de status
   * (Cobre o CT-04 do RF11)
   */
  async validarProdutoNaTabelaEStatus(nomeProduto, statusEsperado) {
    // Isola apenas a linha (row) da tabela que contém o nome do produto recém-criado
    const linhaDoProduto = this.page.getByRole('row', { name: nomeProduto });
    
    // Aguarda a linha ficar visível (valida que o produto foi inserido na tabela)
    await linhaDoProduto.waitFor({ state: 'visible' });

    // Dentro da linha específica, verifica se o status esperado (ex: "Estoque baixo") está visível
    await linhaDoProduto.getByText(statusEsperado, { exact: false }).waitFor({ state: 'visible' });
  }
}