// Ajuste estas constantes caso o layout ou os valores da planilha mudem.
const COLUMN_BUCKET = "A";
const COLUMN_TSK = "B";
const COLUMN_TYPE = "D";
const COLUMN_STATUS = "E";
const COLUMN_CM = "AK";
const COLUMN_PRIORITY = "GI";
const TARGET_TYPE = "Planta Interna - Manutenção Corretiva";
// Backlog (calculado em analyzeSelectedSheet):
// · ONLINE (agendadas): tipo acima (coluna D), estado Iniciado ou Não iniciado (coluna E), cada TSK uma vez só;
// · NÃO AGENDADAS: todas as linhas;
// nas duas, sem as abertas pela regra abaixo na coluna DJ ("Regra usuário criador").
const COLUMN_CREATOR_RULE = "DJ";
const BACKLOG_EXCLUDED_CREATOR_RULE = "DSOC MONITORACAO PREDITIVA";
// Página B2B (b2b.html): chamados da fila com o Grupo criador (coluna DJ) igual a um destes
// (sem diferenciar acento e caixa). Outros grupos ISOC (Monitoração, Suporte...) não são B2B.
const B2B_CREATOR_GROUPS = ["ISOC SERVICOS FIXO PREMIUM CLASS"];
function isB2BCreator(value) {
  return B2B_CREATOR_GROUPS.some((group) => normalizeText(value) === normalizeText(group));
}
const BACKLOG_SCHEDULED_STATUSES = ["Iniciado", "Iniciada", "Não iniciado"];
// Entrantes: mesmas regras do backlog, mas com as agendadas em qualquer estado (coluna E),
// e só as TSKs com a Criação do NTT (coluna AS, "dd/mm/aaaa hh:mm:ss") na data de hoje.
const COLUMN_NTT_CREATED = "AS";
const STATUS_VALUES = {
  started: "iniciada",
  cancelled: "cancelada",
  completed: "concluída",
  notStarted: "não iniciado",
  pending: "pendente"
};
// TSKs concluídas mais vezes que este limite ficam fora do report de encerradas.
const MAX_COMPLETIONS_PER_TSK = 2;
// NE IDs fora (Flag 1) do Genesis, servidos pelo TrocaIP.exe (o Genesis não libera leitura direta).
// O fluxo completo está no bloco "TrocaIP / Genesis", logo acima de fetchGenesisNeDownCount.
const GENESIS_NE_DOWN_URL = "http://127.0.0.1:8765/genesis/ne-fora";
// Folga para o usuário responder ao pedido de acesso à rede local do navegador.
const GENESIS_TIMEOUT_MS = 15000;
const TECHNICIAN_LOCATION_ORDER = ["ALAGOAS", "BAHIA", "PIAUÍ", "SERGIPE", "CEARÁ", "PARAÍBA", "PERNAMBUCO", "RIO GRANDE DO NORTE", "JFA", "GVS", "URA", "ULA", "VGA", "DVL", "MCL"];
const TECHNICIAN_STATE_ORDER = TECHNICIAN_LOCATION_ORDER.slice(0, 8);
const TNE_ONE_TECHNICIAN_LOCATIONS = new Set(["ALAGOAS", "BAHIA", "PIAUÍ", "SERGIPE"]);
const TNE_TWO_TECHNICIAN_LOCATIONS = new Set(TECHNICIAN_STATE_ORDER.slice(TNE_ONE_TECHNICIAN_LOCATIONS.size));
const ALAGOAS_TECHNICIAN_CMS = new Set([
  "TNE-AL-AIR01-AIR01",
  "TNE-AL-MCO01-MCO01"
]);
const BAHIA_TECHNICIAN_CMS = new Set([
  "TNE-BA-SDR01-SDR01",
  "TNE-BA-EUS01-EUS01",
  "TNE-BA-ITB01-ITB01",
  "TNE-BA-JEE01-JEE01",
  "TNE-BA-TAF01-TAF01",
  "TNE-BA-JUO01-JUO01",
  "TNE-BA-FSA01-FSA01",
  "TNE-BA-PAF01-PAF01",
  "TNE-BA-SEB01-SEB01",
  "TNE-BA-SNJ01-SNJ01",
  "TNE-BA-BES01-BES01",
  "TNE-BA-GNB01-GNB01",
  "TNE-BA-VCA01-VCA01"
]);
const PIAUI_TECHNICIAN_CMS = new Set([
  "TNE-PI-TSA01-PIP03",
  "TNE-PI-TSA01-PNA02",
  "TNE-PI-TSA01-TSA01",
  "TNE-PI-FLO01-BOM03",
  "TNE-PI-FLO01-FLO01",
  "TNE-PI-FLO01-PCZ02"
]);
const SERGIPE_TECHNICIAN_CMS = new Set([
  "TNE-SE-AJU01-AJU01"
]);
const CEARA_TECHNICIAN_CMS = new Set([
  "TNE-CE-FLA01-FLA01",
  "TNE-CE-CTS01-CTS01",
  "TNE-CE-IAU01-IAU01",
  "TNE-CE-JNE01-JNE01",
  "TNE-CE-QXA01-QXA01",
  "TNE-CE-SOL01-SOL01"
]);
const PARAIBA_TECHNICIAN_CMS = new Set([
  "TNE-PB-CGE01-CGE01",
  "TNE-PB-JPA01-JPA01",
  "TNE-PB-POS01-POS01"
]);
const PERNAMBUCO_TECHNICIAN_CMS = new Set([
  "TNE-PE-RCE01-CAA04",
  "TNE-PE-RCE01-CBO05",
  "TNE-PE-RCE01-GOI01",
  "TNE-PE-RCE01-JBO02",
  "TNE-PE-RCE01-RCE01",
  "TNE-PE-RCE01-RCE03",
  "TNE-PE-ACV01-ACV01",
  "TNE-PE-CRU01-CRU01",
  "TNE-PE-PLS01-PLS01",
  "TNE-PE-PTA01-PTA01",
  "TNE-PE-SGI01-SGI01"
]);
const RIO_GRANDE_DO_NORTE_TECHNICIAN_CMS = new Set([
  "TNE-RN-ACU01-ACU01",
  "TNE-RN-MRO01-MRO01",
  "TNE-RN-NTL01-NTL01",
  "TNE-RN-PFR01-PFR01"
]);

const OPEN_STATUSES = [STATUS_VALUES.started, STATUS_VALUES.notStarted, STATUS_VALUES.pending];
const STATUS_ORDER = [STATUS_VALUES.started, STATUS_VALUES.cancelled, STATUS_VALUES.completed, STATUS_VALUES.notStarted, STATUS_VALUES.pending];
const STATUS_LABELS = {
  [STATUS_VALUES.started]: "Iniciada",
  [STATUS_VALUES.cancelled]: "Cancelada",
  [STATUS_VALUES.completed]: "Concluída",
  [STATUS_VALUES.notStarted]: "Não iniciado",
  [STATUS_VALUES.pending]: "Pendente"
};

// Coluna Data: a ONLINE (agendadas) tem data nas atividades; a NÃO AGENDADAS vem com "-".
// É por ela que a planilha anexada no campo errado é recusada.
const COLUMN_DATE = "T";
// storageKey: onde a planilha fica guardada na sessão (shared-file.js) para voltar após o F5.
// As duas chaves são as mesmas dos Chamados repetidos; a ONLINE também é a da Análise de técnicos.
// sharedNote: aviso ao lado do nome do arquivo quando ele veio da sessão.
const SOURCES = {
  online: { label: "Online", storageKey: SHARED_FILE_KEY, scheduled: true, sharedNote: "planilha já importada em outra tela" },
  unscheduled: { label: "Não agendadas", storageKey: "reportFilaTecTNE.naoAgendadas", scheduled: false, sharedNote: "planilha já importada nos Chamados repetidos" }
};

const feedback = document.getElementById("feedback");
const results = document.getElementById("results");
const clearButton = document.getElementById("clear-button");
// O mesmo script atende backlog.html e fila.html (Report de fila: só o quadro de aging, com
// Falhas e a lista de TSKs). Cada página tem só os seus quadros; os listeners usam ?. para isso.
// b2b.html é o mesmo Report de fila, só com os chamados B2B (Grupo criador da coluna DJ).
const IS_B2B_PAGE = document.body?.dataset.page === "b2b";
const IS_FILA_PAGE = document.body?.dataset.page === "fila" || IS_B2B_PAGE;
// executor.html: quem encerrou (coluna "Usuário Executor") as TSKs concluídas e canceladas.
const IS_EXECUTOR_PAGE = document.body?.dataset.page === "executor";
const HAS_AGING = Boolean(document.getElementById("aging-section"));
// Estado de cada campo de upload (ONLINE e NÃO AGENDADAS).
const slots = Object.fromEntries(Object.keys(SOURCES).map((key) => [key, {
  key,
  input: document.getElementById(`file-input-${key}`),
  zone: document.getElementById(`drop-zone-${key}`),
  meta: document.getElementById(`file-meta-${key}`),
  pickerWrap: document.getElementById(`sheet-picker-wrap-${key}`),
  picker: document.getElementById(`sheet-picker-${key}`),
  workbook: null,
  fileName: "",
  // Arquivo recém-anexado: só vai para a sessão depois de conferir que é a planilha certa.
  pendingFile: null
}]));
let currentAnalysis = null;
let technicianSortOrder = "most";
let currentView = "completed";
let currentStateGroup = "all";
let currentBacklogGroup = "all";
// Quadro "Aging das TSKs em backlog": grupo escolhido nos botões do quadro.
let currentAgingGroup = "all";
// Estados escolhidos para a lista de TSKs paradas há mais de 1 dia (vazio = todos): pelo
// filtro "Estado" ou clicando nas linhas do quadro (Ctrl/Cmd + clique junta mais de um).
let currentAgingStates = new Set();
// Ctrl + clique no Mac abre o menu de contexto em vez do clique: ali o contextmenu faz a
// seleção, e o clique que vier logo depois é ignorado.
let agingContextToggleAt = 0;
// Botão "Só mais de 1 dia": a lista mostra só as TSKs paradas há mais de 1 dia.
let agingStaleOnly = false;
// Botão "Por ANF": o quadro de aging (e a lista, o filtro e as exportações) passa de estado para ANF.
let agingByAnf = false;
// ANF de cada CM TNE (coluna AK), pelo polo do CM: "TNE-BA-FSA01-..." → BA-FSA01 → ANF 75.
// Mapa do documento Fila_Tecnicos_TNE (RCE01 vale para todas as variações: RCE01, RCE03, CAA04...).
// Polos fora do documento, pelo DDD (a ANF segue o DDD): BA-JEE01 (Jequié) 73, PI-TSA01 (Teresina) 86,
// PI-FLO01 (Floriano) 89. CM com "ANFnn" no nome (TNE-BA-ANF71-PREV) usa esse número.
const TNE_ANF_BY_CLUSTER = {
  "BA-SDR01": 71,
  "BA-EUS01": 73, "BA-ITB01": 73, "BA-TAF01": 73, "BA-JEE01": 73,
  "BA-JUO01": 74,
  "BA-FSA01": 75, "BA-PAF01": 75, "BA-SEB01": 75, "BA-SNJ01": 75,
  "BA-BES01": 77, "BA-GNB01": 77, "BA-VCA01": 77,
  "SE-AJU01": 79,
  "PE-PREV": 81, "PE-RCE01": 81, "PE-CRU01": 81, "PE-PLS01": 81,
  "AL-MCO01": 82, "AL-AIR01": 82,
  "PB-POS01": 83, "PB-JPA01": 83, "PB-CGE01": 83,
  "RN-ACU01": 84, "RN-MRO01": 84, "RN-NTL01": 84,
  "CE-CTS01": 85, "CE-FLA01": 85,
  "PI-TSA01": 86,
  "PE-ACV01": 87, "PE-PTA01": 87, "PE-SGI01": 87,
  "CE-IAU01": 88, "CE-JNE01": 88, "CE-QXA01": 88, "CE-SOL01": 88,
  "PI-FLO01": 89
};
// Estados com uma ANF só: qualquer outro polo do estado (ex.: RN-PFR01, AL-PREV) fica nela.
const TNE_ANF_BY_STATE = { SE: 79, AL: 82, PB: 83, RN: 84 };
const AGING_NO_ANF = "Sem ANF";
function anfOfCm(cm) {
  const text = String(cm ?? "").toUpperCase().replace(/\s+/g, "");
  const match = text.match(/^TNE-([A-Z]{2})-([A-Z0-9]+)/);
  if (!match) return "Outros";
  const embedded = text.match(/ANF(\d{2})/);
  if (embedded) return `ANF ${embedded[1]}`;
  const anf = TNE_ANF_BY_CLUSTER[`${match[1]}-${match[2]}`] || TNE_ANF_BY_STATE[match[1]];
  return anf ? `ANF ${anf}` : AGING_NO_ANF;
}
// Linha do quadro de aging em que a TSK entra: estado do CM ou, com "Por ANF", a ANF.
const agingKeyOf = (ticket) => (agingByAnf ? ticket.anf : ticket.location);
const agingKeyName = () => (agingByAnf ? "ANF" : "Estado");
function agingKeyOrder(left, right) {
  if (!agingByAnf) {
    const order = [...TECHNICIAN_LOCATION_ORDER, "Outros"];
    return order.indexOf(left) - order.indexOf(right);
  }
  const rank = (key) => (key.startsWith("ANF ") ? Number(key.slice(4)) : key === AGING_NO_ANF ? 1000 : 1001);
  return rank(left) - rank(right);
}
// Botões de prioridade do quadro de aging (vazio = todas; vários podem ficar ligados).
let currentAgingPriorities = new Set();
// Ordenação da lista do aging: "days" (mais antiga primeiro) ou "cm" (CM A–Z, depois mais antiga).
let currentAgingSort = "days";
const AGING_NO_FAILURE = "Sem tipo";
const agingFailureOf = (ticket) => ticket.failureType || AGING_NO_FAILURE;
// Nomes do report para os tipos da coluna "Tipo da Falha" (chave normalizada → nome exibido).
const FAILURE_TYPE_RENAMES = { "sistema irradiante": "VSWR" };
const failureTypeName = (value) => {
  const text = String(value ?? "").trim();
  return FAILURE_TYPE_RENAMES[normalizeText(text)] || text;
};
// Botão "Falhas" do aging: mostra na tela a contagem por tipo de falha (a aba Falhas do Exportar aging).
let agingShowFailures = false;
// Tipos de falha escolhidos no quadro "Falhas": a lista de baixo mostra só as TSKs deles (vazio =
// todas). Clique escolhe um; Ctrl/Cmd + clique junta mais de um.
let currentAgingFailures = new Set();
const matchesAgingFailures = (ticket) => !currentAgingFailures.size || currentAgingFailures.has(agingFailureOf(ticket));
const agingFailuresText = () => (currentAgingFailures.size
  ? `com ${currentAgingFailures.size > 1 ? "falhas" : "falha"} ${[...currentAgingFailures].join(", ")}` : "");
// Contagem por tipo de falha, da maior para a menor ("Sem tipo" no fim): [[tipo, quantidade], ...].
function agingFailureRows(tickets) {
  const counts = new Map();
  for (const ticket of tickets) counts.set(agingFailureOf(ticket), (counts.get(agingFailureOf(ticket)) || 0) + 1);
  return [...counts].sort(([leftName, left], [rightName, right]) =>
    (leftName === AGING_NO_FAILURE) - (rightName === AGING_NO_FAILURE) || right - left || leftName.localeCompare(rightName, "pt-BR"));
}

// Botão "Sem 2G" do aging: tira as TSKs cujo NE ID é 2G na base do Genesis (extração do Painel
// Online, a mesma anexada em genesis.html). Tecnologia = 1º caractere da coluna "tecnologia" + "G",
// como no Report Genesis. Um site conta como 2G quando tem qualquer caso 2G no Genesis;
// a regra de qual TSK sai está em isGenesis2G.
const GENESIS_BASE_KEY = "reportFilaTecTNE.genesis";
let agingHide2G = false;
let genesisBase = null; // { fileName, sites2G: Set, siteCount }

function genesisSiteKey(value) {
  return String(value ?? "").trim().toUpperCase().replace(/\s+/g, "");
}

async function readGenesisBase(file) {
  const workbook = /\.csv$/i.test(file.name)
    ? XLSX.read(new TextDecoder("utf-8").decode(await file.arrayBuffer()), { type: "string", raw: true })
    : XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: false });
  for (const sheetName of workbook.SheetNames) {
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, defval: "", raw: true, blankrows: false });
    const headerIndex = rows.slice(0, 30).findIndex((row) => row.some((cell) => normalizeText(cell) === "horario"));
    if (headerIndex < 0) continue;
    const header = rows[headerIndex].map(normalizeText);
    const siteIndex = header.indexOf("site");
    const techIndex = header.indexOf("tecnologia");
    if (siteIndex < 0 || techIndex < 0) continue;
    const techsBySite = new Map();
    for (const row of rows.slice(headerIndex + 1)) {
      const site = genesisSiteKey(row[siteIndex]);
      const first = String(row[techIndex] ?? "").trim().charAt(0).toUpperCase();
      if (!site || !first) continue;
      if (!techsBySite.has(site)) techsBySite.set(site, new Set());
      techsBySite.get(site).add(`${first}G`);
    }
    const sites2G = new Set([...techsBySite].filter(([, techs]) => techs.has("2G")).map(([site]) => site));
    return { fileName: file.name, sites2G, siteCount: techsBySite.size };
  }
  throw new Error('Não achei as colunas "horario", "site" e "tecnologia". Anexe a extração do Painel Online do Genesis.');
}

// Coluna "Tipo de NE" (ED) da planilha de atividades: tipos que contam como 2G.
// (BTS = 2G; BSC = controladora 2G; M-MGW = central de voz 2G, ex.: KSDR04.)
const NE_TYPES_2G = new Set(["BTS", "BSC", "M-MGW"]);

// Só a TSK do 2G sai; as de 3G/4G/5G do mesmo END_ID continuam.
// 1. Com "Tipo de NE" preenchido, vale ele (o Genesis só traz sites com alarme ativo agora);
// 2. sem ele, NE ID com prefixo de tecnologia vale pelo prefixo: "4G-STFS01" fica, "2G-…" sai;
// 3. NE ID sem prefixo ("STFS01") sai quando o site tem caso 2G no Genesis.
function isGenesis2G(ticket) {
  if (ticket.neType) return NE_TYPES_2G.has(ticket.neType.toUpperCase());
  if (!genesisBase) return false;
  const key = genesisSiteKey(ticket.site);
  const prefix = key.match(/^([2-5])G[-_]/);
  if (prefix) return prefix[1] === "2";
  return genesisBase.sites2G.has(key);
}

// Aplica a ordenação escolhida à lista do aging (a entrada já vem da mais antiga para a mais recente).
function sortAgingList(tickets, mode = currentAgingSort) {
  if (mode === "failure") {
    // Por tipo de falha: tipos com mais TSKs primeiro; dentro do tipo, a mais antiga primeiro.
    const counts = new Map();
    for (const ticket of tickets) counts.set(agingFailureOf(ticket), (counts.get(agingFailureOf(ticket)) || 0) + 1);
    const rank = (ticket) => (ticket.failureType ? counts.get(ticket.failureType) : -1);
    return [...tickets].sort((left, right) => rank(right) - rank(left)
      || agingFailureOf(left).localeCompare(agingFailureOf(right), "pt-BR", { sensitivity: "base" })
      || (right.days ?? -1) - (left.days ?? -1));
  }
  if (mode !== "cm") return tickets;
  return [...tickets].sort((left, right) => {
    const leftCm = String(left.cm || "").trim();
    const rightCm = String(right.cm || "").trim();
    if (!leftCm !== !rightCm) return leftCm ? -1 : 1;
    return leftCm.localeCompare(rightCm, "pt-BR", { sensitivity: "base" }) || (right.days ?? -1) - (left.days ?? -1);
  });
}

const BACKLOG_GROUP_DESCRIPTIONS = {
  all: "Chamados em backlog (agendadas em Iniciado ou Não iniciado + não agendadas, sem DSOC MONITORACAO PREDITIVA), agrupados pelo estado do CM (coluna AK).",
  technician: "Somente chamados em backlog da fila técnica, agrupados pelo estado do CM (coluna AK).",
  commandCenter: "Somente chamados em backlog do Centralizado, agrupados pelo estado do CM (coluna AK)."
};

const STATE_GROUP_DESCRIPTIONS = {
  all: "Todas as TSKs do tipo selecionado, agrupadas pelo estado do CM (coluna AK).",
  technician: "Somente TSKs da fila técnica, agrupadas pelo estado do CM (coluna AK).",
  commandCenter: "Somente TSKs do Centralizado, agrupadas pelo estado do CM (coluna AK)."
};

