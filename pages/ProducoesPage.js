import { routes } from '../helpers/routes';
import { expect } from '@playwright/test';

export class ProducoesPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // --- Localizadores da Página Principal ---
    this.btnNovaProducao = page.getByRole('button', { name: /nova produ[çc][ãa]o|adicionar/i });
    
    // O AppSnackbarProvider costuma renderizar um elemento com role "alert"
    this.toastMensagem = page.getByRole('alert'); 

    // --- Localizadores do Modal (AppFormDialog) ---
    this.modalForm = page.getByRole('dialog');
    this.inputProduto = this.modalForm.getByLabel(/produto|insumo/i);
    this.inputQuantidade = this.modalForm.getByLabel(/quantidade|volume/i);
    
    // Botão de confirmar a criação da produção
    this.btnSalvar = this.modalForm.getByRole('button', { name: /salvar|iniciar/i });
  }

  /**
   * Navega diretamente para a rota do histórico de produções
   */
  async acessar() {
    await this.page.goto(routes.producoes);
  }

  /**
   * Preenche o modal e inicia uma nova produção
   * @param {string} nomeInsumo - O nome exato do produto/insumo a ser selecionado
   * @param {string} quantidade - Quantidade a ser consumida (ex: "50")
   */
  async iniciarProducao(nomeInsumo, quantidade) {
    await this.btnNovaProducao.click();
    await this.modalForm.waitFor({ state: 'visible' });

    // Trata o campo "Produto" assumindo que seja um Select/Autocomplete do MUI
    await this.inputProduto.click();
    // Digita parte do nome para filtrar a lista suspensa (comum em Autocompletes do MUI)
    await this.inputProduto.fill(nomeInsumo);
    // Aguarda e clica na opção exata que apareceu na lista
    await this.page.getByRole('option', { name: nomeInsumo, exact: true }).click();

    await this.inputQuantidade.fill(quantidade);

    await this.btnSalvar.click();
    await this.modalForm.waitFor({ state: 'hidden' });
  }

  /**
   * Localiza a produção pendente na tabela e clica no botão de concluir (Check)
   * @param {string} nomeInsumo - O nome do insumo usado na produção para encontrar a linha
   */
  async concluirProducao(nomeInsumo) {
    // Isola a linha da tabela referente à produção deste insumo específico
    const linhaProducao = this.page.getByRole('row', { name: nomeInsumo }).first();
    
    await linhaProducao.waitFor({ state: 'visible' });

    // Busca o botão de ação dentro dessa linha (geralmente um IconButton com um ícone de Check)
    // O nome de acessibilidade pode ser "Concluir", "Finalizar" ou "Check" dependendo do teu tooltip
    const btnConcluir = linhaProducao.getByRole('button', { name: /concluir|finalizar/i });
    
    await btnConcluir.click();
  }

  /**
   * Valida se a aplicação exibiu a mensagem de erro correta ao tentar usar mais stock do que o disponível
   * (Cobre o CT-03 do RF07 - Erro 422 Unprocessable Entity)
   */
  async validarMensagemErroEstoque() {
    // Aguarda o toast de erro aparecer
    await this.toastMensagem.waitFor({ state: 'visible' });
    
    // Valida se o texto contém palavras-chave indicando saldo insuficiente
    await expect(this.toastMensagem).toContainText(/estoque insuficiente|saldo|erro/i);
  }
}