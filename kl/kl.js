const readline = require('readline');

class Caixa {
  constructor(data_entrada, data_fusao, data_fundicao, empilhador, localizacao,
    grupo_item, numero_cdi, nome_item, quantidade) {
    this.data_entrada = data_entrada;
    this.data_fusao = data_fusao;
    this.data_fundicao = data_fundicao;
    this.empilhador = empilhador;
    this.localizacao = localizacao;
    this.grupo_item = grupo_item;
    this.numero_cdi = numero_cdi;
    this.nome_item = nome_item;
    this.quantidade = quantidade;
  }

  toString() {
    return `Caixa(data_entrada='${this.data_entrada}', data_fusao='${this.data_fusao}', data_fundicao='${this.data_fundicao}', empilhador='${this.empilhador}', localizacao='${this.localizacao}', grupo_item='${this.grupo_item}', numero_cdi='${this.numero_cdi}', nome_item='${this.nome_item}', quantidade=${this.quantidade})`;
  }
}

class CaixaManager {
  constructor() {
    this.caixas = [];
    this.alertas_erro = [];
  }

  async verificar_localizacao_errada(empilhador, localizacao, rl) {
    for (const c of this.caixas) {
      if (c.localizacao.toLowerCase() === localizacao.toLowerCase()) {
        console.log(`ERRO: O local '${localizacao}' já está ocupado pela caixa com CDI ${c.numero_cdi}.`);
        const alterar = await questionAsync(rl, "Deseja alterar a localização desta nova caixa? (s/n): ");
        if (alterar.trim().toLowerCase() === 's') {
          const nova_localizacao = await questionAsync(rl, "Informe a nova localização: ");
          this.alertas_erro.push(`Empilhador '${empilhador}' tentou colocar uma caixa em '${localizacao}', mas já estava ocupado. Nova localização: '${nova_localizacao}'.`);
          return nova_localizacao.trim();
        } else {
          console.log("Operação cancelada. Caixa não será adicionada.");
          return null;
        }
      }
    }
    return localizacao; // Local está livre
  }

  async adicionar_caixa(caixa, rl) {
    const local_corrigido = await this.verificar_localizacao_errada(caixa.empilhador, caixa.localizacao, rl);
    if (local_corrigido === null) return; // cancelado

    caixa.localizacao = local_corrigido;
    this.caixas.push(caixa);
    console.log("Caixa adicionada com sucesso!");
  }

  listar_caixas() {
    if (this.caixas.length === 0) {
      console.log("Nenhuma caixa cadastrada.");
      return;
    }
    this.caixas.forEach(c => console.log(c.toString()));
  }

  buscar_por_grupo_item(grupo_item) {
    const encontrados = this.caixas.filter(c => c.grupo_item.toLowerCase() === grupo_item.toLowerCase());
    if (encontrados.length > 0) {
      console.log(`Caixas encontradas para o grupo de item '${grupo_item}':`);
      encontrados.forEach(c => console.log(c.toString()));
    } else {
      console.log(`Nenhuma caixa encontrada para o grupo de item '${grupo_item}'.`);
    }
  }

  buscar_por_empilhador(empilhador) {
    const encontrados = this.caixas.filter(c => c.empilhador.toLowerCase() === empilhador.toLowerCase());
    if (encontrados.length > 0) {
      console.log(`Caixas encontradas para o empilhador '${empilhador}':`);
      encontrados.forEach(c => console.log(c.toString()));
    } else {
      console.log(`Nenhuma caixa encontrada para o empilhador '${empilhador}'.`);
    }
  }

  listar_alertas_erro() {
    if (this.alertas_erro.length === 0) {
      console.log("Nenhum alerta de erro registrado.");
    } else {
      console.log("Alertas de erro registrados:");
      this.alertas_erro.forEach(alerta => console.log(`- ${alerta}`));
    }
  }
}

function questionAsync(rl, question) {
  return new Promise(resolve => rl.question(question, resolve));
}

async function menu() {
  const senha_correta = "3201";

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const senha_digitada = (await questionAsync(rl, "Digite a senha para acessar o sistema: ")).trim();

  if (senha_digitada !== senha_correta) {
    console.log("Senha incorreta. Encerrando o programa.");
    rl.close();
    return;
  }

  const manager = new CaixaManager();

  while (true) {
    console.log("\nMenu:");
    console.log("1. Adicionar caixa");
    console.log("2. Listar caixas");
    console.log("3. Buscar caixas por grupo do item");
    console.log("4. Buscar caixas por empilhador");
    console.log("5. Listar alertas de erro");
    console.log("6. Sair");

    const escolha = (await questionAsync(rl, "Escolha uma opção: ")).trim();

    if (escolha === '1') {
      const data_entrada = (await questionAsync(rl, "Data de entrada (DD/MM/AAAA): ")).trim();
      const data_fusao = (await questionAsync(rl, "Data de fusão (DD/MM/AAAA): ")).trim();
      const data_fundicao = (await questionAsync(rl, "Data de fundição (DD/MM/AAAA): ")).trim();
      const empilhador = (await questionAsync(rl, "Empilhador que colocou a caixa: ")).trim();
      const localizacao = (await questionAsync(rl, "Localização: ")).trim();
      const grupo_item = (await questionAsync(rl, "Grupo do item: ")).trim();
      const numero_cdi = (await questionAsync(rl, "Número da CDI: ")).trim();
      const nome_item = (await questionAsync(rl, "Nome do item: ")).trim();
      const quantidade_str = (await questionAsync(rl, "Quantidade de itens na caixa: ")).trim();

      if (!/^\d+$/.test(quantidade_str)) {
        console.log("Quantidade inválida! Deve ser um número inteiro.");
        continue;
      }

      const quantidade = parseInt(quantidade_str, 10);

      if ([data_entrada, data_fusao, data_fundicao, empilhador, localizacao, grupo_item, numero_cdi, nome_item].some(field => !field)) {
        console.log("Erro: todos os campos são obrigatórios.");
        continue;
      }

      const caixa = new Caixa(data_entrada, data_fusao, data_fundicao, empilhador,
        localizacao, grupo_item, numero_cdi, nome_item, quantidade);

      await manager.adicionar_caixa(caixa, rl);

    } else if (escolha === '2') {
      manager.listar_caixas();

    } else if (escolha === '3') {
      const grupo_item = (await questionAsync(rl, "Informe o grupo do item para buscar: ")).trim();
      if (grupo_item) {
        manager.buscar_por_grupo_item(grupo_item);
      } else {
        console.log("Erro: grupo do item não pode ser vazio.");
      }

    } else if (escolha === '4') {
      const empilhador = (await questionAsync(rl, "Informe o nome do empilhador para buscar: ")).trim();
      if (empilhador) {
        manager.buscar_por_empilhador(empilhador);
      } else {
        console.log("Erro: nome do empilhador não pode ser vazio.");
      }

    } else if (escolha === '5') {
      manager.listar_alertas_erro();

    } else if (escolha === '6') {
      console.log("Encerrando o programa.");
      break;

    } else {
      console.log("Opção inválida, tente novamente.");
    }
  }

  rl.close();
}

menu();