// Textos dos gráficos para cada visão escolhida nos cards de Encerradas e Pendenciamentos.
const VIEW_LABELS = {
  completed: {
    title: "Encerradas",
    lower: "encerradas",
    statusLabel: "concluídas",
    events: "encerramentos",
    total: "Total de encerradas",
    technicianTotal: "Total de encerramentos técnicos",
    volume: "Volume encerrado por bucket",
    empty: "Nenhuma TSK encerrada nesta aba.",
    technicianEmpty: "Nenhum encerramento técnico nesta aba."
  },
  pending: {
    title: "Pendenciamentos",
    lower: "pendenciamentos",
    statusLabel: "pendentes",
    events: "pendenciamentos",
    total: "Total de pendenciamentos",
    technicianTotal: "Total de pendenciamentos técnicos",
    volume: "Volume pendente por bucket",
    empty: "Nenhuma TSK pendente nesta aba.",
    technicianEmpty: "Nenhum pendenciamento técnico nesta aba."
  }
};

// Junta a análise geral com os números do status escolhido (encerradas ou pendentes).
function getAnalysisView(analysis) {
  return { ...analysis, ...analysis.views[currentView], labels: VIEW_LABELS[currentView] };
}

function setView(view) {
  currentView = view;
  for (const card of document.querySelectorAll(".view-card")) {
    card.setAttribute("aria-pressed", String(card.dataset.view === view));
  }
  if (currentAnalysis) renderAnalysis(currentAnalysis);
}

// Comparações de tipo e status ignoram acentos, caixa e espaços excedentes.
function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("pt-BR");
}

function columnIndex(columnLetters) {
  return columnLetters.toUpperCase().split("").reduce((index, letter) => index * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

function showFeedback(message, kind = "error") {
  const styles = kind === "error"
    ? "border-[color:var(--error-line)] bg-[color:var(--error-bg)] text-[color:var(--error-ink)]"
    : "border-[color:var(--ok-line)] bg-[color:var(--ok-bg)] text-[color:var(--ok-ink)]";
  feedback.className = `mt-4 rounded-sm border px-4 py-3 text-sm ${styles}`;
  feedback.textContent = message;
  feedback.classList.remove("hidden");
}

function hideFeedback() {
  feedback.textContent = "";
  feedback.className = "mt-4 hidden rounded-sm border px-4 py-3 text-sm";
}

function isSupportedFile(file) {
  return /\.(xlsx|xls|csv)$/i.test(file.name);
}

// Esvazia um campo de upload; a planilha guardada na sessão só sai quando clearStored é true.
function clearSlot(slot, clearStored = false) {
  slot.workbook = null;
  slot.fileName = "";
  slot.pendingFile = null;
  slot.error = "";
  slot.input.value = "";
  slot.meta.classList.add("hidden");
  slot.pickerWrap.classList.add("hidden");
  delete slot.zone.dataset.loaded;
  if (clearStored) clearSharedFile(SOURCES[slot.key].storageKey);
}

// true: a maioria das atividades tem data (ONLINE); false: sem data (NÃO AGENDADAS); null: aba vazia.
function isScheduledSheet(rows) {
  const dateIndex = columnIndex(COLUMN_DATE);
  const dataRows = rows.slice(1).filter((row) => row.some((cell) => String(cell ?? "").trim()));
  if (!dataRows.length) return null;
  const dated = dataRows.filter((row) => /\d/.test(String(row[dateIndex] ?? ""))).length;
  return dated > dataRows.length / 2;
}

// fromShared: planilha guardada na sessão (importada antes nesta ou em outra tela).
async function loadFile(slot, file, fromShared = false) {
  clearSlot(slot);
  if (!file) return analyzeSelectedSheet();
  slot.fileName = file.name;
  const label = SOURCES[slot.key].label;
  if (!isSupportedFile(file)) {
    slot.error = `${label}: arquivo inválido. Selecione uma planilha .xlsx, .xls ou .csv.`;
  } else if (file.size === 0) {
    slot.error = `${label}: o arquivo está vazio. Selecione uma planilha com dados.`;
  } else if (!window.XLSX) {
    slot.error = "Não foi possível carregar o leitor de planilhas. Verifique sua conexão e recarregue a página.";
  } else {
    try {
      slot.workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: false });
      if (!slot.workbook.SheetNames.length) throw new Error("O arquivo não contém abas para leitura.");
    } catch (error) {
      slot.workbook = null;
      slot.error = `${label}: não foi possível ler o arquivo. Confirme se ele é uma planilha válida. ${error.message || ""}`.trim();
    }
  }
  if (!slot.workbook) return analyzeSelectedSheet();

  slot.pendingFile = fromShared ? null : file;
  slot.meta.textContent = `Arquivo: ${file.name}${fromShared ? ` · ${SOURCES[slot.key].sharedNote}` : ""}`;
  slot.meta.classList.remove("hidden");
  slot.zone.dataset.loaded = "true";
  if (slot.workbook.SheetNames.length > 1) {
    slot.picker.replaceChildren(...slot.workbook.SheetNames.map((name) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      return option;
    }));
    // Extração do TOA: abre na aba "Page 1" quando ela existe.
    slot.picker.value = slot.workbook.SheetNames.find((name) => normalizeText(name) === "page 1") || slot.workbook.SheetNames[0];
    slot.pickerWrap.classList.remove("hidden");
  }
  analyzeSelectedSheet();
}

function classifyBucket(bucket) {
  const normalizedBucket = String(bucket ?? "").trim().toLocaleUpperCase("pt-BR");
  // Aceita espaço em volta do hífen, como em "TLP- T3751680-…" ou "TLP-T3758368 - …" na extração do TOA.
  return /^TLP\s*-\s*T\d+\s*(?:-|$)/.test(normalizedBucket)
    ? "Fila de técnicos"
    : "Command Center";
}

function classifyTechnicianLocation(cm) {
  const normalizedCm = String(cm).toLocaleUpperCase("pt-BR");
  if (ALAGOAS_TECHNICIAN_CMS.has(normalizedCm)) return "ALAGOAS";
  if (BAHIA_TECHNICIAN_CMS.has(normalizedCm)) return "BAHIA";
  if (PIAUI_TECHNICIAN_CMS.has(normalizedCm)) return "PIAUÍ";
  if (SERGIPE_TECHNICIAN_CMS.has(normalizedCm)) return "SERGIPE";
  if (CEARA_TECHNICIAN_CMS.has(normalizedCm)) return "CEARÁ";
  if (PARAIBA_TECHNICIAN_CMS.has(normalizedCm)) return "PARAÍBA";
  if (PERNAMBUCO_TECHNICIAN_CMS.has(normalizedCm)) return "PERNAMBUCO";
  if (RIO_GRANDE_DO_NORTE_TECHNICIAN_CMS.has(normalizedCm)) return "RIO GRANDE DO NORTE";
  return TECHNICIAN_LOCATION_ORDER.find((location) => new RegExp(`(?:^|[^A-Z])${location}(?=$|[^A-Z])`).test(normalizedCm)) || "Outros";
}

function isDeactivatedTechnicianCm(cm) {
  return /(?:^|[^A-Z])VGS\d*(?=$|[^A-Z])/i.test(String(cm));
}

function groupTechnicianCms(technicianCms) {
  const groupedCms = new Map([...TECHNICIAN_LOCATION_ORDER, "Outros"].map((location) => [location, []]));
  for (const item of technicianCms) {
    groupedCms.get(classifyTechnicianLocation(item.cm)).push(item);
  }
  return [...groupedCms.entries()]
    .filter(([, cms]) => cms.length)
    .map(([location, cms]) => {
      cms.sort((left, right) => right.count - left.count || left.cm.localeCompare(right.cm, "pt-BR"));
      return { location, cms, total: cms.reduce((total, item) => total + item.count, 0) };
    });
}

function getTechnicianLocation(bucket, analysis) {
  const cms = analysis.technicianCmsByBucket.get(bucket) || [];
  const locations = cms.map(({ cm }) => classifyTechnicianLocation(cm));
  return TECHNICIAN_LOCATION_ORDER.find((location) => locations.includes(location)) || "Outros";
}

function getTechnicianSortCm(bucket, analysis, location) {
  return (analysis.technicianCmsByBucket.get(bucket) || [])
    .filter(({ cm }) => classifyTechnicianLocation(cm) === location)
    .sort((left, right) => right.count - left.count || left.cm.localeCompare(right.cm, "pt-BR", { sensitivity: "base" }))[0] || { cm: "", count: 0 };
}

function formatBucketLabel(bucket, cmValue) {
  const text = String(bucket ?? "").trim();
  if (!text) {
    return { name: "(Sem bucket)", cm: "" };
  }

  const technicianMatch = text.match(/^\s*TLP[-_\s]*T?\d+[-_\s]+(.+?)\s*$/i);
  const isTechnician = classifyBucket(text) === "Fila de técnicos";
  const name = isTechnician && technicianMatch
    ? technicianMatch[1].trim()
    : text;
  const cmText = String(cmValue ?? "").trim();
  const cm = !cmText && isTechnician && text !== "(Sem bucket)"
    ? "CM não informado"
    : /^\d+$/.test(cmText)
    ? `CM ${cmText}`
    : cmText.replace(/^CM\s*(\d+)$/i, "CM $1");

  return { name: name || text, cm };
}

// Agrupa por bucket, CM, estado e prioridade as TSKs de um único status (encerradas ou pendentes).
function buildStatusBreakdown(rows, statusValue, { bucketIndex, statusIndex, cmIndex, priorityIndex }) {
  const targetStatus = normalizeText(statusValue);
  const priorityCounts = Object.fromEntries(["P1", "P2", "P3", "P4", "P5"].map((priority) => [priority, 0]));
  const buckets = new Map();
  const technicianCmCounts = new Map();
  const technicianCmsByBucket = new Map();
  const commandCenterClosuresByState = Object.fromEntries(TECHNICIAN_STATE_ORDER.map((state) => [state, 0]));
  let count = 0;

  for (const row of rows) {
    if (normalizeText(row[statusIndex]) !== targetStatus) continue;
    count += 1;
    const priority = normalizeText(row[priorityIndex]);
    if (["p1", "p2", "p3", "p4", "p5"].includes(priority)) {
      priorityCounts[priority.toUpperCase()] += 1;
    }
    const bucket = String(row[bucketIndex] ?? "").trim() || "(Sem bucket)";
    const isTechnicianBucket = classifyBucket(bucket) === "Fila de técnicos";
    const cm = String(row[cmIndex] ?? "").trim();
    const bucketCm = isTechnicianBucket ? cm : "";
    const bucketKey = JSON.stringify([bucket, bucketCm]);
    const bucketEntry = buckets.get(bucketKey);
    if (bucketEntry) {
      bucketEntry.count += 1;
    } else {
      buckets.set(bucketKey, { bucket, cm: bucketCm, count: 1 });
    }
    if (isTechnicianBucket) {
      const technicianCm = cm || "(Sem CM)";
      if (!isDeactivatedTechnicianCm(technicianCm)) {
        technicianCmCounts.set(technicianCm, (technicianCmCounts.get(technicianCm) || 0) + 1);
        if (!technicianCmsByBucket.has(bucket)) technicianCmsByBucket.set(bucket, new Map());
        const bucketCms = technicianCmsByBucket.get(bucket);
        bucketCms.set(technicianCm, (bucketCms.get(technicianCm) || 0) + 1);
      }
    } else if (cm && !isDeactivatedTechnicianCm(cm)) {
      const state = classifyTechnicianLocation(cm);
      if (Object.hasOwn(commandCenterClosuresByState, state)) {
        commandCenterClosuresByState[state] += 1;
      }
    }
  }

  const sortedBuckets = [...buckets.entries()]
    .map(([, item]) => {
      const { name, cm } = formatBucketLabel(item.bucket, item.cm);
      return { ...item, cmValue: item.cm, group: classifyBucket(item.bucket), name, cm };
    })
    .sort((left, right) => right.count - left.count || left.bucket.localeCompare(right.bucket, "pt-BR"));
  const sortedTechnicianCms = [...technicianCmCounts.entries()]
    .map(([cm, count]) => ({ cm, count }))
    .sort((left, right) => right.count - left.count || left.cm.localeCompare(right.cm, "pt-BR"));
  const technicianClosuresByState = Object.fromEntries(TECHNICIAN_STATE_ORDER.map((state) => [state, 0]));
  for (const { cm, count } of sortedTechnicianCms) {
    const state = classifyTechnicianLocation(cm);
    if (Object.hasOwn(technicianClosuresByState, state)) {
      technicianClosuresByState[state] += count;
    }
  }
  const technicianCmsByBucketEntries = [...technicianCmsByBucket.entries()].map(([bucket, cms]) => [
    bucket,
    [...cms.entries()]
      .map(([cm, count]) => ({ cm, count }))
      .sort((left, right) => right.count - left.count || left.cm.localeCompare(right.cm, "pt-BR"))
  ]);
  const technicianClosuresByBucket = new Map();
  for (const item of sortedBuckets.filter((bucket) => bucket.group === "Fila de técnicos")) {
    let technician = technicianClosuresByBucket.get(item.bucket);
    if (!technician) {
      technician = { bucket: item.bucket, count: 0 };
      technicianClosuresByBucket.set(item.bucket, technician);
    }
    technician.count += item.count;
  }
  const technicianClosures = [...technicianClosuresByBucket.values()].map((technician) => ({
    ...technician,
    group: "Fila de técnicos",
    cmSummary: [...(technicianCmsByBucket.get(technician.bucket) || new Map()).entries()]
      .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0], "pt-BR"))
      .map(([cm, count]) => `${cm} (${count})`)
      .join(", ")
  }));
  const commandCenterTotal = sortedBuckets.filter((item) => item.group === "Command Center").reduce((total, item) => total + item.count, 0);
  const technicianQueueTotal = sortedBuckets.filter((item) => item.group === "Fila de técnicos").reduce((total, item) => total + item.count, 0);

  return {
    count,
    priorityCounts,
    sortedBuckets,
    sortedTechnicianCms,
    technicianCmsByBucket: new Map(technicianCmsByBucketEntries),
    technicianClosures,
    commandCenterTotal,
    technicianQueueTotal,
    technicianClosuresByState,
    commandCenterClosuresByState
  };
}

