const inputTreino = document.getElementById("inputTreino");
const selectDia = document.getElementById("selectDia");
const inputHorario = document.getElementById("inputHorario");
const btnAdicionar = document.getElementById("btnAdicionar");
const btnLimpar = document.getElementById("btnLimpar");
const gradeSemanal = document.getElementById("gradeSemanal");

const CHAVES_ATIVIDADES = "atividades";
const CHAVES_PROXIMO_ID = "proximoId";

const DIAS_DA_SEMANA = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo"
];

let proximoid = 1;
let atividades = [];
let quantidade = 0;

function salvar() {
  localStorage.setItem(CHAVES_ATIVIDADES, JSON.stringify(atividades));
  localStorage.setItem(CHAVES_PROXIMO_ID, String(proximoid));
}

function carregarDados() {
  const dadosAtividades = localStorage.getItem(CHAVES_ATIVIDADES);
  const dadosProximoId = localStorage.getItem(CHAVES_PROXIMO_ID);

  if (dadosAtividades) {
    atividades = JSON.parse(dadosAtividades);
  }

  if (dadosProximoId) {
    const idConvertido = parseInt(dadosProximoId, 10);
    proximoid = Number.isNaN(idConvertido) ? 1 : idConvertido;
  }
}

function obterTreinosPorDia(dia) {
  return atividades
    .filter((atividade) => atividade.dia === dia)
    .sort((a, b) => (a.horario || "99:99").localeCompare(b.horario || "99:99"));
}

function criarBotaoAtualizar(itemAtual, diaAtual) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = "atualizar";

  botao.addEventListener("click", () => {
    const nomeAtualizado = prompt("digite o novo treino", itemAtual.nome);
    if (nomeAtualizado === null || nomeAtualizado.trim() === "") return;

    const item = atividades.find((atividade) => atividade.id === itemAtual.id);
    if (!item) return;

    item.nome = nomeAtualizado.trim();

    const diaAtualizado = prompt("digite o dia da semana", item.dia || diaAtual);
    if (diaAtualizado !== null && diaAtualizado.trim() !== "") {
      item.dia = diaAtualizado.trim();
    }

    const horarioAtualizado = prompt(
      "digite o horário (ex: 18:00 ou vazio)",
      item.horario || ""
    );
    if (horarioAtualizado !== null) {
      item.horario = horarioAtualizado.trim();
    }

    salvar();
    renderizar();
  });

  return botao;
}

function criarBotaoDeletar(idAtual) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = "Deletar";

  botao.addEventListener("click", () => {
    atividades = atividades.filter((atividade) => atividade.id !== idAtual);
    salvar();
    renderizar();
  });

  return botao;
}

function criarItemTreino(itemAtual, diaAtual) {
  const li = document.createElement("li");
  li.className = itemAtual.concluido ? "item-treino concluido" : "item-treino";

  const topo = document.createElement("div");
  topo.className = "item-topo";

  const checkConcluido = document.createElement("input");
  checkConcluido.type = "checkbox";
  checkConcluido.className = "check-concluido";
  checkConcluido.checked = Boolean(itemAtual.concluido);

  checkConcluido.addEventListener("change", () => {
    const item = atividades.find((atividade) => atividade.id === itemAtual.id);
    if (!item) return;

    item.concluido = checkConcluido.checked;
    salvar();
    renderizar();
  });

  const nomeSpan = document.createElement("span");
  nomeSpan.className = "nome-treino";
  nomeSpan.textContent = itemAtual.nome;

  const horarioSpan = document.createElement("span");
  horarioSpan.className = itemAtual.horario
    ? "badge-horario"
    : "badge-horario sem-horario";
  horarioSpan.textContent = itemAtual.horario || "sem\u00A0horário";

  topo.append(checkConcluido, nomeSpan, horarioSpan);

  const acoes = document.createElement("div");
  acoes.className = "acoes-treino";
  acoes.append(
    criarBotaoAtualizar(itemAtual, diaAtual),
    criarBotaoDeletar(itemAtual.id)
  );

  li.append(topo, acoes);
  return li;
}

function criarCardDia(diaAtual, treinos) {
  const card = document.createElement("section");
  card.className = "card-dia";

  const cabecalho = document.createElement("div");
  cabecalho.className = "card-dia-topo";

  const titulo = document.createElement("h3");
  titulo.textContent = diaAtual;

  const feitos = treinos.filter((item) => Boolean(item.concluido)).length;
  const contador = document.createElement("span");
  contador.className = "contador-dia";
  contador.textContent = `${feitos}/${treinos.length}`;

  if (feitos === treinos.length && treinos.length > 0) {
    card.classList.add("dia-concluido");
  }

  cabecalho.append(titulo, contador);

  const ul = document.createElement("ul");
  treinos.forEach((item) => ul.appendChild(criarItemTreino(item, diaAtual)));

  card.append(cabecalho, ul);
  return card;
}

function renderizar() {
  gradeSemanal.innerHTML = "";

  DIAS_DA_SEMANA.forEach((diaAtual) => {
    const treinosDoDia = obterTreinosPorDia(diaAtual);
    if (treinosDoDia.length === 0) return;

    gradeSemanal.appendChild(criarCardDia(diaAtual, treinosDoDia));
  });
}

btnAdicionar.addEventListener("click", () => {
  const treino = inputTreino.value.trim();
  const dia = selectDia.value;
  const horario = inputHorario.value;

  if (treino === "") {
    alert("Por favor, digite um treino válido.");
    return;
  }

  atividades.push({
    id: proximoid,
    nome: treino,
    dia,
    horario,
    quantidade,
    concluido: false
  });

  proximoid++;
  salvar();
  renderizar();

  inputTreino.value = "";
  inputHorario.value = "";
  inputTreino.focus();
});

btnLimpar.addEventListener("click", () => {
  atividades = [];
  proximoid = 1;
  localStorage.removeItem(CHAVES_ATIVIDADES);
  localStorage.removeItem(CHAVES_PROXIMO_ID);
  renderizar();
});

carregarDados();
renderizar();