// Soma as linhas das planilhas anexadas (ONLINE e NÃO AGENDADAS); com uma só, analisa apenas ela.
function analyzeSelectedSheet() {
  hideFeedback();
  const bucketIndex = columnIndex(COLUMN_BUCKET);
  const tskIndex = columnIndex(COLUMN_TSK);
  const typeIndex = columnIndex(COLUMN_TYPE);
  const statusIndex = columnIndex(COLUMN_STATUS);
  const cmIndex = columnIndex(COLUMN_CM);
  const priorityIndex = columnIndex(COLUMN_PRIORITY);
  const targetType = normalizeText(TARGET_TYPE);
  const creatorRuleIndex = columnIndex(COLUMN_CREATOR_RULE);
  const excludedCreatorRule = normalizeText(BACKLOG_EXCLUDED_CREATOR_RULE);
  const backlogStatuses = BACKLOG_SCHEDULED_STATUSES.map(normalizeText);
  const nttCreatedIndex = columnIndex(COLUMN_NTT_CREATED);
  const now = new Date();
  const today = [now.getDate(), now.getMonth() + 1, now.getFullYear()];
  // Aceita "17/11/2026 08:00:00" e "17/11/26"; compara só dia, mês e ano.
  const isCreatedToday = (value) => {
    const match = String(value ?? "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})\b/);
    if (!match) return false;
    const year = Number(match[3]) < 100 ? 2000 + Number(match[3]) : Number(match[3]);
    return Number(match[1]) === today[0] && Number(match[2]) === today[1] && year === today[2];
  };
  let backlogCount = 0;
  let entrantsCount = 0;
  // Mesmos números separados por planilha, para o quadro "Backlog e entrantes".
  const backlogBySource = { online: 0, unscheduled: 0 };
  // Linhas da ONLINE: o quadro "Contagem por status" mostra só as agendadas.
  const scheduledRows = new Set();
  const entrantsBySource = { online: 0, unscheduled: 0 };
  const createBacklogStateCounts = () => new Map([...TECHNICIAN_LOCATION_ORDER, "Outros"].map((location) => [location, { online: 0, unscheduled: 0 }]));
  const backlogCountsByState = { all: createBacklogStateCounts(), technician: createBacklogStateCounts(), commandCenter: createBacklogStateCounts() };
  // Cada chamado do backlog, para a exportação das TSKs por estado.
  const backlogTickets = [];
  const errors = [];
  const warnings = [];
  const sheetLabels = [];
  const fileNames = [];
  let allRows = [];
  let typeRows = [];
  // Dados de cada linha lidos pelo cabeçalho (a posição pode mudar entre as planilhas).
  const rowExtras = new WeakMap();

  for (const slot of Object.values(slots)) {
    if (slot.error) errors.push(slot.error);
    if (!slot.workbook) continue;
    const { label, scheduled, storageKey } = SOURCES[slot.key];
    const sheetName = slot.workbook.SheetNames.includes(slot.picker.value) ? slot.picker.value : slot.workbook.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json(slot.workbook.Sheets[sheetName], { header: 1, defval: "", raw: false, blankrows: false });
    // NE ID pelo cabeçalho (coluna "NE ID"; vazia, vale o END_ID, comum em preventivas e conjuntas).
    const headerIndex = (name) => (rows[0] || []).findIndex((cell) => normalizeText(cell) === normalizeText(name));
    const neIdIndex = headerIndex("NE ID");
    const endIdIndex = headerIndex("END_ID");
    const neTypeIndex = headerIndex("Tipo de NE");
    const failureTypeIndex = headerIndex("Tipo da Falha");
    if (isScheduledSheet(rows) === !scheduled) {
      const other = Object.values(SOURCES).find((source) => source.scheduled !== scheduled);
      const fileName = slot.fileName;
      // A chave da ONLINE também é da Análise de técnicos: a planilha guardada lá não é apagada.
      clearSlot(slot, storageKey !== SHARED_FILE_KEY);
      errors.push(`${label}: o arquivo "${fileName}" parece ser a planilha ${other.label.toUpperCase()} `
        + `(coluna Data ${scheduled ? "sem data" : "com data"}). Anexe-o no campo ${other.label.toUpperCase()}.`);
      continue;
    }
    if (slot.pendingFile) saveSharedFile(slot.pendingFile, storageKey);
    slot.pendingFile = null;
    fileNames.push(slot.fileName);
    sheetLabels.push(`${label}: aba ${sheetName}`);
    allRows = allRows.concat(rows);
    const slotTypeRows = rows.slice(1).filter((row) => row.some((value) => String(value ?? "").trim() !== "") && normalizeText(row[typeIndex]) === targetType);
    if (rows.length < 2) {
      warnings.push(`${label}: a aba "${sheetName}" está vazia ou contém apenas o cabeçalho.`);
    } else if (!slotTypeRows.length) {
      warnings.push(`${label}: nenhuma linha do tipo "${TARGET_TYPE}" foi encontrada na aba "${sheetName}".`);
    }
    typeRows = typeRows.concat(slotTypeRows);
    if (scheduled) slotTypeRows.forEach((row) => scheduledRows.add(row));
    const executorIndex = headerIndex("Usuário Executor");
    const finishedIndex = headerIndex("Fim");
    for (const row of slotTypeRows) {
      rowExtras.set(row, {
        source: label,
        executor: executorIndex >= 0 ? String(row[executorIndex] ?? "").trim() : "",
        finishedAt: finishedIndex >= 0 ? String(row[finishedIndex] ?? "").trim() : "",
        site: String(row[neIdIndex] ?? "").trim() || String(row[endIdIndex] ?? "").trim(),
        failureType: failureTypeIndex >= 0 ? failureTypeName(row[failureTypeIndex]) : ""
      });
    }
    // Agendadas: tipo da coluna D; não agendadas: todas as linhas. Nas duas, sem a regra DSOC da coluna DJ.
    const sourceRows = (scheduled ? slotTypeRows : rows.slice(1).filter((row) => row.some((value) => String(value ?? "").trim() !== "")))
      .filter((row) => normalizeText(row[creatorRuleIndex]) !== excludedCreatorRule);
    // Agendadas: a TSK (coluna B) repetida em mais de uma linha conta uma vez só; linha sem TSK conta sozinha.
    const countTickets = (sourceRowsToCount) => scheduled
      ? new Set(sourceRowsToCount.map((row) => String(row[tskIndex] ?? "").trim() || row)).size
      : sourceRowsToCount.length;
    const backlogSourceRows = scheduled
      ? sourceRows.filter((row) => backlogStatuses.includes(normalizeText(row[statusIndex])))
      : sourceRows;
    backlogBySource[slot.key] = countTickets(backlogSourceRows);
    // Quadro "Backlog por estado": mesmas linhas do backlog, pelo estado do CM (coluna AK).
    // Agendadas: cada TSK conta uma vez só, na primeira linha em que aparece.
    const seenBacklogTsks = new Set();
    for (const row of backlogSourceRows) {
      const tsk = String(row[tskIndex] ?? "").trim();
      if (scheduled && tsk) {
        if (seenBacklogTsks.has(tsk)) continue;
        seenBacklogTsks.add(tsk);
      }
      const stateCm = String(row[cmIndex] ?? "").trim();
      const location = stateCm ? classifyTechnicianLocation(stateCm) : "Outros";
      const bucketGroup = classifyBucket(row[bucketIndex]) === "Fila de técnicos" ? "technician" : "commandCenter";
      backlogCountsByState.all.get(location)[slot.key] += 1;
      backlogCountsByState[bucketGroup].get(location)[slot.key] += 1;
      backlogTickets.push({
        tsk,
        source: label,
        location,
        group: bucketGroup,
        bucket: String(row[bucketIndex] ?? "").trim(),
        cm: stateCm,
        status: String(row[statusIndex] ?? "").trim(),
        priority: String(row[priorityIndex] ?? "").trim(),
        createdAt: String(row[nttCreatedIndex] ?? "").trim(),
        site: String(row[neIdIndex] ?? "").trim() || String(row[endIdIndex] ?? "").trim(),
        endId: endIdIndex >= 0 ? String(row[endIdIndex] ?? "").trim() : "",
        neType: neTypeIndex >= 0 ? String(row[neTypeIndex] ?? "").trim() : "",
        failureType: failureTypeIndex >= 0 ? failureTypeName(row[failureTypeIndex]) : "",
        creatorGroup: String(row[creatorRuleIndex] ?? "").trim(),
        anf: anfOfCm(stateCm)
      });
    }
    entrantsBySource[slot.key] = countTickets(sourceRows.filter((row) => isCreatedToday(row[nttCreatedIndex])));
    backlogCount += backlogBySource[slot.key];
    entrantsCount += entrantsBySource[slot.key];
  }

  const hasFiles = Object.values(slots).some((slot) => slot.workbook || slot.error);
  clearButton.classList.toggle("hidden", !hasFiles);
  clearButton.classList.toggle("inline-flex", hasFiles);
  if (!typeRows.length) {
    currentAnalysis = null;
    results.classList.add("hidden");
    if (errors.length || warnings.length) showFeedback([...errors, ...warnings].join(" "));
    return;
  }

  const completedStatus = normalizeText(STATUS_VALUES.completed);
  const completionsByTsk = new Map();
  for (const row of typeRows) {
    const tsk = String(row[tskIndex] ?? "").trim();
    if (tsk && normalizeText(row[statusIndex]) === completedStatus) {
      completionsByTsk.set(tsk, (completionsByTsk.get(tsk) || 0) + 1);
    }
  }
  const repeatedCompletedTsks = new Map([...completionsByTsk.entries()].filter(([, count]) => count > MAX_COMPLETIONS_PER_TSK));
  const matchingRows = typeRows.filter((row) => !(normalizeText(row[statusIndex]) === completedStatus && repeatedCompletedTsks.has(String(row[tskIndex] ?? "").trim())));
  const excludedCompletedCount = typeRows.length - matchingRows.length;

  const reportType = detectReportType(allRows, fileNames.join(" "));
  const statusCounts = Object.fromEntries(STATUS_ORDER.map((status) => [status, 0]));
  const scheduledStatusCounts = Object.fromEntries(STATUS_ORDER.map((status) => [status, 0]));
  // A extração do TOA traz "Iniciado"; no quadro de status ele conta como Iniciada.
  const startedAliases = [STATUS_VALUES.started, "Iniciado"].map(normalizeText);
  const unknownStatuses = new Map();
  const createStateCounts = () => new Map([...TECHNICIAN_LOCATION_ORDER, "Outros"].map((location) => [location, { completed: 0, cancelled: 0, pending: 0 }]));
  const statusCountsByState = { all: createStateCounts(), technician: createStateCounts(), commandCenter: createStateCounts() };
  let cancelledCount = 0;
  let completedCount = 0;
  let openCount = 0;

  for (const row of matchingRows) {
    const normalizedStatus = normalizeText(row[statusIndex]);
    const matchingStatus = STATUS_ORDER.find((status) => normalizeText(status) === normalizedStatus);
    if (scheduledRows.has(row)) {
      const scheduledStatus = startedAliases.includes(normalizedStatus) ? STATUS_VALUES.started : matchingStatus;
      if (scheduledStatus) scheduledStatusCounts[scheduledStatus] += 1;
    }
    if (matchingStatus) {
      statusCounts[matchingStatus] += 1;
    } else {
      const label = String(row[statusIndex] ?? "").trim() || "(vazio)";
      const existing = unknownStatuses.get(label) || 0;
      unknownStatuses.set(label, existing + 1);
    }

    const stateStatusKey = matchingStatus === STATUS_VALUES.completed ? "completed"
      : matchingStatus === STATUS_VALUES.cancelled ? "cancelled"
      : matchingStatus === STATUS_VALUES.pending ? "pending"
      : null;
    if (stateStatusKey) {
      const stateCm = String(row[cmIndex] ?? "").trim();
      const location = stateCm ? classifyTechnicianLocation(stateCm) : "Outros";
      const bucketGroup = classifyBucket(row[bucketIndex]) === "Fila de técnicos" ? "technician" : "commandCenter";
      statusCountsByState.all.get(location)[stateStatusKey] += 1;
      statusCountsByState[bucketGroup].get(location)[stateStatusKey] += 1;
    }

    if (normalizedStatus === normalizeText(STATUS_VALUES.completed)) {
      completedCount += 1;
    } else if (normalizedStatus === normalizeText(STATUS_VALUES.cancelled)) {
      cancelledCount += 1;
    } else if (OPEN_STATUSES.some((status) => normalizedStatus === normalizeText(status))) {
      openCount += 1;
    }
  }

  // Página Executor: TSKs concluídas e canceladas (mesmas linhas do report de encerradas) com o executor.
  const executorTickets = matchingRows
    .filter((row) => [completedStatus, normalizeText(STATUS_VALUES.cancelled)].includes(normalizeText(row[statusIndex])))
    .map((row) => {
      const extras = rowExtras.get(row) || {};
      const cm = String(row[cmIndex] ?? "").trim();
      return {
        tsk: String(row[tskIndex] ?? "").trim(),
        status: normalizeText(row[statusIndex]) === completedStatus ? "Concluída" : "Cancelada",
        ...executorOf(extras.executor, normalizeText(row[statusIndex]) === completedStatus),
        cm,
        location: cm ? classifyTechnicianLocation(cm) : "Outros",
        bucket: String(row[bucketIndex] ?? "").trim(),
        site: extras.site || "",
        failureType: extras.failureType || "",
        finishedAt: extras.finishedAt || "",
        source: extras.source || ""
      };
    });

  const columnIndexes = { bucketIndex, statusIndex, cmIndex, priorityIndex };
  const views = {
    completed: buildStatusBreakdown(matchingRows, STATUS_VALUES.completed, columnIndexes),
    pending: buildStatusBreakdown(matchingRows, STATUS_VALUES.pending, columnIndexes)
  };

  // Os campos de "completed" ficam também na raiz: o parcial e a exportação usam sempre as encerradas.
  currentAnalysis = {
    ...views.completed,
    sheetName: sheetLabels.join(" · "),
    reportType,
    total: matchingRows.length,
    completedCount,
    cancelledCount,
    openCount,
    pendingCount: statusCounts[STATUS_VALUES.pending],
    // Backlog: ONLINE + NÃO AGENDADAS, com as regras descritas em BACKLOG_EXCLUDED_CREATOR_RULE.
    backlogCount,
    entrantsCount,
    backlogBySource,
    entrantsBySource,
    statusCountsByState: Object.fromEntries(Object.entries(statusCountsByState).map(([group, counts]) => [
      group,
      [...counts.entries()]
        .map(([location, stateCounts]) => ({ location, ...stateCounts }))
        .filter(({ completed, cancelled, pending }) => completed || cancelled || pending)
    ])),
    backlogCountsByState: Object.fromEntries(Object.entries(backlogCountsByState).map(([group, counts]) => [
      group,
      [...counts.entries()]
        .map(([location, stateCounts]) => ({ location, ...stateCounts, total: stateCounts.online + stateCounts.unscheduled }))
        .filter(({ total }) => total)
    ])),
    backlogTickets,
    executorTickets,
    statusCounts,
    scheduledStatusCounts,
    unknownStatuses,
    views
  };
  renderAnalysis(currentAnalysis);
  // Preenchimento manual desativado: o parcial usa backlogCount e entrantsCount calculados acima.
  // Para voltar, descomente os campos em backlog.html e estas linhas.
  // document.getElementById("backlog-input").value = currentAnalysis.backlogCount;
  // document.getElementById("entrants-input").value = currentAnalysis.entrantsCount;
  if (!reportType) {
    warnings.push("Não foi possível identificar FMT, TMG, TNE ou TRJ no nome dos arquivos ou nas abas. A máscara será copiada sem um tipo de relatório.");
  }
  if (repeatedCompletedTsks.size) {
    const details = [...repeatedCompletedTsks.entries()].map(([tsk, count]) => `${tsk} (${count}x)`).join(", ");
    warnings.push(`${repeatedCompletedTsks.size} TSK(s) concluída(s) mais de ${MAX_COMPLETIONS_PER_TSK} vezes foram retiradas do report de encerradas (${excludedCompletedCount} linhas): ${details}.`);
  }
  if (unknownStatuses.size) {
    const details = [...unknownStatuses.entries()].map(([status, count]) => `"${status}" (${count})`).join(", ");
    warnings.push(`Foram encontrados status fora das cinco opções esperadas: ${details}. Essas linhas aparecem no total, mas não entram nos grupos de encerrada, cancelada ou em aberto.`);
  }
  if (errors.length) showFeedback([...errors, ...warnings].join(" "));
  else if (warnings.length) showFeedback(warnings.join(" "), "warning");
}

function detectReportType(rows, fileName) {
  const fileReportTypes = new Set();
  const reportTypePattern = /(?:^|[^a-z0-9])(fmt|tmg|tne|trj)(?=$|[^a-z0-9])/g;
  for (const match of normalizeText(fileName).matchAll(reportTypePattern)) {
    fileReportTypes.add(match[1].toUpperCase());
  }
  if (fileReportTypes.size === 1) return [...fileReportTypes][0];

  const reportTypes = new Set();
  for (const row of rows) {
    for (const value of row) {
      for (const match of normalizeText(value).matchAll(reportTypePattern)) {
        reportTypes.add(match[1].toUpperCase());
      }
    }
  }
  return reportTypes.size === 1 ? [...reportTypes][0] : null;
}

function renderTechnicianClosures(fullAnalysis) {
  const analysis = getAnalysisView(fullAnalysis);
  const { labels } = analysis;
  const sortMode = document.getElementById("technician-sort").value;
  const sortWrap = document.getElementById("technician-sort-wrap");
  const rows = document.getElementById("technician-closure-rows");
  const foot = document.getElementById("technician-closure-foot");
  const groupsToggle = document.getElementById("technician-groups-toggle");
  const technicianQueueOnly = groupsToggle.getAttribute("aria-pressed") === "true";
  sortWrap.classList.toggle("hidden", !technicianQueueOnly);
  sortWrap.classList.toggle("flex", technicianQueueOnly);
  document.getElementById("technician-closures-title").textContent = technicianQueueOnly
    ? `${labels.title} por bucket · Fila de técnicos`
    : `${labels.title} por bucket`;
  document.getElementById("technician-closures-description").textContent = technicianQueueOnly
    ? `Distribuição das TSKs ${labels.statusLabel} por técnico, sem chamados do Centralizado.`
    : `Distribuição das TSKs ${labels.statusLabel}, do maior para o menor volume.`;
  document.getElementById("technician-cm-title").textContent = `${labels.title} por CM · Fila de técnicos`;
  document.getElementById("technician-cm-description").textContent = `CM identificados na coluna AK, agrupados por estado e ordenados por ${labels.events}.`;
  document.getElementById("technician-cm-count-header").textContent = labels.title;
  groupsToggle.textContent = technicianQueueOnly ? "Mostrar todos os grupos" : "Filtrar fila técnica";
  rows.replaceChildren();
  foot.replaceChildren();

  let displayItems;
  if (technicianQueueOnly) {
    displayItems = [...analysis.technicianClosures];
  } else {
    displayItems = analysis.sortedBuckets.map((item) => ({
      ...item,
      cmSummary: item.group === "Fila de técnicos"
        ? (analysis.technicianCmsByBucket.get(item.bucket) || [])
          .map(({ cm, count }) => `${cm} (${count})`)
          .join(", ")
        : ""
    }));
  }

  if (technicianQueueOnly && sortMode === "cm") {
    const regionOrder = [...TECHNICIAN_LOCATION_ORDER, "Outros"];
    displayItems.sort((left, right) => {
      const leftRegion = getTechnicianLocation(left.bucket, analysis);
      const rightRegion = getTechnicianLocation(right.bucket, analysis);
      const leftCm = getTechnicianSortCm(left.bucket, analysis, leftRegion);
      const rightCm = getTechnicianSortCm(right.bucket, analysis, rightRegion);
      return regionOrder.indexOf(leftRegion) - regionOrder.indexOf(rightRegion)
        || rightCm.count - leftCm.count
        || leftCm.cm.localeCompare(rightCm.cm, "pt-BR", { sensitivity: "base" })
        || left.bucket.localeCompare(right.bucket, "pt-BR", { sensitivity: "base" });
    });
  } else displayItems.sort((left, right) => {
    if (sortMode === "least") {
      return left.count - right.count || left.bucket.localeCompare(right.bucket, "pt-BR");
    }
    return right.count - left.count || left.bucket.localeCompare(right.bucket, "pt-BR");
  });

  if (!displayItems.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 3;
    cell.className = "px-5 py-6 text-center text-sm text-[color:var(--muted)]";
    cell.textContent = technicianQueueOnly ? labels.technicianEmpty : labels.empty;
    row.append(cell);
    rows.append(row);
  } else {
    let previousLocation = null;
    const locationTotals = new Map();
    if (technicianQueueOnly && sortMode === "cm") {
      for (const item of displayItems) {
        const location = getTechnicianLocation(item.bucket, analysis);
        locationTotals.set(location, (locationTotals.get(location) || 0) + item.count);
      }
    }
    for (const item of displayItems) {
      if (technicianQueueOnly && sortMode === "cm") {
        const location = getTechnicianLocation(item.bucket, analysis);
        if (location !== previousLocation) {
          const groupRow = document.createElement("tr");
          groupRow.className = "border-t border-[color:var(--line)] bg-[color:var(--sunken)] font-semibold";
          const groupCell = document.createElement("th");
          groupCell.scope = "row";
          groupCell.colSpan = 2;
          groupCell.className = "px-5 py-2.5 text-[color:var(--ink-3)]";
          groupCell.textContent = location;
          const groupTotalCell = document.createElement("td");
          groupTotalCell.className = "tabular px-5 py-2.5 text-right text-[color:var(--ink-3)]";
          groupTotalCell.textContent = (locationTotals.get(location) || 0).toLocaleString("pt-BR");
          groupRow.append(groupCell, groupTotalCell);
          rows.append(groupRow);
          previousLocation = location;
        }
      }
      const row = document.createElement("tr");
      const bucketCell = document.createElement("td");
      bucketCell.className = "break-all px-5 py-3 font-medium text-[color:var(--ink-2)]";
      const labelWrap = document.createElement("div");
      labelWrap.className = "flex min-w-0 flex-col";
      const bucketName = document.createElement("span");
      bucketName.className = "truncate uppercase";
      bucketName.textContent = (item.bucket || "(Sem bucket)").toUpperCase();
      labelWrap.append(bucketName);
      if (item.cmSummary) {
        const cmLine = document.createElement("span");
        cmLine.className = "mt-0.5 text-[11px] font-normal text-[color:var(--muted)]";
        cmLine.textContent = `CM: ${item.cmSummary}`;
        labelWrap.append(cmLine);
      }
      bucketCell.append(labelWrap);

      const groupCell = document.createElement("td");
      groupCell.className = "px-5 py-3 text-[color:var(--muted)]";
      groupCell.textContent = item.group;
      const countCell = document.createElement("td");
      countCell.className = "tabular px-5 py-3 text-right font-semibold";
      countCell.textContent = item.count.toLocaleString("pt-BR");
      row.append(bucketCell, groupCell, countCell);
      rows.append(row);
    }
  }

  const subtotalRows = technicianQueueOnly
    ? [[labels.technicianTotal, analysis.technicianQueueTotal]]
    : [
        ["Subtotal · Command Center", analysis.commandCenterTotal],
        ["Subtotal · Fila de técnicos", analysis.technicianQueueTotal],
        [labels.total, analysis.count]
      ];
  for (const [label, count] of subtotalRows) {
    const row = document.createElement("tr");
    const labelCell = document.createElement("td");
    labelCell.colSpan = 2;
    labelCell.className = "px-5 py-2.5 text-[color:var(--ink-3)]";
    labelCell.textContent = label;
    const countCell = document.createElement("td");
    countCell.className = "tabular px-5 py-2.5 text-right";
    countCell.textContent = count.toLocaleString("pt-BR");
    row.append(labelCell, countCell);
    foot.append(row);
  }

  const cmPanel = document.getElementById("technician-cm-panel");
  cmPanel.classList.toggle("hidden", !technicianQueueOnly);
  if (technicianQueueOnly) {
    const cmRows = document.getElementById("technician-cm-rows");
    const groupedTechnicianCms = groupTechnicianCms(analysis.sortedTechnicianCms);
    cmRows.replaceChildren();
    if (!groupedTechnicianCms.length) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 2;
      cell.className = "px-5 py-6 text-center text-sm text-[color:var(--muted)]";
      cell.textContent = `Nenhuma atividade ${currentView === "pending" ? "pendente" : "encerrada"} da fila técnica possui CM para exibir.`;
      row.append(cell);
      cmRows.append(row);
    } else {
      let previousTne = null;
      for (const group of groupedTechnicianCms) {
        const tne = TNE_ONE_TECHNICIAN_LOCATIONS.has(group.location)
          ? "TNE 1"
          : TNE_TWO_TECHNICIAN_LOCATIONS.has(group.location)
            ? "TNE 2"
            : null;
        if (tne && tne !== previousTne) {
          const tneRow = document.createElement("tr");
          tneRow.className = "border-t border-[color:var(--line-strong)] bg-[color:var(--tne-row)] font-bold";
          const tneLabel = document.createElement("th");
          tneLabel.scope = "row";
          tneLabel.className = "px-5 py-2.5 text-[color:var(--ink-2)]";
          tneLabel.textContent = tne;
          const tneTotal = document.createElement("td");
          tneTotal.className = "tabular px-5 py-2.5 text-right text-[color:var(--ink-2)]";
          const tneLocations = tne === "TNE 1" ? TNE_ONE_TECHNICIAN_LOCATIONS : TNE_TWO_TECHNICIAN_LOCATIONS;
          tneTotal.textContent = groupedTechnicianCms
            .filter(({ location }) => tneLocations.has(location))
            .reduce((total, locationGroup) => total + locationGroup.total, 0)
            .toLocaleString("pt-BR");
          tneRow.append(tneLabel, tneTotal);
          cmRows.append(tneRow);
          previousTne = tne;
        }
        const groupRow = document.createElement("tr");
        groupRow.className = "border-t border-[color:var(--line)] bg-[color:var(--sunken)] font-semibold";
        const groupLabel = document.createElement("th");
        groupLabel.scope = "row";
        groupLabel.className = "px-5 py-2.5 text-[color:var(--ink-3)]";
        groupLabel.textContent = tne ? `  ${group.location}` : group.location;
        const groupTotal = document.createElement("td");
        groupTotal.className = "tabular px-5 py-2.5 text-right text-[color:var(--ink-3)]";
        groupTotal.textContent = group.total.toLocaleString("pt-BR");
        groupRow.append(groupLabel, groupTotal);
        cmRows.append(groupRow);

        for (const item of group.cms) {
          const row = document.createElement("tr");
          const cmCell = document.createElement("td");
          cmCell.className = "break-all px-5 py-3 pl-8 font-medium text-[color:var(--ink-2)]";
          cmCell.textContent = item.cm;
          const countCell = document.createElement("td");
          countCell.className = "tabular px-5 py-3 text-right font-semibold";
          countCell.textContent = item.count.toLocaleString("pt-BR");
          row.append(cmCell, countCell);
          cmRows.append(row);
        }
      }
    }
  }
}

function renderStatusCountsByState(analysis) {
  const rows = document.getElementById("state-status-rows");
  const foot = document.getElementById("state-status-foot");
  const stateCounts = analysis.statusCountsByState[currentStateGroup];
  rows.replaceChildren();
  foot.replaceChildren();
  document.getElementById("state-status-description").textContent = STATE_GROUP_DESCRIPTIONS[currentStateGroup];
  for (const button of document.querySelectorAll("[data-state-group]")) {
    button.setAttribute("aria-pressed", String(button.dataset.stateGroup === currentStateGroup));
  }
  const buildRow = (label, counts, isTotal = false) => {
    const row = document.createElement("tr");
    const labelCell = document.createElement(isTotal ? "th" : "td");
    if (isTotal) labelCell.scope = "row";
    labelCell.className = `px-5 py-2.5 ${isTotal ? "text-[color:var(--ink)]" : "text-[color:var(--ink-4)]"}`;
    labelCell.textContent = label;
    row.append(labelCell);
    for (const [key, color, padding] of [["completed", "text-[color:var(--green)]", "px-2"], ["cancelled", "text-[color:var(--orange)]", "px-2"], ["pending", "text-[color:var(--orange)]", "px-5"]]) {
      const cell = document.createElement("td");
      cell.className = `tabular ${padding} py-2.5 text-right font-semibold ${color}`;
      cell.textContent = counts[key].toLocaleString("pt-BR");
      row.append(cell);
    }
    return row;
  };

  if (!stateCounts.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "px-5 py-6 text-center text-sm text-[color:var(--muted)]";
    cell.textContent = "Nenhuma TSK encerrada, cancelada ou pendente nesta aba.";
    row.append(cell);
    rows.append(row);
    return;
  }
  for (const item of stateCounts) {
    rows.append(buildRow(item.location, item));
  }
  const sumOf = (key) => stateCounts.reduce((total, item) => total + item[key], 0);
  foot.append(buildRow("Total", { completed: sumOf("completed"), cancelled: sumOf("cancelled"), pending: sumOf("pending") }, true));
}

// Quadro "Backlog por estado": agendadas (ONLINE), não agendadas e total por estado do CM.
function renderBacklogByState(analysis) {
  const rows = document.getElementById("state-backlog-rows");
  const foot = document.getElementById("state-backlog-foot");
  const stateCounts = analysis.backlogCountsByState[currentBacklogGroup];
  rows.replaceChildren();
  foot.replaceChildren();
  document.getElementById("state-backlog-description").textContent = BACKLOG_GROUP_DESCRIPTIONS[currentBacklogGroup];
  for (const button of document.querySelectorAll("[data-backlog-group]")) {
    button.setAttribute("aria-pressed", String(button.dataset.backlogGroup === currentBacklogGroup));
  }
  const buildRow = (label, counts, isTotal = false) => {
    const row = document.createElement("tr");
    const labelCell = document.createElement(isTotal ? "th" : "td");
    if (isTotal) labelCell.scope = "row";
    labelCell.className = `px-5 py-2.5 ${isTotal ? "text-[color:var(--ink)]" : "text-[color:var(--ink-4)]"}`;
    labelCell.textContent = label;
    row.append(labelCell);
    for (const [key, color, padding] of [["total", "text-[color:var(--ink)]", "px-5"]]) {
      const cell = document.createElement("td");
      cell.className = `tabular ${padding} py-2.5 text-right font-semibold ${color}`;
      cell.textContent = counts[key].toLocaleString("pt-BR");
      row.append(cell);
    }
    return row;
  };

  if (!stateCounts.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 2;
    cell.className = "px-5 py-6 text-center text-sm text-[color:var(--muted)]";
    cell.textContent = "Nenhum chamado em backlog neste grupo.";
    row.append(cell);
    rows.append(row);
    return;
  }
  for (const item of stateCounts) {
    rows.append(buildRow(item.location, item));
  }
  const sumOf = (key) => stateCounts.reduce((total, item) => total + item[key], 0);
  foot.append(buildRow("Total", { total: sumOf("total") }, true));
}

function renderAnalysis(fullAnalysis) {
  if (IS_EXECUTOR_PAGE) {
    renderExecutors(fullAnalysis);
    results.classList.remove("hidden");
    clearButton.classList.remove("hidden");
    clearButton.classList.add("inline-flex");
    return;
  }
  if (IS_FILA_PAGE) {
    renderBacklogAging(fullAnalysis);
    results.classList.remove("hidden");
    clearButton.classList.remove("hidden");
    clearButton.classList.add("inline-flex");
    return;
  }
  renderTechnicianClosures(fullAnalysis);
  const analysis = getAnalysisView(fullAnalysis);
  const { labels } = analysis;
  document.getElementById("group-share-title").textContent = `${labels.title} por grupo`;
  document.getElementById("group-share-description").textContent = `Percentual no total de TSKs ${labels.statusLabel}.`;
  document.getElementById("tne-total-comparison-title").textContent = `${labels.title}: TNE 1 x TNE 2`;
  document.getElementById("tne-total-comparison-description").textContent = `Percentual do total de ${labels.events} atribuído a cada TNE, incluindo técnicos e Centralizado.`;
  document.getElementById("priority-title").textContent = `${labels.title} por prioridade`;
  document.getElementById("priority-description").textContent = `${labels.title} por prioridade.`;
  document.getElementById("chart-description").textContent = `Cada barra representa a participação no total de ${labels.lower}.`;
  document.getElementById("total-count").textContent = analysis.total.toLocaleString("pt-BR");
  document.getElementById("closed-count").textContent = analysis.completedCount.toLocaleString("pt-BR");
  document.getElementById("cancelled-count").textContent = analysis.cancelledCount.toLocaleString("pt-BR");
  document.getElementById("pending-count").textContent = analysis.pendingCount.toLocaleString("pt-BR");
  renderStatusCountsByState(analysis);
  renderBacklogByState(analysis);
  document.getElementById("analyzed-sheet").textContent = analysis.sheetName;

  for (const priority of ["P1", "P2", "P3", "P4", "P5"]) {
    document.getElementById(`priority-${priority.toLowerCase()}`).textContent = analysis.priorityCounts[priority].toLocaleString("pt-BR");
  }

  // Quadro "Backlog e entrantes": colunas Agendadas, Não agendadas e Total.
  const backlogRows = document.getElementById("backlog-rows");
  const backlogHeader = document.createElement("div");
  backlogHeader.className = "grid grid-cols-[1fr_auto_auto_auto] items-center gap-x-4 pb-2 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--muted)]";
  for (const [text, align] of [["", ""], ["Agend.", "text-right"], ["Não agend.", "text-right"], ["Total", "text-right"]]) {
    const cell = document.createElement("span");
    cell.className = `${align} min-w-[3.5rem]`;
    cell.textContent = text;
    backlogHeader.append(cell);
  }
  backlogRows.replaceChildren(backlogHeader);
  for (const [labelText, bySource, total] of [
    ["Backlog", analysis.backlogBySource, analysis.backlogCount],
    ["Entrantes", analysis.entrantsBySource, analysis.entrantsCount]
  ]) {
    const row = document.createElement("div");
    row.className = "grid grid-cols-[1fr_auto_auto_auto] items-center gap-x-4 py-3 text-sm";
    const label = document.createElement("span");
    label.className = "text-[color:var(--ink-4)]";
    label.textContent = labelText;
    row.append(label);
    for (const [value, strong] of [[bySource.online, false], [bySource.unscheduled, false], [total, true]]) {
      const cell = document.createElement("span");
      cell.className = `tabular min-w-[3.5rem] text-right ${strong ? "font-semibold text-[color:var(--ink)]" : "text-[color:var(--ink-3)]"}`;
      cell.textContent = value.toLocaleString("pt-BR");
      row.append(cell);
    }
    backlogRows.append(row);
  }

  const statusRows = document.getElementById("status-rows");
  statusRows.replaceChildren();
  for (const status of STATUS_ORDER) {
    const row = document.createElement("div");
    row.className = "flex items-center justify-between gap-4 py-3 text-sm";
    const label = document.createElement("span");
    label.className = "text-[color:var(--ink-4)]";
    label.textContent = STATUS_LABELS[status];
    const count = document.createElement("span");
    count.className = "tabular font-semibold text-[color:var(--ink)]";
    count.textContent = analysis.scheduledStatusCounts[status].toLocaleString("pt-BR");
    row.append(label, count);
    statusRows.append(row);
  }

  const commandCenterPercentage = analysis.count
    ? (analysis.commandCenterTotal / analysis.count) * 100
    : 0;
  const technicianQueuePercentage = analysis.count
    ? (analysis.technicianQueueTotal / analysis.count) * 100
    : 0;
  const groupDonut = document.getElementById("group-donut");
  groupDonut.style.background = analysis.count
    ? `conic-gradient(var(--green) 0% ${commandCenterPercentage}%, var(--amber) ${commandCenterPercentage}% 100%)`
    : "var(--track)";
  groupDonut.setAttribute(
    "aria-label",
    `${labels.title} por grupo: Centralizado ${Math.round(commandCenterPercentage)}%, Fila de técnicos ${Math.round(technicianQueuePercentage)}%`
  );
  document.getElementById("command-center-percent").textContent = `${Math.round(commandCenterPercentage)}%`;

  const groupLegend = document.getElementById("group-donut-legend");
  groupLegend.replaceChildren();
  for (const group of [
    { label: "Centralizado", count: analysis.commandCenterTotal, percentage: commandCenterPercentage, color: "var(--green)" },
    { label: "Fila de técnicos", count: analysis.technicianQueueTotal, percentage: technicianQueuePercentage, color: "var(--amber)" }
  ]) {
    const row = document.createElement("div");
    row.className = "flex items-center justify-between gap-3 text-xs";
    const labelWrap = document.createElement("span");
    labelWrap.className = "flex min-w-0 items-center gap-2 text-[color:var(--ink-4)]";
    const swatch = document.createElement("span");
    swatch.className = "h-2.5 w-2.5 shrink-0 rounded-full";
    swatch.style.backgroundColor = group.color;
    const label = document.createElement("span");
    label.textContent = group.label;
    const value = document.createElement("span");
    value.className = "tabular shrink-0 font-semibold text-[color:var(--ink-3)]";
    value.textContent = `${Math.round(group.percentage)}% · ${group.count.toLocaleString("pt-BR")}`;
    labelWrap.append(swatch, label);
    row.append(labelWrap, value);
    groupLegend.append(row);
  }

  const tneOneClosures = [...TNE_ONE_TECHNICIAN_LOCATIONS]
    .reduce((total, state) => total + analysis.technicianClosuresByState[state], 0);
  const tneTwoClosures = [...TNE_TWO_TECHNICIAN_LOCATIONS]
    .reduce((total, state) => total + analysis.technicianClosuresByState[state], 0);
  const tneOneCommandCenterClosures = [...TNE_ONE_TECHNICIAN_LOCATIONS]
    .reduce((total, state) => total + analysis.commandCenterClosuresByState[state], 0);
  const tneTwoCommandCenterClosures = [...TNE_TWO_TECHNICIAN_LOCATIONS]
    .reduce((total, state) => total + analysis.commandCenterClosuresByState[state], 0);
  renderComparisonDonut({
    id: "tne-one-comparison",
    technicianLabel: "TNE 1",
    technicianCount: tneOneClosures,
    commandCenterCount: tneOneCommandCenterClosures,
    viewTitle: labels.title
  });
  renderComparisonDonut({
    id: "tne-two-comparison",
    technicianLabel: "TNE 2",
    technicianCount: tneTwoClosures,
    commandCenterCount: tneTwoCommandCenterClosures,
    viewTitle: labels.title
  });
  renderComparisonDonut({
    id: "tne-total-comparison",
    technicianLabel: "TNE 2",
    technicianCount: tneTwoClosures + tneTwoCommandCenterClosures,
    commandCenterLabel: "TNE 1",
    commandCenterCount: tneOneClosures + tneOneCommandCenterClosures,
    viewTitle: labels.title
  });

  renderBucketChart(fullAnalysis);
  if (HAS_AGING) renderBacklogAging(fullAnalysis);
  results.classList.remove("hidden");
  clearButton.classList.remove("hidden");
  clearButton.classList.add("inline-flex");
}

function renderBucketChart(fullAnalysis) {
  const analysis = getAnalysisView(fullAnalysis);
  const { labels } = analysis;
  const technicianQueueOnly = document.getElementById("technician-groups-toggle").getAttribute("aria-pressed") === "true";
  const buckets = technicianQueueOnly
    ? analysis.sortedBuckets.filter((item) => item.group !== "Command Center")
    : analysis.sortedBuckets;
  const total = buckets.reduce((sum, item) => sum + item.count, 0);
  document.getElementById("chart-title").textContent = technicianQueueOnly
    ? `${labels.volume} · Fila de técnicos`
    : labels.volume;
  const chart = document.getElementById("bucket-chart");
  chart.replaceChildren();
  document.getElementById("chart-total").textContent = `${total.toLocaleString("pt-BR")} ${labels.lower}`;
  if (!buckets.length) {
    const empty = document.createElement("p");
    empty.className = "py-4 text-sm text-[color:var(--muted)]";
    empty.textContent = "Sem dados para exibir no gráfico.";
    chart.append(empty);
  } else {
    const maxCount = buckets[0].count;
    for (const item of buckets) {
      const row = document.createElement("div");
      row.className = "grid grid-cols-[minmax(92px,1.1fr)_minmax(100px,3fr)_36px] items-center gap-3 text-xs sm:grid-cols-[minmax(150px,1.2fr)_minmax(120px,4fr)_42px]";
      const labelWrap = document.createElement("div");
      labelWrap.className = "flex min-w-0 flex-col";
      const label = document.createElement("span");
      label.className = "truncate font-medium uppercase text-[color:var(--ink-3)]";
      label.title = item.bucket;
      label.textContent = item.name.toUpperCase();
      labelWrap.append(label);
      if (item.cm) {
        const subLabel = document.createElement("span");
        subLabel.className = "mt-0.5 truncate text-[10px] font-medium uppercase tracking-[0.08em] text-[color:var(--muted)]";
        subLabel.textContent = item.cm.toUpperCase();
        labelWrap.append(subLabel);
      }
      const track = document.createElement("div");
      track.className = "bar-track h-2.5 overflow-hidden rounded-full";
      const bar = document.createElement("div");
      bar.className = `h-full rounded-full ${item.group === "Command Center" ? "bg-[color:var(--blue)]" : "bg-[color:var(--green)]"}`;
      bar.style.width = `${Math.max((item.count / maxCount) * 100, 2)}%`;
      track.append(bar);
      const count = document.createElement("span");
      count.className = "tabular text-right font-semibold text-[color:var(--ink-3)]";
      count.textContent = item.count.toLocaleString("pt-BR");
      row.append(labelWrap, track, count);
      chart.append(row);
    }
  }
}

function renderComparisonDonut({ id, technicianLabel, technicianCount, commandCenterLabel = "Centralizado", commandCenterCount, viewTitle = "Encerradas" }) {
  const total = technicianCount + commandCenterCount;
  const commandCenterPercentage = total ? (commandCenterCount / total) * 100 : 0;
  const technicianPercentage = total ? (technicianCount / total) * 100 : 0;
  const donut = document.getElementById(`${id}-donut`);
  donut.style.background = total
    ? `conic-gradient(var(--green) 0% ${commandCenterPercentage}%, var(--amber) ${commandCenterPercentage}% 100%)`
    : "var(--track)";
  donut.setAttribute(
    "aria-label",
    `${viewTitle}: ${commandCenterLabel} ${Math.round(commandCenterPercentage)}%, ${technicianLabel} ${Math.round(technicianPercentage)}%`
  );
  document.getElementById(`${id}-percent`).textContent = `${Math.round(commandCenterPercentage)}%`;
  document.getElementById(`${id}-center-label`).textContent = commandCenterLabel;

  const legend = document.getElementById(`${id}-legend`);
  legend.replaceChildren();
  for (const item of [
    { label: commandCenterLabel, count: commandCenterCount, percentage: commandCenterPercentage, color: "var(--green)" },
    { label: technicianLabel, count: technicianCount, percentage: technicianPercentage, color: "var(--amber)" }
  ]) {
    const row = document.createElement("div");
    row.className = "flex items-center justify-between gap-3 text-xs";
    const labelWrap = document.createElement("span");
    labelWrap.className = "flex min-w-0 items-center gap-2 text-[color:var(--ink-4)]";
    const swatch = document.createElement("span");
    swatch.className = "h-2.5 w-2.5 shrink-0 rounded-full";
    swatch.style.backgroundColor = item.color;
    const label = document.createElement("span");
    label.textContent = item.label;
    const value = document.createElement("span");
    value.className = "tabular shrink-0 font-semibold text-[color:var(--ink-3)]";
    value.textContent = `${Math.round(item.percentage)}% · ${item.count.toLocaleString("pt-BR")}`;
    labelWrap.append(swatch, label);
    row.append(labelWrap, value);
    legend.append(row);
  }
}

function escapeCsv(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function buildBacklogSummary(analysis, neDownCount = null) {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const time = `${String(now.getHours()).padStart(2, "0")}:00`;
  const reportType = analysis.reportType || "Não identificado";
  const formatCount = (count) => count.toLocaleString("pt-BR");
  // Backlog e Entrantes vêm calculados das planilhas (analyzeSelectedSheet).
  // Versão com os campos manuais de backlog.html, desativada:
  // const formatOptionalCount = (value) => value === "" ? "" : Number(value).toLocaleString("pt-BR");
  // const backlogValue = document.getElementById("backlog-input").value;
  // const backlogCount = backlogValue === "" ? null : Number(backlogValue);
  // const entrants = formatOptionalCount(document.getElementById("entrants-input").value);
  const { backlogCount, entrantsCount } = analysis;
  const analyzedCount = formatCount(backlogCount + analysis.cancelledCount + analysis.completedCount);
  const entrants = formatCount(entrantsCount);
  const backlog = formatCount(backlogCount);

  const lines = [
    `➡️ Parciais Backlog ${reportType}:`,
    "",
    `Análise de Limpeza de Fila FMMT ${reportType} - ${time}HS`,
    "",
    `✔️ Tickets Analisados: ${analyzedCount}`,
    `✅ Tickets Normalizados ${formatCount(analysis.completedCount)} - ${formatCount(analysis.commandCenterTotal)} (CCI) // ${formatCount(analysis.technicianQueueTotal)} (CAMPO)`,
    `🚫 Tickets Cancelados: ${formatCount(analysis.cancelledCount)}`,
    `⏸️ Tickets Pendenciados: ${formatCount(analysis.pendingCount)}`,
    `❌ Tickets em falha: ${backlog}`,
    `▶️ Entrantes: ${entrants}`,
    "",
    `Backlog no momento: ${backlog}`
  ];
  // Sem o TrocaIP não há contagem do Genesis, então a linha sai do parcial.
  if (neDownCount !== null) lines.push("", `SITES FORA COM FLAG 1: ${formatCount(neDownCount)}`);
  return lines.join("\n");
}

function copyTextFallback(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.append(textArea);
  textArea.select();
  const copied = document.execCommand("copy");
  textArea.remove();
  return copied;
}

// As imagens copiadas saem sempre no tema claro: lê as cores de um elemento com
// data-theme="light", que redefine a paleta mesmo com a página no escuro.
function readThemeColors(names) {
  const probe = document.createElement("div");
  probe.dataset.theme = "light";
  probe.hidden = true;
  document.body.append(probe);
  const style = getComputedStyle(probe);
  const colors = Object.fromEntries(names.map((name) => [name, style.getPropertyValue(`--${name}`).trim()]));
  probe.remove();
  return colors;
}

// Desenha o gráfico "Encerradas por grupo" num canvas (o html2canvas não renderiza conic-gradient).
function renderGroupShareImage(analysis) {
  const colors = readThemeColors(["surface", "line", "ink", "ink-3", "ink-4", "muted", "green", "amber", "track"]);
  const font = getComputedStyle(document.body).fontFamily;
  const width = 420;
  const height = 360;
  const scale = Math.max(2, window.devicePixelRatio || 1);
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d");
  context.scale(scale, scale);

  context.fillStyle = colors.surface;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = colors.line;
  context.strokeRect(0.5, 0.5, width - 1, height - 1);

  context.textBaseline = "alphabetic";
  context.fillStyle = colors.ink;
  context.font = `600 17px ${font}`;
  context.fillText("Encerradas por grupo", 24, 40);
  context.fillStyle = colors.muted;
  context.font = `12px ${font}`;
  context.fillText("Percentual no total de TSKs concluídas.", 24, 60);

  const total = analysis.commandCenterTotal + analysis.technicianQueueTotal;
  const groups = [
    { label: "Centralizado", count: analysis.commandCenterTotal, color: colors.green },
    { label: "Fila de técnicos", count: analysis.technicianQueueTotal, color: colors.amber }
  ].map((group) => ({ ...group, percentage: total ? (group.count / total) * 100 : 0 }));

  const centerX = width / 2;
  const centerY = 165;
  const outerRadius = 90;
  const innerRadius = outerRadius * 0.52;
  let angle = -Math.PI / 2;
  for (const group of total ? groups : [{ percentage: 100, color: colors.track }]) {
    const sweep = (group.percentage / 100) * Math.PI * 2;
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.arc(centerX, centerY, outerRadius, angle, angle + sweep);
    context.closePath();
    context.fillStyle = group.color;
    context.fill();
    angle += sweep;
  }
  context.beginPath();
  context.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
  context.fillStyle = colors.surface;
  context.fill();

  context.textAlign = "center";
  context.fillStyle = colors.ink;
  context.font = `600 26px ${font}`;
  context.fillText(`${Math.round(groups[0].percentage)}%`, centerX, centerY + 4);
  context.fillStyle = colors.muted;
  context.font = `10px ${font}`;
  context.fillText("Centralizado", centerX, centerY + 22);

  groups.forEach((group, index) => {
    const y = 296 + index * 28;
    context.beginPath();
    context.arc(30, y - 4, 5, 0, Math.PI * 2);
    context.fillStyle = group.color;
    context.fill();
    context.textAlign = "left";
    context.fillStyle = colors["ink-4"];
    context.font = `13px ${font}`;
    context.fillText(group.label, 44, y);
    context.textAlign = "right";
    context.fillStyle = colors["ink-3"];
    context.font = `600 13px ${font}`;
    context.fillText(`${Math.round(group.percentage)}% · ${group.count.toLocaleString("pt-BR")}`, width - 24, y);
  });

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar imagem"))), "image/png"));
}

function downloadBlob(blob, fileName) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Segue para a cópia pelo campo de texto.
  }
  if (!copyTextFallback(text)) throw new Error("A cópia não foi autorizada.");
}

// ===== TrocaIP / Genesis: NE IDs fora (Flag 1) no report =====
// Fluxo completo da consulta ao Genesis via TrocaIP.exe para o parcial do backlog:
//   1. GENESIS_NE_DOWN_URL / GENESIS_TIMEOUT_MS (topo do arquivo): endpoint local do TrocaIP.
//   2. fetchGenesisNeDownCount (abaixo): busca a contagem de NE IDs fora no Genesis.
//   3. isGenesisAccessBlocked / genesisUnavailableMessage: avisos quando a consulta falha.
//   4. copyBacklogSummary: junta a contagem ao texto e copia o parcial.
//   5. buildBacklogSummary: escreve a linha "SITES FORA COM FLAG 1" no report.
//   6. Fim do arquivo: consulta inicial ao abrir a página (pedido de acesso à rede local).
// Retorna null se o TrocaIP.exe não estiver rodando ou o Genesis não responder.
async function fetchGenesisNeDownCount() {
  try {
    const response = await fetch(GENESIS_NE_DOWN_URL, { cache: "no-store", signal: AbortSignal.timeout(GENESIS_TIMEOUT_MS) });
    if (!response.ok) return null;
    const { neFora } = await response.json();
    return Number.isInteger(neFora) ? neFora : null;
  } catch {
    return null;
  }
}

// No site publicado (https), o navegador só deixa falar com o TrocaIP (127.0.0.1) depois
// que o usuário permite o acesso à rede local; "denied" = bloqueado nas permissões do site.
async function isGenesisAccessBlocked() {
  try {
    return (await navigator.permissions.query({ name: "loopback-network" })).state === "denied";
  } catch {
    return false;
  }
}

async function genesisUnavailableMessage() {
  if (await isGenesisAccessBlocked()) {
    return "Parcial copiado, mas sem os sites fora com flag 1: o navegador bloqueou o acesso à rede local para este site. Clique no ícone à esquerda do endereço → Permissões do site → permita o acesso a dispositivos/rede local e recarregue a página.";
  }
  return "Parcial copiado, mas sem os sites fora com flag 1: não foi possível consultar o Genesis. Confira se o TrocaIP.exe está aberto (ícone TLP perto do relógio), a VPN conectada e, se o navegador perguntar, permita o acesso à rede local.";
}

// A cópia é pedida já no clique, com o texto como promessa: esperar o Genesis antes de
// copiar faz o navegador perder o gesto do usuário e bloquear a área de transferência.
async function copyTextWhenReady(textPromise) {
  try {
    if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
      const blobPromise = textPromise.then((text) => new Blob([text], { type: "text/plain" }));
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blobPromise })]);
      return;
    }
  } catch {
    // Segue para a cópia comum.
  }
  await copyText(await textPromise);
}

async function copyBacklogSummary() {
  if (!currentAnalysis) return;
  const analysis = currentAnalysis;
  const countPromise = fetchGenesisNeDownCount();
  try {
    await copyTextWhenReady(countPromise.then((count) => buildBacklogSummary(analysis, count)));
    const neDownCount = await countPromise;
    showFeedback(
      neDownCount === null
        ? await genesisUnavailableMessage()
        : `Parcial copiado para a área de transferência (sites fora com flag 1: ${neDownCount.toLocaleString("pt-BR")}).`,
      neDownCount === null ? "error" : "success"
    );
  } catch {
    showFeedback("Não foi possível copiar. Verifique a permissão de área de transferência do navegador.");
  }
}

// Copia só a imagem do gráfico, para colar no report depois do texto do parcial.
async function copyGroupShareImage() {
  if (!currentAnalysis) return;
  const imagePromise = renderGroupShareImage(currentAnalysis);
  try {
    if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") throw new Error("Clipboard indisponível");
    await navigator.clipboard.write([new ClipboardItem({ "image/png": imagePromise })]);
    showFeedback("Gráfico Encerradas por grupo copiado.", "success");
  } catch {
    try {
      downloadBlob(await imagePromise, "encerradas-por-grupo.png");
      showFeedback("O navegador não permite copiar a imagem; o gráfico foi baixado como PNG.", "success");
    } catch {
      showFeedback("Não foi possível gerar a imagem do gráfico.");
    }
  }
}

const BACKLOG_GROUP_LABELS = { all: "Todas", technician: "Fila técnica", commandCenter: "Centralizado" };

// Desenha o quadro "Encerradas, canceladas e pendenciamentos por estado" (grupo selecionado) num canvas.
function renderStatusByStateImage(analysis) {
  const colors = readThemeColors(["surface", "sunken", "line", "line-soft", "ink", "ink-4", "muted", "green", "orange"]);
  const font = getComputedStyle(document.body).fontFamily;
  const stateCounts = analysis.statusCountsByState[currentStateGroup];
  const sumOf = (key) => stateCounts.reduce((total, item) => total + item[key], 0);
  const rows = [...stateCounts, { location: "Total", completed: sumOf("completed"), cancelled: sumOf("cancelled"), pending: sumOf("pending"), isTotal: true }];
  const width = 440;
  const headerHeight = 96;
  const columnHeaderHeight = 34;
  const rowHeight = 34;
  const height = headerHeight + columnHeaderHeight + rows.length * rowHeight + 1;
  const scale = Math.max(2, window.devicePixelRatio || 1);
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d");
  context.scale(scale, scale);

  context.fillStyle = colors.surface;
  context.fillRect(0, 0, width, height);

  const now = new Date();
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  context.fillStyle = colors.ink;
  context.font = `600 17px ${font}`;
  context.fillText("Encerradas, canceladas e pendenciamentos", 22, 38);
  context.fillStyle = colors.muted;
  context.font = `12px ${font}`;
  context.fillText(`${now.toLocaleDateString("pt-BR")} ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`, 22, 60);
  context.fillText(`Por estado do CM · ${BACKLOG_GROUP_LABELS[currentStateGroup]}`, 22, 78);

  const columns = [
    { label: "ESTADO", x: 22, align: "left" },
    { key: "completed", label: "ENCERR.", x: width - 162, align: "right", color: colors.green },
    { key: "cancelled", label: "CANC.", x: width - 92, align: "right", color: colors.orange },
    { key: "pending", label: "PEND.", x: width - 22, align: "right", color: colors.orange }
  ];
  let y = headerHeight;
  context.fillStyle = colors.sunken;
  context.fillRect(0, y, width, columnHeaderHeight);
  context.fillStyle = colors.muted;
  context.font = `600 11px ${font}`;
  for (const column of columns) {
    context.textAlign = column.align;
    context.fillText(column.label, column.x, y + 22);
  }
  y += columnHeaderHeight;

  for (const row of rows) {
    if (row.isTotal) {
      context.fillStyle = colors.sunken;
      context.fillRect(0, y, width, rowHeight);
      context.fillStyle = colors.line;
    } else {
      context.fillStyle = colors["line-soft"];
    }
    context.fillRect(0, y, width, 1);
    const baseline = y + 22;
    context.textAlign = "left";
    context.fillStyle = row.isTotal ? colors.ink : colors["ink-4"];
    context.font = `${row.isTotal ? "600 " : ""}13px ${font}`;
    context.fillText(row.location, 22, baseline);
    context.font = `600 13px ${font}`;
    for (const column of columns.slice(1)) {
      context.textAlign = "right";
      context.fillStyle = column.color;
      context.fillText(row[column.key].toLocaleString("pt-BR"), column.x, baseline);
    }
    y += rowHeight;
  }
  context.strokeStyle = colors.line;
  context.strokeRect(0.5, 0.5, width - 1, height - 1);

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar imagem"))), "image/png"));
}

// A cópia é pedida já no clique, com a imagem como promessa, para o navegador não perder o gesto do usuário.
async function copyStatusByStateImage() {
  if (!currentAnalysis) return;
  if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") {
    showFeedback("Este navegador não permite copiar imagens para a área de transferência.");
    return;
  }
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": renderStatusByStateImage(currentAnalysis) })]);
    showFeedback("Parcial de encerradas, canceladas e pendenciamentos copiado como imagem. Cole com Ctrl+V.", "success");
  } catch {
    showFeedback("Não foi possível copiar a imagem. Verifique a permissão de área de transferência do navegador.");
  }
}

// Desenha o quadro "Backlog por estado" (grupo selecionado) num canvas, para colar no report.
function renderBacklogByStateImage(analysis) {
  const colors = readThemeColors(["surface", "sunken", "line", "line-soft", "ink", "ink-3", "ink-4", "muted"]);
  const font = getComputedStyle(document.body).fontFamily;
  const stateCounts = analysis.backlogCountsByState[currentBacklogGroup];
  const sumOf = (key) => stateCounts.reduce((total, item) => total + item[key], 0);
  const rows = [...stateCounts, { location: "Total", total: sumOf("total"), isTotal: true }];
  const width = 360;
  const headerHeight = 96;
  const columnHeaderHeight = 34;
  const rowHeight = 34;
  const height = headerHeight + columnHeaderHeight + rows.length * rowHeight + 1;
  const scale = Math.max(2, window.devicePixelRatio || 1);
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d");
  context.scale(scale, scale);

  context.fillStyle = colors.surface;
  context.fillRect(0, 0, width, height);

  const now = new Date();
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  context.fillStyle = colors.ink;
  context.font = `600 17px ${font}`;
  context.fillText("Backlog por estado", 22, 38);
  context.fillStyle = colors.muted;
  context.font = `12px ${font}`;
  context.fillText(`${now.toLocaleDateString("pt-BR")} ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`, 22, 60);
  context.fillText("Agendadas (Iniciado / Não iniciado) + não agendadas.", 22, 78);

  const columns = [
    { label: "ESTADO", x: 22, align: "left" },
    { key: "total", label: "TOTAL", x: width - 22, align: "right" }
  ];
  let y = headerHeight;
  context.fillStyle = colors.sunken;
  context.fillRect(0, y, width, columnHeaderHeight);
  context.fillStyle = colors.muted;
  context.font = `600 11px ${font}`;
  for (const column of columns) {
    context.textAlign = column.align;
    context.fillText(column.label, column.x, y + 22);
  }
  y += columnHeaderHeight;

  for (const row of rows) {
    if (row.isTotal) {
      context.fillStyle = colors.sunken;
      context.fillRect(0, y, width, rowHeight);
      context.fillStyle = colors.line;
    } else {
      context.fillStyle = colors["line-soft"];
    }
    context.fillRect(0, y, width, 1);
    const baseline = y + 22;
    context.textAlign = "left";
    context.fillStyle = row.isTotal ? colors.ink : colors["ink-4"];
    context.font = `${row.isTotal ? "600 " : ""}13px ${font}`;
    context.fillText(row.location, 22, baseline);
    context.font = `600 13px ${font}`;
    for (const column of columns.slice(1)) {
      context.textAlign = "right";
      context.fillStyle = colors.ink;
      context.fillText(row[column.key].toLocaleString("pt-BR"), column.x, baseline);
    }
    y += rowHeight;
  }
  context.strokeStyle = colors.line;
  context.strokeRect(0.5, 0.5, width - 1, height - 1);

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar imagem"))), "image/png"));
}

async function copyBacklogByStateImage() {
  if (!currentAnalysis) return;
  const imagePromise = renderBacklogByStateImage(currentAnalysis);
  try {
    if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") throw new Error("Clipboard indisponível");
    await navigator.clipboard.write([new ClipboardItem({ "image/png": imagePromise })]);
    showFeedback("Parcial do Backlog por estado copiado como imagem.", "success");
  } catch {
    try {
      downloadBlob(await imagePromise, "backlog-por-estado.png");
      showFeedback("O navegador não permite copiar a imagem; o Backlog por estado foi baixado como PNG.", "success");
    } catch {
      showFeedback("Não foi possível gerar a imagem do Backlog por estado.");
    }
  }
}

// Aging das TSKs em backlog: dias desde a Criação do NTT (coluna AS) até agora, nas mesmas
// faixas do report do Genesis (dias < maxDays, nesta ordem).
const BACKLOG_AGING_BUCKETS = [
  { label: "<1d", maxDays: 1 },
  { label: "Entre 1d e 3d", maxDays: 3 },
  { label: "Entre 3d e 5d", maxDays: 5 },
  { label: "Entre 5d e 10d", maxDays: 10 },
  { label: ">10d", maxDays: Infinity }
];
const BACKLOG_AGING_LABELS = BACKLOG_AGING_BUCKETS.map(({ label }) => label);
const BACKLOG_AGING_TONES = {
  "<1d": "text-[color:var(--ink-3)]",
  "Entre 1d e 3d": "text-[color:var(--ink-3)]",
  "Entre 3d e 5d": "text-[color:var(--amber)]",
  "Entre 5d e 10d": "text-[color:var(--orange)]",
  ">10d": "text-[color:var(--red)]"
};
// "Parada há mais de 1 dia": a partir de 24 h desde a Criação do NTT.
const BACKLOG_STALE_DAYS = 1;
// Prioridade da coluna GI; vazia (ou fora de P1 a P5) conta como "Sem prioridade".
const BACKLOG_PRIORITIES = ["P1", "P2", "P3", "P4", "P5", "Sem prioridade"];
function agingPriorityOf(ticket) {
  const priority = ticket.priority.toUpperCase();
  return BACKLOG_PRIORITIES.includes(priority) ? priority : "Sem prioridade";
}
// Prioridade (coluna GI): P1 e P2 em destaque na lista.
const BACKLOG_PRIORITY_TONES = { P1: "text-[color:var(--red)]", P2: "text-[color:var(--orange)]" };

// Aceita "17/11/2026 08:00:00", "17/11/2026 08:00" e "17/11/26" (sem hora vale 00:00).
function parseNttCreated(value) {
  const match = String(value ?? "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (!match) return null;
  const year = Number(match[3]) < 100 ? 2000 + Number(match[3]) : Number(match[3]);
  const date = new Date(year, Number(match[2]) - 1, Number(match[1]), Number(match[4] || 0), Number(match[5] || 0), Number(match[6] || 0));
  return Number.isNaN(date.getTime()) ? null : date;
}

// "3d 4h" / "18h": tempo parado, para a lista e a planilha.
function formatStaleTime(days) {
  const hours = Math.floor(days * 24);
  return hours >= 24 ? `${Math.floor(hours / 24)}d ${hours % 24}h` : `${hours}h`;
}

// Desenha o quadro de aging (visão, filtros e estados da tela) num canvas, para colar no report.
function renderBacklogAgingImage(analysis) {
  const colors = readThemeColors(["surface", "sunken", "line", "line-soft", "ink", "ink-3", "ink-4", "muted", "faint", "amber", "orange", "red"]);
  const toneColors = { "<1d": colors["ink-3"], "Entre 1d e 3d": colors["ink-3"], "Entre 3d e 5d": colors.amber, "Entre 5d e 10d": colors.orange, ">10d": colors.red };
  const font = getComputedStyle(document.body).fontFamily;
  const aging = buildBacklogAging(analysis);
  const columns = agingColumns();
  const rows = [...aging.rows.map(([location, counts]) => ({ location, counts })), { location: "Total", counts: aging.total, isTotal: true }];
  const fmt = (value) => value.toLocaleString("pt-BR");
  const view = { all: "Todas", tneOne: "TNE 1", tneTwo: "TNE 2" }[currentAgingGroup];
  const filters = [view];
  if (agingStaleOnly) filters.push("Acima de 1 dia");
  if (agingHide2G) filters.push("Sem 2G");
  if (agingByAnf) filters.push("Por ANF");
  if (currentAgingPriorities.size) filters.push(BACKLOG_PRIORITIES.filter((priority) => currentAgingPriorities.has(priority)).join(", "));
  const percent = aging.tickets.length ? Math.round((aging.stale.length / aging.tickets.length) * 100) : 0;

  const stateWidth = 190;
  const valueWidth = 104;
  const width = stateWidth + (columns.length + 1) * valueWidth + 22;
  const headerHeight = 124;
  const columnHeaderHeight = 34;
  const rowHeight = 34;
  const height = headerHeight + columnHeaderHeight + rows.length * rowHeight + 1;
  const scale = Math.max(2, window.devicePixelRatio || 1);
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d");
  context.scale(scale, scale);
  context.fillStyle = colors.surface;
  context.fillRect(0, 0, width, height);

  const now = new Date();
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  context.fillStyle = colors.ink;
  context.font = `600 17px ${font}`;
  context.fillText(`${IS_B2B_PAGE ? "Aging dos chamados B2B" : "Aging das TSKs em backlog"} · ${view}`, 22, 36);
  context.fillStyle = colors.muted;
  context.font = `12px ${font}`;
  context.fillText(`${now.toLocaleDateString("pt-BR")} ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} · ${filters.join(" · ")}`, 22, 58);
  context.fillStyle = colors.red;
  context.font = `600 24px ${font}`;
  const staleText = fmt(aging.stale.length);
  context.fillText(staleText, 22, 96);
  const staleWidth = context.measureText(staleText).width;
  context.fillStyle = colors["ink-3"];
  context.font = `13px ${font}`;
  context.fillText(`TSKs paradas há mais de 1 dia, de ${fmt(aging.tickets.length)} em backlog (${percent}%).`, 22 + staleWidth + 8, 96);

  let y = headerHeight;
  context.fillStyle = colors.sunken;
  context.fillRect(0, y, width, columnHeaderHeight);
  context.fillStyle = colors.muted;
  context.font = `600 11px ${font}`;
  context.fillText(agingKeyName().toUpperCase(), 22, y + 22);
  context.textAlign = "right";
  [...columns, "Total"].forEach((label, index) => context.fillText(label.toUpperCase(), stateWidth + (index + 1) * valueWidth, y + 22));
  y += columnHeaderHeight;

  for (const row of rows) {
    if (row.isTotal) {
      context.fillStyle = colors.sunken;
      context.fillRect(0, y, width, rowHeight);
      context.fillStyle = colors.line;
    } else {
      context.fillStyle = colors["line-soft"];
    }
    context.fillRect(0, y, width, 1);
    const baseline = y + 22;
    context.textAlign = "left";
    context.fillStyle = row.isTotal ? colors.ink : colors["ink-4"];
    context.font = `${row.isTotal ? "600 " : ""}13px ${font}`;
    context.fillText(row.location, 22, baseline);
    context.textAlign = "right";
    columns.forEach((column, index) => {
      const count = row.counts[column];
      context.fillStyle = count ? toneColors[column] : colors.faint;
      context.font = `${count ? "600 " : ""}13px ${font}`;
      context.fillText(count ? fmt(count) : "–", stateWidth + (index + 1) * valueWidth, baseline);
    });
    context.fillStyle = colors.ink;
    context.font = `600 13px ${font}`;
    context.fillText(fmt(row.counts.total), stateWidth + (columns.length + 1) * valueWidth, baseline);
    y += rowHeight;
  }
  context.strokeStyle = colors.line;
  context.strokeRect(0.5, 0.5, width - 1, height - 1);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar imagem"))), "image/png"));
}

async function copyBacklogAgingImage() {
  if (!currentAnalysis) return;
  const imagePromise = renderBacklogAgingImage(currentAnalysis);
  try {
    if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") throw new Error("Clipboard indisponível");
    await navigator.clipboard.write([new ClipboardItem({ "image/png": imagePromise })]);
    showFeedback("Report do aging copiado como imagem.", "success");
  } catch {
    try {
      downloadBlob(await imagePromise, IS_B2B_PAGE ? "aging-b2b.png" : "aging-backlog.png");
      showFeedback("O navegador não permite copiar a imagem; o report do aging foi baixado como PNG.", "success");
    } catch {
      showFeedback("Não foi possível gerar a imagem do report do aging.");
    }
  }
}

// Visão do aging: Todas, TNE 1 (AL, BA, PI, SE) ou TNE 2 (CE, PB, PE, RN), pelo estado do CM.
const AGING_GROUP_LOCATIONS = { tneOne: TNE_ONE_TECHNICIAN_LOCATIONS, tneTwo: TNE_TWO_TECHNICIAN_LOCATIONS };
function matchesAgingGroup(ticket) {
  return currentAgingGroup === "all" || AGING_GROUP_LOCATIONS[currentAgingGroup].has(ticket.location);
}

// Estado × aging do grupo escolhido, mais a lista das TSKs (todas e só as paradas há mais de 1 dia).
function buildBacklogAging(analysis, now = new Date()) {
  const tickets = analysis.backlogTickets
    .filter((ticket) => !IS_B2B_PAGE || isB2BCreator(ticket.creatorGroup))
    .filter((ticket) => matchesAgingGroup(ticket))
    .filter((ticket) => !currentAgingPriorities.size || currentAgingPriorities.has(agingPriorityOf(ticket)))
    .filter((ticket) => !agingHide2G || !isGenesis2G(ticket))
    .map((ticket) => {
      const created = parseNttCreated(ticket.createdAt);
      const days = created ? Math.max(0, (now - created) / 86400000) : null;
      return { ...ticket, days, aging: days === null ? "" : BACKLOG_AGING_BUCKETS.find((bucket) => days < bucket.maxDays).label };
    });
  const emptyCounts = () => ({ ...Object.fromEntries(BACKLOG_AGING_LABELS.map((label) => [label, 0])), total: 0 });
  const byLocation = new Map();
  const total = emptyCounts();
  // Com "Só mais de 1 dia", o quadro conta só as TSKs paradas há mais de 1 dia.
  const columns = agingColumns();
  for (const ticket of tickets) {
    if (!ticket.aging || !columns.includes(ticket.aging)) continue;
    const key = agingKeyOf(ticket);
    if (!byLocation.has(key)) byLocation.set(key, emptyCounts());
    for (const counts of [byLocation.get(key), total]) {
      counts[ticket.aging] += 1;
      counts.total += 1;
    }
  }
  const rows = [...byLocation].sort(([left], [right]) => agingKeyOrder(left, right));
  const sorted = [...tickets].sort((left, right) => (right.days ?? -1) - (left.days ?? -1));
  const stale = sorted.filter((ticket) => ticket.days !== null && ticket.days >= BACKLOG_STALE_DAYS);
  return { now, tickets, sorted, rows, total, stale, noDate: tickets.filter((ticket) => !ticket.aging).length };
}

// Faixas exibidas no quadro: sem "<1d" quando o botão "Só mais de 1 dia" está ligado.
function agingColumns() {
  return agingStaleOnly ? BACKLOG_AGING_BUCKETS.filter(({ maxDays }) => maxDays > BACKLOG_STALE_DAYS).map(({ label }) => label) : BACKLOG_AGING_LABELS;
}

function renderBacklogAging(analysis) {
  for (const button of document.querySelectorAll("[data-aging-group]")) {
    button.setAttribute("aria-pressed", String(button.dataset.agingGroup === currentAgingGroup));
  }
  const aging = buildBacklogAging(analysis);
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const fmt = (value) => value.toLocaleString("pt-BR");
  const percent = aging.tickets.length ? Math.round((aging.stale.length / aging.tickets.length) * 100) : 0;
  document.getElementById("aging-stale-count").textContent = fmt(aging.stale.length);
  document.getElementById("aging-summary").textContent =
    `TSKs paradas há mais de 1 dia, de ${fmt(aging.tickets.length)} em backlog (${percent}%).`;
  const noDate = document.getElementById("aging-no-date");
  noDate.textContent = `${fmt(aging.noDate)} TSKs sem Criação do NTT ficaram fora do aging.`;
  noDate.classList.toggle("hidden", !aging.noDate);

  const headRow = make("tr");
  headRow.append(make("th", "px-5 py-2.5 font-semibold", agingKeyName()));
  const columns = agingColumns();
  for (const label of [...columns, "Total"]) headRow.append(make("th", "whitespace-nowrap px-3 py-2.5 text-right font-semibold", label));
  document.getElementById("aging-pivot-head").replaceChildren(headRow);
  const buildRow = (label, counts, isTotal = false) => {
    const selected = !isTotal && currentAgingStates.has(label);
    const row = make("tr", isTotal ? "" : `cursor-pointer select-none transition ${selected ? "bg-[color:var(--green-soft)]" : "hover:bg-[color:var(--hover)]"}`);
    if (!isTotal) {
      row.dataset.agingState = label;
      row.tabIndex = 0;
      row.setAttribute("aria-selected", String(selected));
      row.title = agingByAnf ? "Clique para ver as TSKs desta ANF; Ctrl + clique para juntar mais de uma ANF"
        : "Clique para ver as TSKs paradas deste estado; Ctrl + clique para juntar mais de um estado";
    }
    const labelCell = make(isTotal ? "th" : "td", `px-5 py-2.5 ${isTotal || selected ? "font-semibold text-[color:var(--ink)]" : "text-[color:var(--ink-4)]"}`, label);
    if (selected) labelCell.style.boxShadow = "inset 3px 0 0 var(--green)";
    if (isTotal) labelCell.scope = "row";
    row.append(labelCell);
    for (const column of columns) {
      const count = counts[column];
      row.append(make("td", `tabular px-3 py-2.5 text-right ${count ? `font-semibold ${BACKLOG_AGING_TONES[column]}` : "text-[color:var(--faint)]"}`, count ? fmt(count) : "–"));
    }
    row.append(make("td", "tabular px-3 py-2.5 text-right font-semibold text-[color:var(--ink)]", fmt(counts.total)));
    return row;
  };
  const pivotRows = document.getElementById("aging-pivot-rows");
  const pivotFoot = document.getElementById("aging-pivot-foot");
  if (!aging.rows.length) {
    const row = make("tr");
    const cell = make("td", "px-5 py-6 text-center text-sm text-[color:var(--muted)]", "Nenhuma TSK em backlog com data de criação neste grupo.");
    cell.colSpan = columns.length + 2;
    row.append(cell);
    pivotRows.replaceChildren(row);
    pivotFoot.replaceChildren();
  } else {
    pivotRows.replaceChildren(...aging.rows.map(([location, counts]) => buildRow(location, counts)));
    pivotFoot.replaceChildren(buildRow("Total", aging.total, true));
  }

  // Lista: todo o backlog ou, com o botão "Só mais de 1 dia", só as paradas há mais de 1 dia.
  const listTickets = agingStaleOnly ? aging.stale : aging.sorted;
  const staleOnlyButton = document.getElementById("aging-stale-only-button");
  staleOnlyButton.setAttribute("aria-pressed", String(agingStaleOnly));
  document.getElementById("aging-hide-2g-button").setAttribute("aria-pressed", String(agingHide2G));
  document.getElementById("aging-anf-button")?.setAttribute("aria-pressed", String(agingByAnf));
  const info2G = document.getElementById("aging-2g-info");
  if (agingHide2G) {
    const removed = analysis.backlogTickets
      .filter((ticket) => !IS_B2B_PAGE || isB2BCreator(ticket.creatorGroup))
      .filter((ticket) => matchesAgingGroup(ticket))
      .filter((ticket) => !currentAgingPriorities.size || currentAgingPriorities.has(agingPriorityOf(ticket)))
      .filter(isGenesis2G).length;
    const genesisText = genesisBase ? `; sem tipo, base Genesis ${genesisBase.fileName}` : "";
    info2G.textContent = `Sem 2G: ${fmt(removed)} TSKs 2G retiradas (Tipo de NE BTS, BSC ou M-MGW${genesisText}).`;
  }
  info2G.classList.toggle("hidden", !agingHide2G);
  for (const button of document.querySelectorAll("[data-aging-priority]")) {
    button.setAttribute("aria-pressed", String(currentAgingPriorities.has(button.dataset.agingPriority)));
  }
  document.getElementById("aging-list-title").textContent = agingStaleOnly ? "Paradas há mais de 1 dia" : "Todo o backlog";

  // Filtro por estado: opções com os estados que têm TSK na lista; vários estados escolhidos
  // (Ctrl + clique no quadro) aparecem numa opção só.
  const staleByLocation = new Map();
  for (const ticket of listTickets) staleByLocation.set(agingKeyOf(ticket), (staleByLocation.get(agingKeyOf(ticket)) || 0) + 1);
  const byOrder = agingKeyOrder;
  const selectedStates = [...currentAgingStates].sort(byOrder);
  const stateFilter = document.getElementById("aging-state-filter");
  const option = (value, text) => {
    const node = make("option", "", text);
    node.value = value;
    return node;
  };
  const optionLocations = [...new Set([...staleByLocation.keys(), ...(selectedStates.length === 1 ? selectedStates : [])])].sort(byOrder);
  stateFilter.replaceChildren(
    option("", `${agingByAnf ? "Todas as ANFs" : "Todos os estados"} (${fmt(listTickets.length)})`),
    ...(selectedStates.length > 1 ? [option("__multi__", `${selectedStates.length} ${agingByAnf ? "ANFs" : "estados"}: ${selectedStates.join(", ")}`)] : []),
    ...optionLocations.map((location) => option(location, `${location} (${fmt(staleByLocation.get(location) || 0)})`))
  );
  stateFilter.value = selectedStates.length > 1 ? "__multi__" : (selectedStates[0] || "");
  const stateFilterLabel = document.getElementById("aging-state-filter-label");
  if (stateFilterLabel) stateFilterLabel.textContent = agingKeyName();
  const listKeyHead = document.getElementById("aging-list-key-head");
  if (listKeyHead) listKeyHead.textContent = agingKeyName();
  const byState = sortAgingList(listTickets.filter((ticket) => !currentAgingStates.size || currentAgingStates.has(agingKeyOf(ticket))));
  // Sai da seleção a falha que não tem TSK com os filtros atuais; com o quadro "Falhas" fechado, saem todas.
  const listedFailures = new Set(agingShowFailures ? byState.map(agingFailureOf) : []);
  currentAgingFailures = new Set([...currentAgingFailures].filter((failure) => listedFailures.has(failure)));
  const stale = byState.filter(matchesAgingFailures);
  document.getElementById("aging-sort").value = currentAgingSort;
  const orderText = { cm: "ordenadas por CM", failure: "agrupadas por tipo de falha" }[currentAgingSort] || "da mais antiga para a mais recente";
  const selectedPriorities = BACKLOG_PRIORITIES.filter((priority) => currentAgingPriorities.has(priority));
  const scope = [
    selectedStates.length ? `em ${selectedStates.join(", ")}` : "",
    selectedPriorities.length ? `com ${selectedPriorities.join(", ")}` : ""
  ].filter(Boolean).join(" ");
  const listScope = [scope, agingFailuresText()].filter(Boolean).join(" ");
  document.getElementById("aging-stale-description").textContent = listScope
    ? `${fmt(stale.length)} TSKs ${listScope}, ${orderText}.${currentAgingFailures.size > 1 ? " Ctrl/Cmd + clique tira uma falha da seleção." : currentAgingFailures.size ? " Clique de novo na falha para ver todas." : ""}`
    : `${orderText.charAt(0).toUpperCase()}${orderText.slice(1)}. Clique ${agingByAnf ? "numa ANF" : "num estado"} do quadro para filtrar (Ctrl + clique para mais de ${agingByAnf ? "uma" : "um"}).`;

  renderAgingFailures(byState, scope, make, fmt);

  const staleRows = document.getElementById("aging-stale-rows");
  if (!stale.length) {
    const row = make("tr");
    const what = agingStaleOnly ? "Nenhuma TSK parada há mais de 1 dia" : "Nenhuma TSK em backlog";
    const cell = make("td", "px-5 py-6 text-center text-sm text-[color:var(--muted)]", listScope ? `${what} ${listScope}.` : `${what} neste grupo.`);
    cell.colSpan = 12;
    row.append(cell);
    staleRows.replaceChildren(row);
    return;
  }
  // Tabela de largura fixa (sem rolagem lateral): texto longo é cortado com reticências e
  // aparece inteiro ao passar o mouse.
  const textCell = (text, className, title = text) => {
    const cell = make("td", `truncate px-3 py-2.5 ${className}`, text || "–");
    if (title) cell.title = title;
    return cell;
  };
  staleRows.replaceChildren(...stale.map((ticket) => {
    const row = make("tr", "hover:bg-[color:var(--hover)]");
    const priority = ticket.priority.toUpperCase();
    row.append(
      textCell(ticket.tsk, "font-semibold text-[color:var(--ink)] sm:pl-5"),
      textCell(ticket.site, "text-[color:var(--ink-2)]"),
      textCell(ticket.endId, "text-[color:var(--ink-2)]"),
      textCell(agingKeyOf(ticket), "text-[color:var(--ink-4)]", agingByAnf ? `${ticket.anf} · ${ticket.location}` : ticket.location),
      textCell(ticket.cm, "text-[color:var(--ink-4)]", [ticket.cm, ticket.bucket].filter(Boolean).join(" · ")),
      textCell(ticket.failureType, "text-[color:var(--ink-2)]"),
      textCell(ticket.status, "hidden text-[color:var(--ink-4)] lg:table-cell"),
      textCell(priority, `font-semibold ${BACKLOG_PRIORITY_TONES[priority] || "text-[color:var(--ink-3)]"}`),
      textCell(ticket.source === "Não agendadas" ? "Não agend." : ticket.source, "hidden text-[color:var(--ink-4)] lg:table-cell", ticket.source),
      textCell(ticket.createdAt.replace(/^(\d{1,2}\/\d{1,2})\/\d{2,4}\s+(\d{1,2}:\d{2}).*$/, "$1 $2"), "tabular hidden text-[color:var(--ink-4)] md:table-cell", ticket.createdAt),
      textCell(ticket.days === null ? "" : formatStaleTime(ticket.days), "tabular text-right font-semibold text-[color:var(--ink)]", ""),
      textCell(ticket.aging || "Sem data", `font-semibold sm:pr-5 ${BACKLOG_AGING_TONES[ticket.aging] || "text-[color:var(--muted)]"}`)
    );
    return row;
  }));
}

// Último quadro Falhas desenhado na tela (linhas, total e descrição), para o "Copiar parcial".
let lastAgingFailures = null;

// Desenha o quadro "Falhas" (todas as linhas, sem a rolagem da tela) num canvas, para colar no report.
function renderAgingFailuresImage({ rows, total, description }) {
  const colors = readThemeColors(["surface", "sunken", "line", "line-soft", "ink", "ink-2", "muted", "green-solid"]);
  const font = getComputedStyle(document.body).fontFamily;
  const fmt = (value) => value.toLocaleString("pt-BR");
  const width = 640;
  const nameWidth = 230;
  const countX = width - 22;
  const barX = 22 + nameWidth;
  const barMax = countX - 70 - barX;
  const headerHeight = 84;
  const columnHeaderHeight = 34;
  const rowHeight = 32;
  const allRows = [...rows.map(([failure, count]) => ({ failure, count })), { failure: "Total Geral", count: total, isTotal: true }];
  const height = headerHeight + columnHeaderHeight + allRows.length * rowHeight + 1;
  const scale = Math.max(2, window.devicePixelRatio || 1);
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d");
  context.scale(scale, scale);
  context.fillStyle = colors.surface;
  context.fillRect(0, 0, width, height);

  const now = new Date();
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  context.fillStyle = colors.ink;
  context.font = `600 17px ${font}`;
  context.fillText("Falhas", 22, 36);
  context.fillStyle = colors.muted;
  context.font = `12px ${font}`;
  context.fillText(`${now.toLocaleDateString("pt-BR")} ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`, 22, 56);
  context.fillText(description.replace(/ \(coluna Tipo da Falha\), da maior contagem para a menor\.$/, "."), 22, 72);

  let y = headerHeight;
  context.fillStyle = colors.sunken;
  context.fillRect(0, y, width, columnHeaderHeight);
  context.fillStyle = colors.muted;
  context.font = `600 11px ${font}`;
  context.fillText("FALHAS", 22, y + 22);
  context.textAlign = "right";
  context.fillText("CONTAGEM DE NÚMERO", countX, y + 22);
  y += columnHeaderHeight;

  const max = rows[0]?.[1] || 1;
  const fitText = (text, maxWidth) => {
    if (context.measureText(text).width <= maxWidth) return text;
    let cut = text;
    while (cut.length && context.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
    return `${cut}…`;
  };
  for (const row of allRows) {
    if (row.isTotal) {
      context.fillStyle = colors.sunken;
      context.fillRect(0, y, width, rowHeight);
      context.fillStyle = colors.line;
    } else {
      context.fillStyle = colors["line-soft"];
    }
    context.fillRect(0, y, width, 1);
    const baseline = y + 21;
    context.textAlign = "left";
    context.fillStyle = row.isTotal ? colors.ink : row.failure === AGING_NO_FAILURE ? colors.muted : colors["ink-2"];
    context.font = `${row.isTotal ? "600 " : ""}13px ${font}`;
    context.fillText(fitText(row.failure, nameWidth - 12), 22, baseline);
    if (!row.isTotal) {
      context.globalAlpha = 0.7;
      context.fillStyle = colors["green-solid"];
      context.fillRect(barX, y + 12, Math.max(barMax * 0.02, Math.round((row.count / max) * barMax)), 8);
      context.globalAlpha = 1;
    }
    context.textAlign = "right";
    context.fillStyle = colors.ink;
    context.font = `600 13px ${font}`;
    context.fillText(fmt(row.count), countX, baseline);
    y += rowHeight;
  }
  context.strokeStyle = colors.line;
  context.strokeRect(0.5, 0.5, width - 1, height - 1);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar imagem"))), "image/png"));
}

async function copyAgingFailuresImage() {
  if (!lastAgingFailures?.rows.length) {
    showFeedback("Não há falhas na lista para copiar.", "warning");
    return;
  }
  const imagePromise = renderAgingFailuresImage(lastAgingFailures);
  try {
    if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") throw new Error("Clipboard indisponível");
    await navigator.clipboard.write([new ClipboardItem({ "image/png": imagePromise })]);
    showFeedback("Parcial de falhas copiado como imagem.", "success");
  } catch {
    try {
      downloadBlob(await imagePromise, "falhas-backlog.png");
      showFeedback("O navegador não permite copiar a imagem; o quadro de falhas foi baixado como PNG.", "success");
    } catch {
      showFeedback("Não foi possível gerar a imagem do quadro de falhas.");
    }
  }
}

// Quadro "Falhas" (botão Falhas): as TSKs da lista, com os mesmos filtros, por tipo de falha.
function renderAgingFailures(tickets, scope, make, fmt) {
  document.getElementById("aging-failures-button").setAttribute("aria-pressed", String(agingShowFailures));
  document.getElementById("aging-failures-panel").classList.toggle("hidden", !agingShowFailures);
  if (!agingShowFailures) return;
  const rows = agingFailureRows(tickets);
  const what = agingStaleOnly ? "TSKs paradas há mais de 1 dia" : "TSKs do backlog";
  const description = `${fmt(tickets.length)} ${what}${scope ? ` ${scope}` : ""} por tipo de falha (coluna Tipo da Falha), da maior contagem para a menor.`;
  document.getElementById("aging-failures-description").textContent = `${description} Clique numa falha para ver as TSKs dela na lista abaixo (Ctrl/Cmd + clique para mais de uma).`;
  lastAgingFailures = { rows, total: tickets.length, description };
  const body = document.getElementById("aging-failures-rows");
  const foot = document.getElementById("aging-failures-foot");
  if (!rows.length) {
    const row = make("tr");
    const cell = make("td", "px-5 py-6 text-center text-sm text-[color:var(--muted)]", "Nenhuma TSK na lista.");
    cell.colSpan = 3;
    row.append(cell);
    body.replaceChildren(row);
    foot.replaceChildren();
    return;
  }
  const max = rows[0][1] || 1;
  body.replaceChildren(...rows.map(([failure, count]) => {
    const selected = currentAgingFailures.has(failure);
    const row = make("tr", `cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color:var(--ring)] ${selected ? "bg-[color:var(--green-soft)]" : "hover:bg-[color:var(--hover)]"}`);
    row.dataset.agingFailure = failure;
    row.tabIndex = 0;
    row.setAttribute("aria-pressed", String(selected));
    const name = make("td", `truncate px-3 py-2 sm:pl-5 ${selected ? "font-semibold text-[color:var(--green)]" : failure === AGING_NO_FAILURE ? "text-[color:var(--muted)]" : "text-[color:var(--ink-2)]"}`, failure);
    name.title = `${failure} — clique para ver as TSKs desta falha; Ctrl/Cmd + clique para juntar mais de uma`;
    const barCell = make("td", "px-3 py-2");
    const bar = make("div", "h-2 rounded-sm bg-[color:var(--green-solid)] opacity-70");
    bar.style.width = `${Math.max(2, Math.round((count / max) * 100))}%`;
    barCell.append(bar);
    row.append(name, barCell, make("td", "tabular px-3 py-2 text-right font-semibold text-[color:var(--ink)] sm:pr-5", fmt(count)));
    return row;
  }));
  const total = make("tr");
  const label = make("th", "px-3 py-2.5 text-[color:var(--ink)] sm:pl-5", "Total Geral");
  label.scope = "row";
  total.append(label, make("td", ""), make("td", "tabular px-3 py-2.5 text-right text-[color:var(--ink)] sm:pr-5", fmt(tickets.length)));
  foot.replaceChildren(total);
}

// Planilha do aging (grupo selecionado): aba "Aging por estado" e aba com a lista exibida
// (todo o backlog ou só as paradas há mais de 1 dia, conforme o botão).
// TSKs que as exportações do aging levam: as da lista na tela (mesmos filtros e ordem).
function agingExportData() {
  if (!currentAnalysis) return null;
  if (!window.XLSX?.utils?.book_new || !window.XLSX?.utils?.aoa_to_sheet || !window.XLSX?.writeFile) {
    showFeedback("Não foi possível criar a planilha Excel. Verifique sua conexão e recarregue a página.");
    return null;
  }
  const aging = buildBacklogAging(currentAnalysis);
  if (!aging.tickets.length) {
    showFeedback("Não há chamados em backlog neste grupo para exportar.", "warning");
    return null;
  }
  const listed = (agingStaleOnly ? aging.stale : aging.sorted)
    .filter((ticket) => !currentAgingStates.size || currentAgingStates.has(agingKeyOf(ticket)))
    // Falhas escolhidas no quadro "Falhas": a planilha leva só as TSKs delas, como a lista na tela.
    .filter(matchesAgingFailures);
  return { aging, listed };
}

// Aba "Falhas": contagem das TSKs por tipo de falha (coluna "Tipo da Falha"), no formato da
// dinâmica usada no report: maior contagem primeiro e "Total Geral" no fim.
function agingFailureSheet(tickets) {
  const failureRows = agingFailureRows(tickets);
  const sheet = XLSX.utils.aoa_to_sheet([
    ["Falhas", "Contagem de Número"],
    ...failureRows,
    ["Total Geral", tickets.length]
  ]);
  sheet["!cols"] = [{ wch: 30 }, { wch: 20 }];
  sheet["!autofilter"] = { ref: `A1:B${failureRows.length + 1}` };
  return sheet;
}

// Aba com a lista de TSKs do aging (uma linha por TSK).
function agingTicketsSheet(tickets) {
  const sheet = XLSX.utils.aoa_to_sheet([
    ["TSK", "NE ID", "END ID", "Estado", "Planilha", "Grupo", "Bucket", "CM", "Tipo da falha", "Status", "Prioridade", "Criação do NTT", "Parada há", "Dias", "Aging", "Grupo criador", "ANF"],
    ...tickets.map((ticket) => [
      ticket.tsk,
      ticket.site,
      ticket.endId || "",
      ticket.location,
      ticket.source,
      ticket.group === "technician" ? "Fila técnica" : "Centralizado",
      ticket.bucket,
      ticket.cm,
      ticket.failureType,
      ticket.status,
      ticket.priority.toUpperCase(),
      ticket.createdAt,
      ticket.days === null ? "" : formatStaleTime(ticket.days),
      ticket.days === null ? "" : Math.round(ticket.days * 10) / 10,
      ticket.aging || "Sem data",
      ticket.creatorGroup || "",
      ticket.anf
    ])
  ]);
  sheet["!cols"] = [16, 18, 18, 22, 14, 14, 40, 24, 26, 14, 10, 20, 12, 8, 16, 34, 10].map((wch) => ({ wch }));
  sheet["!autofilter"] = { ref: `A1:Q${tickets.length + 1}` };
  return sheet;
}

// Parte do nome do arquivo com o grupo e os filtros da tela.
function agingExportSuffix() {
  const groupSuffix = { all: "todas", tneOne: "tne-1", tneTwo: "tne-2" }[currentAgingGroup];
  const stateSuffix = currentAgingStates.size === 1 ? `-${normalizeText([...currentAgingStates][0]).replace(/\s+/g, "-")}`
    : currentAgingStates.size > 1 ? `-${currentAgingStates.size}-${agingByAnf ? "anfs" : "estados"}` : "";
  const failureSuffix = currentAgingFailures.size === 1 ? `-${normalizeText([...currentAgingFailures][0]).replace(/\s+/g, "-")}`
    : currentAgingFailures.size > 1 ? `-${currentAgingFailures.size}-falhas` : "";
  const listSuffix = `${agingStaleOnly ? "-mais-de-1-dia" : ""}${currentAgingPriorities.size ? `-${BACKLOG_PRIORITIES.filter((priority) => currentAgingPriorities.has(priority)).map((priority) => normalizeText(priority).replace(/\s+/g, "-")).join("-")}` : ""}${agingHide2G ? "-sem-2g" : ""}${failureSuffix}`;
  return `${groupSuffix}${agingByAnf ? "-por-anf" : ""}${stateSuffix}${listSuffix}-${new Date().toISOString().slice(0, 10)}`;
}

function exportBacklogAging() {
  const data = agingExportData();
  if (!data) return;
  const { aging } = data;
  const stale = sortAgingList(data.listed);
  const workbook = XLSX.utils.book_new();
  const columns = agingColumns();
  const pivotSheet = XLSX.utils.aoa_to_sheet([
    [agingKeyName(), ...columns, "Total"],
    ...aging.rows.map(([location, counts]) => [location, ...columns.map((label) => counts[label]), counts.total]),
    ["Total", ...columns.map((label) => aging.total[label]), aging.total.total]
  ]);
  pivotSheet["!cols"] = [22, ...columns.map(() => 14), 10].map((wch) => ({ wch }));
  XLSX.utils.book_append_sheet(workbook, pivotSheet, agingByAnf ? "Aging por ANF" : "Aging por estado");
  XLSX.utils.book_append_sheet(workbook, agingFailureSheet(stale), "Falhas");
  XLSX.utils.book_append_sheet(workbook, agingTicketsSheet(stale), agingStaleOnly ? "Mais de 1 dia" : "Backlog");
  XLSX.writeFile(workbook, `aging-${IS_B2B_PAGE ? "b2b" : "backlog"}-${agingExportSuffix()}.xlsx`);
  showFeedback(`Aging exportado: ${stale.length.toLocaleString("pt-BR")} TSKs ${agingStaleOnly ? "paradas há mais de 1 dia" : "em backlog"}${currentAgingFailures.size ? ` ${agingFailuresText()}` : ""}.`, "success");
}

// Botão "Exportar falhas" (quadro Falhas): a dinâmica por tipo de falha e as TSKs da lista,
// agrupadas pelo tipo na mesma ordem da dinâmica (dentro do tipo, a mais antiga primeiro).
function exportAgingFailures() {
  const data = agingExportData();
  if (!data) return;
  const tickets = sortAgingList(data.listed, "failure");
  if (!tickets.length) {
    showFeedback("Não há TSKs na lista para exportar.", "warning");
    return;
  }
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, agingFailureSheet(tickets), "Falhas");
  XLSX.utils.book_append_sheet(workbook, agingTicketsSheet(tickets), "TSKs");
  XLSX.writeFile(workbook, `falhas-${IS_B2B_PAGE ? "b2b" : "backlog"}-${agingExportSuffix()}.xlsx`);
  showFeedback(`Falhas exportadas: ${tickets.length.toLocaleString("pt-BR")} TSKs ${agingStaleOnly ? "paradas há mais de 1 dia" : "em backlog"}${currentAgingFailures.size ? ` ${agingFailuresText()}` : ""}.`, "success");
}

// Planilha com as TSKs do backlog (grupo selecionado): aba "Todas" e uma aba por estado.
function exportBacklogTsksByState() {
  if (!currentAnalysis) return;
  if (!window.XLSX?.utils?.book_new || !window.XLSX?.utils?.aoa_to_sheet || !window.XLSX?.writeFile) {
    showFeedback("Não foi possível criar a planilha Excel. Verifique sua conexão e recarregue a página.");
    return;
  }
  const tickets = currentAnalysis.backlogTickets.filter((ticket) => currentBacklogGroup === "all" || ticket.group === currentBacklogGroup);
  if (!tickets.length) {
    showFeedback("Não há chamados em backlog neste grupo para exportar.", "warning");
    return;
  }
  const locationOrder = [...TECHNICIAN_LOCATION_ORDER, "Outros"];
  const sorted = [...tickets].sort((left, right) =>
    locationOrder.indexOf(left.location) - locationOrder.indexOf(right.location)
    || left.source.localeCompare(right.source, "pt-BR")
    || left.tsk.localeCompare(right.tsk, "pt-BR", { numeric: true })
  );
  const header = ["Estado", "TSK", "Planilha", "Grupo", "Bucket", "CM", "Status", "Prioridade", "Criação do NTT"];
  const toRow = (ticket) => [
    ticket.location,
    ticket.tsk,
    ticket.source,
    ticket.group === "technician" ? "Fila técnica" : "Centralizado",
    ticket.bucket,
    ticket.cm,
    ticket.status,
    ticket.priority,
    ticket.createdAt
  ];
  const columnWidths = [22, 16, 14, 14, 40, 24, 14, 10, 20].map((wch) => ({ wch }));
  const appendSheet = (workbook, rows, name) => {
    const sheet = XLSX.utils.aoa_to_sheet([header, ...rows.map(toRow)]);
    sheet["!cols"] = columnWidths;
    XLSX.utils.book_append_sheet(workbook, sheet, name.slice(0, 31));
  };

  const workbook = XLSX.utils.book_new();
  const summaryRows = currentAnalysis.backlogCountsByState[currentBacklogGroup];
  const summarySheet = XLSX.utils.aoa_to_sheet([
    ["Estado", "Total"],
    ...summaryRows.map(({ location, total }) => [location, total]),
    ["Total", summaryRows.reduce((sum, item) => sum + item.total, 0)]
  ]);
  summarySheet["!cols"] = [{ wch: 22 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, "Resumo");
  appendSheet(workbook, sorted, "Todas");
  for (const location of locationOrder) {
    const stateTickets = sorted.filter((ticket) => ticket.location === location);
    if (stateTickets.length) appendSheet(workbook, stateTickets, location);
  }

  const groupSuffix = { all: "todas", technician: "fila-tecnica", commandCenter: "centralizado" }[currentBacklogGroup];
  XLSX.writeFile(workbook, `backlog-por-estado-${groupSuffix}-${new Date().toISOString().slice(0, 10)}.xlsx`);
  showFeedback(`${tickets.length.toLocaleString("pt-BR")} TSKs do backlog exportadas por estado.`, "success");
}

function exportTechniciansByRegion() {
  if (!currentAnalysis) return;
  if (!window.XLSX?.utils?.book_new || !window.XLSX?.utils?.aoa_to_sheet || !window.XLSX?.writeFile) {
    showFeedback("Não foi possível criar a planilha Excel. Verifique sua conexão e recarregue a página.");
    return;
  }

  const techniciansByName = new Map();
  for (const bucket of currentAnalysis.sortedBuckets.filter((item) => item.group === "Fila de técnicos")) {
    const match = bucket.bucket.trim().match(/^TLP\s*-\s*T?\d+\s*-(.+)$/i);
    const technicianName = match ? match[1].trim() : bucket.bucket.trim();
    const record = techniciansByName.get(technicianName) || {
      technician: technicianName,
      count: 0,
      cmCounts: new Map()
    };
    record.count += bucket.count;
    for (const { cm, count } of currentAnalysis.technicianCmsByBucket.get(bucket.bucket) || []) {
      record.cmCounts.set(cm, (record.cmCounts.get(cm) || 0) + count);
    }
    techniciansByName.set(technicianName, record);
  }

  if (!techniciansByName.size) {
    showFeedback("Não há técnicos da fila técnica com TSKs encerradas para exportar.", "warning");
    return;
  }

  const locationOrder = TECHNICIAN_STATE_ORDER;
  const techniciansByState = new Map(locationOrder.map((state) => [state, new Map()]));
  const overviewTechnicians = [];

  for (const technician of techniciansByName.values()) {
    const cmEntries = [...technician.cmCounts.entries()]
      .map(([cm, count]) => ({ cm, count, state: classifyTechnicianLocation(cm) }))
      .filter(({ state }) => locationOrder.includes(state));
    const technicianStateCounts = new Map();
    for (const { cm, count, state } of cmEntries) {
      technicianStateCounts.set(state, (technicianStateCounts.get(state) || 0) + count);
      const techniciansInState = techniciansByState.get(state);
      const stateTechnician = techniciansInState.get(technician.technician) || {
        technician: technician.technician,
        cmCounts: new Map(),
        count: 0
      };
      stateTechnician.cmCounts.set(cm, (stateTechnician.cmCounts.get(cm) || 0) + count);
      stateTechnician.count += count;
      techniciansInState.set(technician.technician, stateTechnician);
    }
    for (const [state, count] of technicianStateCounts) {
      const stateCms = cmEntries
        .filter((entry) => entry.state === state)
        .map(({ cm }) => cm)
        .sort((left, right) => left.localeCompare(right, "pt-BR", { sensitivity: "base" }));
      overviewTechnicians.push({ technician: technician.technician, cm: stateCms.join(", "), count, region: state });
    }
  }

  const exportWorkbook = XLSX.utils.book_new();
  const overviewRows = [...overviewTechnicians].sort((left, right) =>
    locationOrder.indexOf(left.region) - locationOrder.indexOf(right.region)
    || left.technician.localeCompare(right.technician, "pt-BR", { sensitivity: "base" })
  );
  const techniciansSheet = XLSX.utils.aoa_to_sheet([
    ["CM", "Nome do técnico", "TSKs encerradas"],
    ...overviewRows.map(({ cm, technician, count }) => [cm, technician, count])
  ]);
  XLSX.utils.book_append_sheet(exportWorkbook, techniciansSheet, "Tec por região");
  for (const [state, technicians] of techniciansByState) {
    const stateRows = [...technicians.values()]
      .map(({ technician, cmCounts, count }) => ({
        technician,
        cm: [...cmCounts.keys()].sort((left, right) => left.localeCompare(right, "pt-BR", { sensitivity: "base" })).join(", "),
        count
      }))
      .sort((left, right) => left.technician.localeCompare(right.technician, "pt-BR", { sensitivity: "base" }));
    const stateSheet = XLSX.utils.aoa_to_sheet([
      ["CM", "Nome do técnico", "TSKs encerradas"],
      ...stateRows.map(({ cm, technician, count }) => [cm, technician, count])
    ]);
    XLSX.utils.book_append_sheet(exportWorkbook, stateSheet, state);
  }

  XLSX.writeFile(exportWorkbook, `tecnicos-por-regiao-TNE-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function exportCsv() {
  if (!currentAnalysis) return;
  const analysis = currentAnalysis;
  const rows = [
    ["Tipo da Atividade", TARGET_TYPE],
    ["Estado", STATUS_LABELS[STATUS_VALUES.completed]],
    [],
    ["Rótulos de Linha", "Contagem de Número de Ordem"],
    ...analysis.sortedBuckets.map((item) => [item.bucket, item.count]),
    ["Total Geral", analysis.completedCount],
    ["P1 Encerradas", analysis.priorityCounts.P1],
    ["P2 Encerradas", analysis.priorityCounts.P2],
    ["P3 Encerradas", analysis.priorityCounts.P3],
    ["P4 Encerradas", analysis.priorityCounts.P4],
    ["P5 Encerradas", analysis.priorityCounts.P5]
  ];
  const csv = "\uFEFF" + rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `resumo-tsks-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// Botão Limpar: tira as duas planilhas (também da sessão) e volta a tela ao início.
function clearAnalysis() {
  for (const slot of Object.values(slots)) clearSlot(slot, true);
  currentAnalysis = null;
  currentStateGroup = "all";
  currentAgingGroup = "all";
  currentAgingStates = new Set();
  currentAgingFailures = new Set();
  agingStaleOnly = false;
  currentAgingPriorities = new Set();
  setView("completed");
  results.classList.add("hidden");
  clearButton.classList.add("hidden");
  clearButton.classList.remove("inline-flex");
  hideFeedback();
  currentExecutors = new Set();
  if (IS_FILA_PAGE || IS_EXECUTOR_PAGE) return;
  // Campos manuais desativados em backlog.html:
  // document.getElementById("entrants-input").value = "";
  // document.getElementById("backlog-input").value = "";
  document.getElementById("technician-sort").value = "most";
  document.getElementById("technician-groups-toggle").setAttribute("aria-pressed", "false");
  document.getElementById("technician-sort-wrap").classList.add("hidden");
  document.getElementById("technician-sort-wrap").classList.remove("flex");
  document.getElementById("technician-cm-panel").classList.add("hidden");
  document.getElementById("technician-closures-title").textContent = "Encerradas por bucket";
  document.getElementById("technician-closures-description").textContent = "Distribuição das TSKs concluídas, do maior para o menor volume.";
  document.getElementById("technician-groups-toggle").textContent = "Filtrar fila técnica";
  for (const priority of ["P1", "P2", "P3", "P4", "P5"]) {
    document.getElementById(`priority-${priority.toLowerCase()}`).textContent = "0";
  }
}

for (const slot of Object.values(slots)) {
  slot.input.addEventListener("change", (event) => loadFile(slot, event.target.files[0]));
  slot.picker.addEventListener("change", analyzeSelectedSheet);
  slot.zone.addEventListener("click", () => slot.input.click());
  slot.zone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      slot.input.click();
    }
  });
  slot.zone.addEventListener("dragover", (event) => {
    event.preventDefault();
    slot.zone.classList.add("is-dragging");
  });
  slot.zone.addEventListener("dragleave", () => slot.zone.classList.remove("is-dragging"));
  slot.zone.addEventListener("drop", (event) => {
    event.preventDefault();
    slot.zone.classList.remove("is-dragging");
    loadFile(slot, event.dataTransfer.files[0]);
  });
}
document.getElementById("technician-sort")?.addEventListener("change", () => {
  if (currentAnalysis) renderTechnicianClosures(currentAnalysis);
});
document.getElementById("technician-groups-toggle")?.addEventListener("click", (event) => {
  const button = event.currentTarget;
  button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") !== "true");
  if (currentAnalysis) {
    renderTechnicianClosures(currentAnalysis);
    renderBucketChart(currentAnalysis);
  }
});
for (const button of document.querySelectorAll("[data-state-group]")) {
  button.addEventListener("click", () => {
    currentStateGroup = button.dataset.stateGroup;
    if (currentAnalysis) renderStatusCountsByState(currentAnalysis);
  });
}
for (const button of document.querySelectorAll("[data-backlog-group]")) {
  button.addEventListener("click", () => {
    currentBacklogGroup = button.dataset.backlogGroup;
    if (currentAnalysis) renderBacklogByState(currentAnalysis);
  });
}
for (const button of document.querySelectorAll("[data-aging-group]")) {
  button.addEventListener("click", () => {
    currentAgingGroup = button.dataset.agingGroup;
    if (agingByAnf) {
      currentAgingStates = new Set();
    } else if (currentAgingGroup !== "all") {
      for (const state of [...currentAgingStates]) if (!AGING_GROUP_LOCATIONS[currentAgingGroup].has(state)) currentAgingStates.delete(state);
    }
    if (currentAnalysis) renderBacklogAging(currentAnalysis);
  });
}
// "Sem 2G": usa a base do Genesis guardada nesta aba (aberta em genesis.html); sem ela, pede o arquivo.
const genesisBaseInput = document.getElementById("aging-genesis-input");
async function useGenesisBase(file, fromShared = false) {
  if (!window.XLSX) {
    showFeedback("Não foi possível carregar o leitor de planilhas. Verifique sua conexão e recarregue a página.");
    return false;
  }
  try {
    genesisBase = await readGenesisBase(file);
    if (!fromShared) saveSharedFile(file, GENESIS_BASE_KEY);
    return true;
  } catch (error) {
    genesisBase = null;
    if (!fromShared) showFeedback(`Base do Genesis inválida. ${error.message || ""}`.trim());
    return false;
  }
}
document.getElementById("aging-hide-2g-button")?.addEventListener("click", () => {
  if (agingHide2G) {
    agingHide2G = false;
  } else if (genesisBase || currentAnalysis?.backlogTickets.some((ticket) => ticket.neType)) {
    // Com a coluna "Tipo de NE" na planilha, o Genesis só completa as TSKs sem tipo.
    agingHide2G = true;
  } else {
    genesisBaseInput?.click();
    return;
  }
  if (currentAnalysis) renderBacklogAging(currentAnalysis);
});
genesisBaseInput?.addEventListener("change", async () => {
  const file = genesisBaseInput.files?.[0];
  genesisBaseInput.value = "";
  if (!file) return;
  if (await useGenesisBase(file)) {
    agingHide2G = true;
    if (currentAnalysis) renderBacklogAging(currentAnalysis);
  }
});
{
  const storedGenesis = loadSharedFile(GENESIS_BASE_KEY);
  if (storedGenesis) useGenesisBase(storedGenesis, true);
}
// "Por ANF": troca o quadro de estado para ANF (com os CMs); a seleção de linhas recomeça.
document.getElementById("aging-anf-button")?.addEventListener("click", () => {
  agingByAnf = !agingByAnf;
  currentAgingStates = new Set();
  if (currentAnalysis) renderBacklogAging(currentAnalysis);
});
document.getElementById("aging-stale-only-button")?.addEventListener("click", () => {
  agingStaleOnly = !agingStaleOnly;
  if (currentAnalysis) renderBacklogAging(currentAnalysis);
});
// Prioridade: cada botão liga ou desliga a sua; com nenhuma ligada, valem todas.
for (const button of document.querySelectorAll("[data-aging-priority]")) {
  button.addEventListener("click", () => {
    const priority = button.dataset.agingPriority;
    if (currentAgingPriorities.has(priority)) currentAgingPriorities.delete(priority);
    else currentAgingPriorities.add(priority);
    if (currentAnalysis) renderBacklogAging(currentAnalysis);
  });
}
document.getElementById("aging-failures-button")?.addEventListener("click", () => {
  agingShowFailures = !agingShowFailures;
  if (currentAnalysis) renderBacklogAging(currentAnalysis);
});
// Clique numa falha do quadro "Falhas": a lista de baixo mostra só as TSKs dela (clicar de novo volta
// a todas). Ctrl/Cmd + clique junta ou tira a falha da seleção, sem rolar a tela até a lista.
function selectAgingFailure(failure, additive) {
  if (additive) {
    if (currentAgingFailures.has(failure)) currentAgingFailures.delete(failure);
    else currentAgingFailures.add(failure);
  } else {
    currentAgingFailures = currentAgingFailures.size === 1 && currentAgingFailures.has(failure) ? new Set() : new Set([failure]);
  }
  if (!currentAnalysis) return;
  renderBacklogAging(currentAnalysis);
  document.querySelector(`#aging-failures-rows [data-aging-failure="${CSS.escape(failure)}"]`)?.focus({ preventScroll: true });
  if (!additive && currentAgingFailures.size) document.getElementById("aging-list-title")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
const agingFailuresRows = document.getElementById("aging-failures-rows");
agingFailuresRows?.addEventListener("click", (event) => {
  const row = event.target.closest("[data-aging-failure]");
  if (!row || Date.now() - agingContextToggleAt < 600) return;
  selectAgingFailure(row.dataset.agingFailure, event.ctrlKey || event.metaKey);
});
// Ctrl + clique no Mac chega como menu de contexto (ver agingContextToggleAt).
agingFailuresRows?.addEventListener("contextmenu", (event) => {
  const row = event.target.closest("[data-aging-failure]");
  if (!row || !event.ctrlKey) return;
  event.preventDefault();
  agingContextToggleAt = Date.now();
  selectAgingFailure(row.dataset.agingFailure, true);
});
agingFailuresRows?.addEventListener("keydown", (event) => {
  const row = event.target.closest("[data-aging-failure]");
  if (!row || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  selectAgingFailure(row.dataset.agingFailure, event.ctrlKey || event.metaKey);
});
document.getElementById("aging-sort")?.addEventListener("change", (event) => {
  currentAgingSort = ["cm", "failure"].includes(event.target.value) ? event.target.value : "days";
  if (currentAnalysis) renderBacklogAging(currentAnalysis);
});
document.getElementById("aging-state-filter")?.addEventListener("change", (event) => {
  if (event.target.value === "__multi__") return;
  currentAgingStates = new Set(event.target.value ? [event.target.value] : []);
  if (currentAnalysis) renderBacklogAging(currentAnalysis);
});
// Clique num estado do quadro de aging: mostra só ele na lista (clicar de novo volta a todos).
// Ctrl/Cmd + clique junta ou tira o estado da seleção.
function selectAgingState(state, additive) {
  if (additive) {
    if (currentAgingStates.has(state)) currentAgingStates.delete(state);
    else currentAgingStates.add(state);
  } else {
    currentAgingStates = currentAgingStates.size === 1 && currentAgingStates.has(state) ? new Set() : new Set([state]);
  }
  if (!currentAnalysis) return;
  renderBacklogAging(currentAnalysis);
  document.querySelector(`#aging-pivot-rows [data-aging-state="${CSS.escape(state)}"]`)?.focus({ preventScroll: true });
}
const agingPivotRows = document.getElementById("aging-pivot-rows");
agingPivotRows?.addEventListener("click", (event) => {
  const row = event.target.closest("[data-aging-state]");
  if (!row || Date.now() - agingContextToggleAt < 600) return;
  selectAgingState(row.dataset.agingState, event.ctrlKey || event.metaKey);
});
agingPivotRows?.addEventListener("contextmenu", (event) => {
  const row = event.target.closest("[data-aging-state]");
  if (!row || !event.ctrlKey) return;
  event.preventDefault();
  agingContextToggleAt = Date.now();
  selectAgingState(row.dataset.agingState, true);
});
agingPivotRows?.addEventListener("keydown", (event) => {
  const row = event.target.closest("[data-aging-state]");
  if (!row || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  selectAgingState(row.dataset.agingState, event.ctrlKey || event.metaKey);
});
for (const card of document.querySelectorAll(".view-card")) {
  card.addEventListener("click", () => {
    setView(card.dataset.view);
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("technician-closures-title").closest("section")
      .scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
}
document.getElementById("copy-summary-button")?.addEventListener("click", copyBacklogSummary);
// Consulta já ao abrir: o pedido de acesso à rede local aparece agora, e não no meio da cópia.
fetchGenesisNeDownCount();
document.getElementById("copy-chart-button")?.addEventListener("click", copyGroupShareImage);
document.getElementById("export-technicians-button")?.addEventListener("click", exportTechniciansByRegion);
document.getElementById("copy-backlog-state-image-button")?.addEventListener("click", copyBacklogByStateImage);
document.getElementById("copy-state-status-image-button")?.addEventListener("click", copyStatusByStateImage);
document.getElementById("export-backlog-state-button")?.addEventListener("click", exportBacklogTsksByState);
document.getElementById("export-aging-button")?.addEventListener("click", exportBacklogAging);
document.getElementById("export-aging-failures-button")?.addEventListener("click", exportAgingFailures);
document.getElementById("copy-aging-failures-button")?.addEventListener("click", copyAgingFailuresImage);
document.getElementById("copy-aging-report-button")?.addEventListener("click", copyBacklogAgingImage);
clearButton.addEventListener("click", () => clearAnalysis());

// ===== Página Executor (executor.html) =====
// "TLP-T3749379-BRUNO SERPA RIBEIRO(T3749379)" → nome e matrícula; "App Super APP TAIS ()" fica com o nome.
const EXECUTOR_EMPTY = "Sem executor";
// TSK cancelada sem Usuário Executor (o cancelamento não grava executor): aparece como "Cancelada".
const EXECUTOR_CANCELLED = "Cancelada";
const isExecutorPlaceholder = (name) => name === EXECUTOR_EMPTY || name === EXECUTOR_CANCELLED;
function executorOf(value, completed) {
  const parsed = parseExecutor(value);
  return !completed && parsed.executor === EXECUTOR_EMPTY ? { ...parsed, executor: EXECUTOR_CANCELLED } : parsed;
}
function parseExecutor(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return { executor: EXECUTOR_EMPTY, registration: "", executorRaw: "" };
  const match = raw.match(/^(?:[A-Z]+-)?(T\d+)-(.+?)\s*(?:\((T\d+)?\))?\s*$/i);
  if (match) return { executor: match[2].trim(), registration: (match[3] || match[1]).toUpperCase(), executorRaw: raw };
  return { executor: raw.replace(/\s*\(\s*\)\s*$/, "").trim() || EXECUTOR_EMPTY, registration: "", executorRaw: raw };
}
// Executores escolhidos na tabela (vazio = todos); Ctrl/Cmd + clique junta mais de um.
let currentExecutors = new Set();
// Filtro de status da lista: "all", "Concluída" ou "Cancelada".
let currentExecutorStatus = "all";
let executorSearch = "";

function executorRows(tickets) {
  const byExecutor = new Map();
  for (const ticket of tickets) {
    if (!byExecutor.has(ticket.executor)) byExecutor.set(ticket.executor, { executor: ticket.executor, registration: ticket.registration, completed: 0, cancelled: 0, total: 0 });
    const row = byExecutor.get(ticket.executor);
    row[ticket.status === "Concluída" ? "completed" : "cancelled"] += 1;
    row.total += 1;
    if (!row.registration && ticket.registration) row.registration = ticket.registration;
  }
  return [...byExecutor.values()].sort((left, right) =>
    isExecutorPlaceholder(left.executor) - isExecutorPlaceholder(right.executor)
    || right.completed - left.completed || right.total - left.total || left.executor.localeCompare(right.executor, "pt-BR"));
}

// TSKs da lista: executores escolhidos e status do filtro.
function executorListTickets(analysis) {
  return analysis.executorTickets
    .filter((ticket) => !currentExecutors.size || currentExecutors.has(ticket.executor))
    .filter((ticket) => currentExecutorStatus === "all" || ticket.status === currentExecutorStatus);
}

function renderExecutors(analysis) {
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const fmt = (value) => value.toLocaleString("pt-BR");
  const allRows = executorRows(analysis.executorTickets);
  currentExecutors = new Set([...currentExecutors].filter((name) => allRows.some((row) => row.executor === name)));
  const search = normalizeText(executorSearch);
  const rows = search ? allRows.filter((row) => normalizeText(`${row.executor} ${row.registration}`).includes(search)) : allRows;
  const completed = analysis.executorTickets.filter((ticket) => ticket.status === "Concluída").length;
  document.getElementById("executor-completed-count").textContent = fmt(completed);
  document.getElementById("executor-summary").textContent =
    `TSKs concluídas e ${fmt(analysis.executorTickets.length - completed)} canceladas, por ${fmt(allRows.filter((row) => !isExecutorPlaceholder(row.executor)).length)} executores (coluna Usuário Executor).`;

  const body = document.getElementById("executor-rows");
  const foot = document.getElementById("executor-foot");
  const max = Math.max(1, ...rows.map((row) => row.total));
  if (!rows.length) {
    const row = make("tr");
    const cell = make("td", "px-5 py-6 text-center text-sm text-[color:var(--muted)]", search ? "Nenhum executor com esse nome." : "Nenhuma TSK concluída ou cancelada nas planilhas.");
    cell.colSpan = 6;
    row.append(cell);
    body.replaceChildren(row);
  } else {
    body.replaceChildren(...rows.map((item) => {
      const selected = currentExecutors.has(item.executor);
      const row = make("tr", `cursor-pointer select-none transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color:var(--ring)] ${selected ? "bg-[color:var(--green-soft)]" : "hover:bg-[color:var(--hover)]"}`);
      row.dataset.executor = item.executor;
      row.tabIndex = 0;
      row.setAttribute("aria-pressed", String(selected));
      row.title = "Clique para ver as TSKs deste executor; Ctrl/Cmd + clique para juntar mais de um";
      const name = make("td", `truncate px-3 py-2.5 sm:pl-5 ${selected ? "font-semibold text-[color:var(--green)]" : isExecutorPlaceholder(item.executor) ? "text-[color:var(--muted)]" : "text-[color:var(--ink-2)]"}`, item.executor);
      name.title = item.executor;
      if (selected) name.style.boxShadow = "inset 3px 0 0 var(--green)";
      const barCell = make("td", "hidden px-3 py-2.5 md:table-cell");
      const bar = make("div", "h-2 rounded-sm bg-[color:var(--green-solid)] opacity-70");
      bar.style.width = `${Math.max(2, Math.round((item.total / max) * 100))}%`;
      barCell.append(bar);
      row.append(
        name,
        make("td", "tabular truncate px-3 py-2.5 text-[color:var(--ink-4)]", item.registration || "–"),
        barCell,
        make("td", `tabular px-3 py-2.5 text-right font-semibold ${item.completed ? "text-[color:var(--green)]" : "text-[color:var(--faint)]"}`, item.completed ? fmt(item.completed) : "–"),
        make("td", `tabular px-3 py-2.5 text-right font-semibold ${item.cancelled ? "text-[color:var(--orange)]" : "text-[color:var(--faint)]"}`, item.cancelled ? fmt(item.cancelled) : "–"),
        make("td", "tabular px-3 py-2.5 text-right font-semibold text-[color:var(--ink)] sm:pr-5", fmt(item.total))
      );
      return row;
    }));
  }
  const sum = (key) => rows.reduce((total, row) => total + row[key], 0);
  const total = make("tr");
  const label = make("th", "px-3 py-2.5 text-[color:var(--ink)] sm:pl-5", search ? "Total (busca)" : "Total");
  label.scope = "row";
  total.append(label, make("td", ""), make("td", "hidden md:table-cell"),
    make("td", "tabular px-3 py-2.5 text-right text-[color:var(--green)]", fmt(sum("completed"))),
    make("td", "tabular px-3 py-2.5 text-right text-[color:var(--orange)]", fmt(sum("cancelled"))),
    make("td", "tabular px-3 py-2.5 text-right text-[color:var(--ink)] sm:pr-5", fmt(sum("total"))));
  foot.replaceChildren(total);

  for (const button of document.querySelectorAll("[data-executor-status]")) {
    button.setAttribute("aria-pressed", String(button.dataset.executorStatus === currentExecutorStatus));
  }
  const tickets = executorListTickets(analysis);
  const who = currentExecutors.size ? [...currentExecutors].join(", ") : "todos os executores";
  const statusText = { all: "concluídas e canceladas", "Concluída": "concluídas", "Cancelada": "canceladas" }[currentExecutorStatus];
  document.getElementById("executor-list-description").textContent =
    `${fmt(tickets.length)} TSKs ${statusText} de ${who}.${currentExecutors.size ? " Clique de novo no executor para ver todos." : " Clique num executor para filtrar (Ctrl/Cmd + clique para mais de um)."}`;
  const listBody = document.getElementById("executor-ticket-rows");
  if (!tickets.length) {
    const row = make("tr");
    const cell = make("td", "px-5 py-6 text-center text-sm text-[color:var(--muted)]", "Nenhuma TSK com esses filtros.");
    cell.colSpan = 8;
    row.append(cell);
    listBody.replaceChildren(row);
    return;
  }
  const textCell = (text, className, title = text) => {
    const cell = make("td", `truncate px-3 py-2.5 ${className}`, text || "–");
    if (title) cell.title = title;
    return cell;
  };
  listBody.replaceChildren(...tickets.map((ticket) => {
    const row = make("tr", "hover:bg-[color:var(--hover)]");
    row.append(
      textCell(ticket.tsk, "font-semibold text-[color:var(--ink)] sm:pl-5"),
      textCell(ticket.executor, "text-[color:var(--ink-2)]", ticket.executorRaw || ticket.executor),
      textCell(ticket.status, `font-semibold ${ticket.status === "Concluída" ? "text-[color:var(--green)]" : "text-[color:var(--orange)]"}`),
      textCell(ticket.site, "text-[color:var(--ink-2)]"),
      textCell(ticket.location, "hidden text-[color:var(--ink-4)] md:table-cell"),
      textCell(ticket.cm, "hidden text-[color:var(--ink-4)] lg:table-cell", [ticket.cm, ticket.bucket].filter(Boolean).join(" · ")),
      textCell(ticket.failureType, "hidden text-[color:var(--ink-2)] lg:table-cell"),
      textCell(ticket.finishedAt.replace(/^(\d{1,2}\/\d{1,2})\/\d{2,4}\s+(\d{1,2}:\d{2}).*$/, "$1 $2"), "tabular text-[color:var(--ink-4)] sm:pr-5", ticket.finishedAt)
    );
    return row;
  }));
}

// Planilha: aba "Executores" (contagem) e aba "TSKs" (a lista da tela, com os filtros).
function exportExecutors() {
  if (!currentAnalysis) return;
  if (!window.XLSX?.utils?.book_new || !window.XLSX?.writeFile) {
    showFeedback("Não foi possível criar a planilha Excel. Verifique sua conexão e recarregue a página.");
    return;
  }
  const rows = executorRows(currentAnalysis.executorTickets);
  const tickets = executorListTickets(currentAnalysis);
  const workbook = XLSX.utils.book_new();
  const summary = XLSX.utils.aoa_to_sheet([
    ["Executor", "Matrícula", "Concluídas", "Canceladas", "Total"],
    ...rows.map((row) => [row.executor, row.registration, row.completed, row.cancelled, row.total]),
    ["Total Geral", "", ...["completed", "cancelled", "total"].map((key) => rows.reduce((total, row) => total + row[key], 0))]
  ]);
  summary["!cols"] = [40, 12, 12, 12, 10].map((wch) => ({ wch }));
  summary["!autofilter"] = { ref: `A1:E${rows.length + 1}` };
  const list = XLSX.utils.aoa_to_sheet([
    ["TSK", "Executor", "Matrícula", "Usuário Executor (planilha)", "Status", "NE ID", "Estado", "CM", "Bucket", "Tipo da falha", "Fim", "Planilha"],
    ...tickets.map((ticket) => [ticket.tsk, ticket.executor, ticket.registration, ticket.executorRaw, ticket.status, ticket.site, ticket.location, ticket.cm, ticket.bucket, ticket.failureType, ticket.finishedAt, ticket.source])
  ]);
  list["!cols"] = [16, 36, 12, 48, 12, 16, 18, 24, 36, 24, 20, 12].map((wch) => ({ wch }));
  list["!autofilter"] = { ref: `A1:L${tickets.length + 1}` };
  XLSX.utils.book_append_sheet(workbook, summary, "Executores");
  XLSX.utils.book_append_sheet(workbook, list, "TSKs");
  const who = currentExecutors.size === 1 ? `-${normalizeText([...currentExecutors][0]).replace(/\s+/g, "-")}` : currentExecutors.size > 1 ? `-${currentExecutors.size}-executores` : "";
  XLSX.writeFile(workbook, `executores${who}-${new Date().toISOString().slice(0, 10)}.xlsx`);
  showFeedback(`Executores exportados: ${tickets.length.toLocaleString("pt-BR")} TSKs.`, "success");
}

function selectExecutor(name, additive) {
  if (additive) {
    if (currentExecutors.has(name)) currentExecutors.delete(name);
    else currentExecutors.add(name);
  } else {
    currentExecutors = currentExecutors.size === 1 && currentExecutors.has(name) ? new Set() : new Set([name]);
  }
  if (!currentAnalysis) return;
  renderExecutors(currentAnalysis);
  document.querySelector(`#executor-rows [data-executor="${CSS.escape(name)}"]`)?.focus({ preventScroll: true });
}
const executorTableRows = document.getElementById("executor-rows");
executorTableRows?.addEventListener("click", (event) => {
  const row = event.target.closest("[data-executor]");
  if (!row || Date.now() - agingContextToggleAt < 600) return;
  selectExecutor(row.dataset.executor, event.ctrlKey || event.metaKey);
});
// Ctrl + clique no Mac chega como menu de contexto (ver agingContextToggleAt).
executorTableRows?.addEventListener("contextmenu", (event) => {
  const row = event.target.closest("[data-executor]");
  if (!row || !event.ctrlKey) return;
  event.preventDefault();
  agingContextToggleAt = Date.now();
  selectExecutor(row.dataset.executor, true);
});
executorTableRows?.addEventListener("keydown", (event) => {
  const row = event.target.closest("[data-executor]");
  if (!row || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  selectExecutor(row.dataset.executor, event.ctrlKey || event.metaKey);
});
for (const button of document.querySelectorAll("[data-executor-status]")) {
  button.addEventListener("click", () => {
    currentExecutorStatus = button.dataset.executorStatus;
    if (currentAnalysis) renderExecutors(currentAnalysis);
  });
}
document.getElementById("executor-search")?.addEventListener("input", (event) => {
  executorSearch = event.target.value;
  if (currentAnalysis) renderExecutors(currentAnalysis);
});
document.getElementById("export-executors-button")?.addEventListener("click", exportExecutors);
// Planilhas guardadas na sessão: a ONLINE pode vir da Análise de técnicos ou dos Chamados repetidos;
// a NÃO AGENDADAS, dos Chamados repetidos.
for (const slot of Object.values(slots)) {
  const storedFile = loadSharedFile(SOURCES[slot.key].storageKey);
  if (storedFile) loadFile(slot, storedFile, true);
}
