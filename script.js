const SUPABASE_URL = "https://pvnycbsqfdkgcoseuhik.supabase.co";
const SUPABASE_KEY = "sb_publishable_18RknyEYfjUNXKH8jn_3IA_tX7Zl6Si";
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const loginCredenciaisEl = document.getElementById("login-step-credenciais");
const emailLoginInput = document.getElementById("email-login-input");
const senhaLoginInput = document.getElementById("senha-login-input");
const erroLoginEl = document.getElementById("erro-msg");
let appIniciado = false;

function mostrarErroLogin(mensagem) {
  erroLoginEl.textContent = mensagem;
}

function entrarNoApp() {
  document.getElementById("login-screen").hidden = true;
  document.getElementById("app-content").hidden = false;
  if (!appIniciado) {
    appIniciado = true;
    startApp();
  }
}

document.getElementById("entrar-btn").addEventListener("click", async () => {
  mostrarErroLogin("");
  const { error } = await sb.auth.signInWithPassword({
    email: emailLoginInput.value.trim(),
    password: senhaLoginInput.value,
  });
  senhaLoginInput.value = "";
  if (error) {
    mostrarErroLogin(error.message);
    return;
  }
  entrarNoApp();
});

document.getElementById("sair-btn").addEventListener("click", async () => {
  await sb.auth.signOut();
  window.location.reload();
});

senhaLoginInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") document.getElementById("entrar-btn").click();
});

const loginNovaSenhaEl = document.getElementById("login-step-nova-senha");
const novaSenhaInput = document.getElementById("nova-senha-input");
const confirmarSenhaInput = document.getElementById("confirmar-senha-input");
const recuperandoSenha = window.location.hash.includes("type=recovery");

function mostrarNovaSenha() {
  loginCredenciaisEl.hidden = true;
  loginNovaSenhaEl.hidden = false;
  novaSenhaInput.focus();
}

document.getElementById("esqueci-senha-link").addEventListener("click", async (e) => {
  e.preventDefault();
  const email = emailLoginInput.value.trim();
  if (!email) {
    mostrarErroLogin("Digite seu e-mail primeiro");
    return;
  }
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname,
  });
  mostrarErroLogin(error ? error.message : "Enviamos um link de redefinição para o seu e-mail");
});

document.getElementById("salvar-nova-senha-btn").addEventListener("click", async () => {
  mostrarErroLogin("");
  if (novaSenhaInput.value.length < 8) {
    mostrarErroLogin("A senha precisa ter no mínimo 8 caracteres");
    return;
  }
  if (novaSenhaInput.value !== confirmarSenhaInput.value) {
    mostrarErroLogin("As senhas não coincidem");
    return;
  }
  const { error } = await sb.auth.updateUser({ password: novaSenhaInput.value });
  novaSenhaInput.value = "";
  confirmarSenhaInput.value = "";
  if (error) {
    mostrarErroLogin(error.message);
    return;
  }
  loginNovaSenhaEl.hidden = true;
  loginCredenciaisEl.hidden = false;
  entrarNoApp();
});

sb.auth.onAuthStateChange((evento) => {
  if (evento === "PASSWORD_RECOVERY") mostrarNovaSenha();
});

(async () => {
  if (recuperandoSenha) {
    mostrarNovaSenha();
    return;
  }
  const { data } = await sb.auth.getSession();
  if (data.session) entrarNoApp();
})();

const STATUS_META = {
  prospect: { label: "Prospect", bg: "#86efac", text: "#14532d", cardBg: "#dcfce7", cardText: "#14532d" },
  abordado: { label: "Abordado", bg: "#f97316", text: "#ffffff", cardBg: "#ffedd5", cardText: "#7c2d12" },
  agendado: { label: "Agendado", bg: "#3b82f6", text: "#ffffff", cardBg: "#dbeafe", cardText: "#1e3a8a" },
  confirmado: { label: "Confirmado", bg: "#facc15", text: "#1a1a1a", cardBg: "#fef9c3", cardText: "#713f12" },
  convertido: { label: "Convertido", bg: "#166534", text: "#ffffff", cardBg: "#166534", cardText: "#ffffff" },
  nao_compareceu: { label: "Não compareceu", bg: "#f87171", text: "#ffffff", cardBg: "#fee2e2", cardText: "#7f1d1d" },
  nao_respondeu: { label: "Não respondeu/Desmarcado", bg: "#fbbf24", text: "#78350f", cardBg: "#fef3c7", cardText: "#78350f" },
  desqualificado: { label: "Desqualificado/Desmarcado", bg: "#78716c", text: "#ffffff", cardBg: "#f5f5f4", cardText: "#44403c" },
  follow_up: { label: "Follow up", bg: "#8b5cf6", text: "#ffffff", cardBg: "#ede9fe", cardText: "#5b21b6" },
  perdido: { label: "Perdido", bg: "#9ca3af", text: "#1a1a1a", cardBg: "#e5e7eb", cardText: "#374151" },
  desistencia: { label: "Desistência", bg: "#ec4899", text: "#ffffff", cardBg: "#fce7f3", cardText: "#831843" },
  cancelado: { label: "Cancelado", bg: "#6b7280", text: "#ffffff", cardBg: "#d1d5db", cardText: "#374151" },
  nao_renovou: { label: "Não renovou", bg: "#0d9488", text: "#ffffff", cardBg: "#ccfbf1", cardText: "#134e4a" },
  formacao: { label: "Formação", bg: "#06b6d4", text: "#ffffff", cardBg: "#cffafe", cardText: "#164e63" },
};

const ORGANICO_STATUSES = ["agendado", "convertido", "formacao", "nao_compareceu", "nao_respondeu", "desqualificado", "follow_up", "perdido", "desistencia"];
const FLUXO_STATUSES = ["agendado", "convertido", "formacao", "nao_compareceu", "nao_respondeu", "desqualificado", "follow_up", "perdido", "desistencia"];

const PESSOA_META = {
  Gabi: { bg: "#f472b6", text: "#ffffff" },
  Paulo: { bg: "#60a5fa", text: "#ffffff" },
  Igor: { bg: "#34d399", text: "#065f46" },
};

function pessoaBadge(nome) {
  const meta = PESSOA_META[nome];
  if (!meta) return "-";
  return `<span class="badge" style="background:${meta.bg};color:${meta.text}">${escapeHtml(nome)}</span>`;
}

const TIPOS_MENTORIA = ["Mentoria Titulares", "Mentoria Eméritos"];
const MENTORIA_META = {
  "Mentoria Titulares": { bg: "#c4b5fd", text: "#4c1d95" },
  "Mentoria Eméritos": { bg: "#fde68a", text: "#78350f" },
};

function mentoriaBadge(tipo) {
  const meta = MENTORIA_META[tipo];
  if (!meta) return "-";
  return `<span class="badge" style="background:${meta.bg};color:${meta.text}">${escapeHtml(tipo)}</span>`;
}

// Eduzz cobra taxa fixa + percentual por transacao no credito (juros da parcela fica com o cliente).
// No cartao recorrente a taxa fixa incide a cada cobranca mensal (taxaFixaPorCiclo), nao uma vez so no total.
const FORMA_PAGAMENTO_META = {
  a_vista: { label: "PIX à vista", taxaFixa: 0, taxaPercentual: 0 },
  sinal: { label: "PIX sinal", taxaFixa: 0, taxaPercentual: 0 },
  parcelado_eduzz: { label: "Eduzz", taxaFixa: 2.49, taxaPercentual: 0.0459 },
  parcelado_sumup: { label: "Sumup", taxaFixa: 0, taxaPercentual: 0 },
  parcelado_sumup_novo: { label: "Sumup (novo link)", taxaFixa: 0, taxaPercentual: 0 },
  sumup_sem_juros: { label: "Cartão Sumup sem juros", taxaFixa: 0, taxaPercentual: 0.05 },
  recorrente_cartao: { label: "Cartão Recorrente", taxaFixa: 2.49, taxaPercentual: 0.0459, taxaFixaPorCiclo: true },
  recorrente_sumup_sem_juros: { label: "Cartão recorrente sem juros (Sumup)", taxaFixa: 0, taxaPercentual: 0.05 },
  pix_recorrente: { label: "PIX recorrente", taxaFixa: 0, taxaPercentual: 0 },
  a_acertar: { label: "A acertar", taxaFixa: 0, taxaPercentual: 0 },
};

const form = document.getElementById("lead-form");
const leadIdInput = document.getElementById("lead-id");

const nomeInput = document.getElementById("nome");
const emailInput = document.getElementById("email");
const instagramInput = document.getElementById("instagram");
const whatsappInput = document.getElementById("whatsapp");
const profissaoInput = document.getElementById("profissao");
const origemInput = document.getElementById("origem");
const abordadoPorInput = document.getElementById("abordado-por");
const statusInput = document.getElementById("status");
const dificuldadeInput = document.getElementById("dificuldade");
const onlineInput = document.getElementById("online");
const cadastroDataInput = document.getElementById("cadastro-data");
const agendamentoEmInput = document.getElementById("agendamento-em");
const pagamentoFormaInput = document.getElementById("pagamento-forma");
const pagamentoParcelasInput = document.getElementById("pagamento-parcelas");
const valorFechadoInput = document.getElementById("valor-fechado");
const faturamento3mesesInput = document.getElementById("faturamento-3meses");
const faturamento3mesesFieldInput = document.getElementById("faturamento-3meses-input");
const faturamento3mesesField = document.getElementById("faturamento-3meses-field");
const dataVencimentoInput = document.getElementById("data-vencimento");
const pagamentoDetailsSection = document.getElementById("pagamento-details-section");
const formValorFechadoInput = document.getElementById("form-valor-fechado");
const formPagamentoFormaInput = document.getElementById("form-pagamento-forma");
const formPagamentoParcelasInput = document.getElementById("form-pagamento-parcelas");
const formFechadoPorInput = document.getElementById("form-fechado-por");
const formTipoMentoriaInput = document.getElementById("form-tipo-mentoria");
const formacaoTipoInput = document.getElementById("formacao-tipo");
const formDataVencimentoInput = document.getElementById("form-data-vencimento");
const fechadoPorInput = document.getElementById("fechado-por");
const tipoMentoriaInput = document.getElementById("tipo-mentoria");
const perdidoMotivoInput = document.getElementById("perdido-motivo");
const perdidoFollowupInput = document.getElementById("perdido-followup");
const perdidoFollowupDataInput = document.getElementById("perdido-followup-data");
const followupDataField = document.getElementById("followup-data-field");
const followupDataInput = document.getElementById("followup-data");
const followupDataValueInput = document.getElementById("followup-data-value");
const renovacaoDetailsSection = document.getElementById("renovacao-details-section");
const reuniao6mDetailsSection = document.getElementById("reuniao6m-details-section");
const renovacaoPagamentoSection = document.getElementById("renovacao-pagamento-section");
const entreiContatoInput = document.getElementById("entrei-contato");
const respondeuInput = document.getElementById("respondeu");
const agendouReuniaoInput = document.getElementById("agendou-reuniao");
const renovouInput = document.getElementById("renovou");
const reuniao3mFeitaInput = document.getElementById("reuniao-3m-feita");
const reuniao3mDataInput = document.getElementById("reuniao-3m-data");
const reuniao3mObsInput = document.getElementById("reuniao-3m-obs");
const reuniao6mFeitaInput = document.getElementById("reuniao-6m-feita");
const reuniao3mAgendadaInput = document.getElementById("reuniao-3m-agendada");
const reuniao6mAgendadaInput = document.getElementById("reuniao-6m-agendada");
const reuniaoOnbFeitaInput = document.getElementById("reuniao-onb-feita");
const reuniaoOnbAgendadaInput = document.getElementById("reuniao-onb-agendada");
const reuniaoOnbDataInput = document.getElementById("reuniao-onb-data");
const reuniao6mDataInput = document.getElementById("reuniao-6m-data");
const reuniao6mObsInput = document.getElementById("reuniao-6m-obs");
const faturamento6mesesInput = document.getElementById("faturamento-6meses-input");
const dataRenovacaoInput = document.getElementById("data-renovacao");
const upgradeEmeritosInput = document.getElementById("upgrade-emeritos");
const progressoDetailsSection = document.getElementById("progresso-details-section");
const faturamentoAtualInput = document.getElementById("faturamento-atual");
const alunosPresencial3mInput = document.getElementById("alunos-presencial-3m");
const alunosOnline3mInput = document.getElementById("alunos-online-3m");
const alunosPresencial6mInput = document.getElementById("alunos-presencial-6m");
const alunosOnline6mInput = document.getElementById("alunos-online-6m");
const alunosPresencialInput = document.getElementById("alunos-presencial");
const alunosOnlineInput = document.getElementById("alunos-online");
const informacoesGeraisInput = document.getElementById("informacoes-gerais");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const origemFilter = document.getElementById("origem-filter");
const abordadoFilter = document.getElementById("abordado-filter");
const leadsSearchInput = document.getElementById("leads-search");
const statusTabsEl = document.getElementById("status-tabs");
const leadsPromptState = document.getElementById("leads-prompt-state");
let activeStatusTab = "";

const sinalValorField = document.getElementById("sinal-valor-field");
const sinalValorInput = document.getElementById("sinal-valor-input");
const sinalDataField = document.getElementById("sinal-data-field");
const sinalDataInput = document.getElementById("sinal-data-input");

const tbody = document.getElementById("leads-tbody");
const emptyState = document.getElementById("empty-state");
const leadsDataInicialInput = document.getElementById("leads-data-inicial");
const leadsDataFinalInput = document.getElementById("leads-data-final");
const leadsCalcularBtn = document.getElementById("leads-calcular-btn");
const leadsReunioesResumoEl = document.getElementById("leads-reunioes-resumo");
const leadsReunioesTableWrapper = document.getElementById("leads-reunioes-table-wrapper");
const leadsReunioesTableBody = document.getElementById("leads-reunioes-tbody");
const custoDataInicialInput = document.getElementById("custo-data-inicial");
const custoDataFinalInput = document.getElementById("custo-data-final");
const custoValorInvestidoInput = document.getElementById("custo-valor-investido");
const custoAtualizarBtn = document.getElementById("custo-atualizar-btn");
const custoResumoEl = document.getElementById("custo-resumo");
const mentoriaTypeTabsEl = document.getElementById("mentoria-type-tabs");
let mentoriaTypeTab = "Mentoria Titulares";
const mentoradosMainTabsEl = document.getElementById("mentorados-main-tabs");
let mentoradosMainTab = "ativos";
const mentoradosResumoEl = document.getElementById("mentorados-resumo");
const mentoradosCardsEl = document.getElementById("mentorados-cards");
const mentoradosPaginationEl = document.getElementById("mentorados-pagination");
let mentoradosCurrentPage = 1;
const mentoradosPerPage = 6;
const mentoradosEmptyState = document.getElementById("mentorados-empty-state");
const dashDataInicialInput = document.getElementById("dash-data-inicial");
const dashDataFinalInput = document.getElementById("dash-data-final");
const dashAtualizarBtn = document.getElementById("dash-atualizar-btn");
const dashResumoEl = document.getElementById("dash-resumo");
const mentoradosSaidosTbody = document.getElementById("mentorados-saidos-tbody");
const mentoradosSaidosEmptyState = document.getElementById("mentorados-saidos-empty-state");
const mentoradosNaoRenovadosTbody = document.getElementById("mentorados-naorenovados-tbody");
const mentoradosNaoRenovadosEmptyState = document.getElementById("mentorados-naorenovados-empty-state");
const renewalsTbody = document.getElementById("renewals-tbody");
const renewalsEmptyState = document.getElementById("renewals-empty-state");
const leadsTodayTbody = document.getElementById("leads-today-tbody");
const leadsTodayEmptyState = document.getElementById("leads-today-empty-state");
const leadsTodayOrigemTabsEl = document.getElementById("leads-today-origem-tabs");
let leadsTodayOrigemTab = "";

const fatDataInicialInput = document.getElementById("fat-data-inicial");
const fatDataFinalInput = document.getElementById("fat-data-final");
const fatAtualizarBtn = document.getElementById("fat-atualizar-btn");
const fatOrigemTabsEl = document.getElementById("fat-origem-tabs");
let fatOrigemTab = "";
const fatResumoEl = document.getElementById("fat-resumo");
const fatFormasTbody = document.getElementById("fat-formas-tbody");
const fatMentoriaTbody = document.getElementById("fat-mentoria-tbody");
const fatTransacoesTbody = document.getElementById("fat-transacoes-tbody");
const fatTransacoesEmptyState = document.getElementById("fat-transacoes-empty-state");

const paymentModal = document.getElementById("payment-modal");
const modalFechadoPorSelect = document.getElementById("modal-fechado-por");
const modalTipoMentoriaSelect = document.getElementById("modal-tipo-mentoria");
const modalValorFechadoInput = document.getElementById("modal-valor-fechado");
const modalDataVencimentoInput = document.getElementById("modal-data-vencimento");
const modalFormaSelect = document.getElementById("modal-forma-pagamento");
const modalParcelasField = document.getElementById("modal-parcelas-field");
const modalParcelasSelect = document.getElementById("modal-parcelas");
const modalRecorrenciaField = document.getElementById("modal-recorrencia-field");
const modalRecorrenciaQuantidadeInput = document.getElementById("modal-recorrencia-quantidade");
const modalRecorrenciaValorField = document.getElementById("modal-recorrencia-valor-field");
const modalRecorrenciaValorInput = document.getElementById("modal-recorrencia-valor");
const modalDiaPagamentoField = document.getElementById("modal-dia-pagamento-field");
const modalDiaPagamentoInput = document.getElementById("modal-dia-pagamento");
const modalPrimeiroPagamentoField = document.getElementById("modal-primeiro-pagamento-field");
const modalPrimeiroPagamentoInput = document.getElementById("modal-primeiro-pagamento");
const primeiroPagamentoValueInput = document.getElementById("primeiro-pagamento-value");
const valorRenovacaoInput = document.getElementById("valor-renovacao-input");
const formaRenovacaoInput = document.getElementById("forma-renovacao");
const dataPagamentoRenovacaoInput = document.getElementById("data-pagamento-renovacao");
const renovacaoPagaInput = document.getElementById("renovacao-paga");
let evolucaoChart = null;
const RECORRENTES = ["recorrente_cartao", "recorrente_sumup_sem_juros", "pix_recorrente"];
const RECORRENTE_AUTOMATICA = ["recorrente_cartao", "recorrente_sumup_sem_juros"];
let parcelasPagas = new Map();
const diaPagamentoValueInput = document.getElementById("dia-pagamento-value");
const modalAcordoPagamentoField = document.getElementById("modal-acordo-pagamento-field");
const modalAcordoPagamentoInput = document.getElementById("modal-acordo-pagamento");
const acordoPagamentoValueInput = document.getElementById("acordo-pagamento-value");
const modalValorPagoField = document.getElementById("modal-valor-pago-field");
const modalValorPagoInput = document.getElementById("modal-valor-pago");
const valorPagoValueInput = document.getElementById("valor-pago-value");
const modalSinalValorField = document.getElementById("modal-sinal-valor-field");
const modalSinalValorInput = document.getElementById("modal-sinal-valor");
const modalSinalDataField = document.getElementById("modal-sinal-data-field");
const modalSinalDataInput = document.getElementById("modal-sinal-data");
const modalConfirmBtn = document.getElementById("modal-confirm-btn");
const modalCancelBtn = document.getElementById("modal-cancel-btn");

const lostModal = document.getElementById("lost-modal");
const lostMotivoSelect = document.getElementById("lost-motivo");
const lostFollowupSelect = document.getElementById("lost-followup");
const lostFollowupDataField = document.getElementById("lost-followup-data-field");
const lostFollowupDataInput = document.getElementById("lost-followup-data");
const lostConfirmBtn = document.getElementById("lost-confirm-btn");
const lostCancelBtn = document.getElementById("lost-cancel-btn");

const cancellationModal = document.getElementById("cancellation-modal");
const cancellationMotivoSelect = document.getElementById("cancellation-motivo");
const cancellationDataInput = document.getElementById("cancellation-data");
const cancellationConfirmBtn = document.getElementById("cancellation-confirm-btn");
const cancellationCancelBtn = document.getElementById("cancellation-cancel-btn");
let pendingCancellationMentoradoId = null;

let leadsCache = [];
let confirmedStatusValue = "prospect";

/* ---------- Supabase: leads ---------- */

async function fetchLeads() {
  const { data, error } = await sb.from("leads").select("*").order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    alert("Erro ao carregar leads: " + error.message);
    return [];
  }
  return data;
}

async function refreshLeads() {
  leadsCache = await fetchLeads();
  await carregarParcelasPagas();
  await carregarRenovacoesExtras();
  renderAll();
}

const LEADS_POR_PAGINA = 20;
let leadsPagina = 1;
let leadsFiltroAnterior = "";
const leadsPaginacaoEl = document.getElementById("leads-paginacao");

leadsPaginacaoEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-pagina]");
  if (!btn || btn.disabled) return;
  leadsPagina = parseInt(btn.dataset.pagina, 10);
  renderTable(leadsCache);
});

const AVATAR_CORES = ["#dbeafe", "#dcfce7", "#fef3c7", "#fce7f3", "#ede9fe", "#ccfbf1", "#ffedd5"];

function avatarNome(nome) {
  const partes = (nome || "?").trim().split(/\s+/);
  const iniciais = ((partes[0]?.[0] || "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
  const cor = AVATAR_CORES[(nome || "").charCodeAt(0) % AVATAR_CORES.length];
  return `<span class="nome-com-avatar"><span class="avatar" style="background:${cor}">${escapeHtml(iniciais)}</span>${escapeHtml(nome)}</span>`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : str;
  return div.innerHTML;
}

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatDateBR(iso) {
  if (!iso) return "-";
  const dateOnly = iso.split("T")[0];
  const [y, m, d] = dateOnly.split("-");
  return `${d}/${m}/${y}`;
}

// Supabase/PostgREST retorna timestamptz sem sufixo "Z"; sem isso o JS
// interpreta a string como horário local em vez de UTC, desalinhando "hoje".
function parseTimestamp(ts) {
  if (!ts) return null;
  const hasTimezone = /[Zz]|[+-]\d{2}:?\d{2}$/.test(ts);
  return new Date(hasTimezone ? ts : ts + "Z");
}

function isToday(isoTimestamp) {
  const d = parseTimestamp(isoTimestamp);
  if (!d) return false;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}` === todayISO();
}

function toDatetimeLocalValue(isoTimestamp) {
  const d = parseTimestamp(isoTimestamp);
  if (!d) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

function formatBRL(value) {
  return (value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDateTimeBR(isoTimestamp) {
  const d = parseTimestamp(isoTimestamp);
  if (!d) return "-";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

/* ---------- Status dinâmico (depende da origem) ---------- */

function statusKeysForOrigem(origem) {
  return origem.startsWith("Fluxo") ? FLUXO_STATUSES : ORGANICO_STATUSES;
}

function updateStatusSelectColor() {
  const meta = STATUS_META[statusInput.value];
  if (!meta) return;
  statusInput.style.backgroundColor = "#ffffff";
  statusInput.style.color = "#111827";
  statusInput.style.borderLeft = `6px solid ${meta.bg}`;
  document.getElementById("evolucao-box").hidden = statusInput.value !== "convertido";
}

function renderStatusOptions(preferredStatus) {
  const allowed = statusKeysForOrigem(origemInput.value);
  const value = allowed.includes(preferredStatus) ? preferredStatus : allowed[0];
  statusInput.innerHTML = allowed
    .map((key) => `<option value="${key}">${STATUS_META[key].label}</option>`)
    .join("");
  statusInput.value = value;
  confirmedStatusValue = value;
  if (value !== "convertido") {
    pagamentoFormaInput.value = "";
    pagamentoParcelasInput.value = "";
    valorFechadoInput.value = "";
    dataVencimentoInput.value = "";
    fechadoPorInput.value = "";
    tipoMentoriaInput.value = "";
  }
  if (value !== "perdido") {
    perdidoMotivoInput.value = "";
    perdidoFollowupInput.value = "";
    perdidoFollowupDataInput.value = "";
  }
  if (value !== "follow_up") {
    followupDataValueInput.value = "";
    followupDataInput.value = "";
  }
  followupDataField.hidden = value !== "follow_up";
  updateStatusSelectColor();
}

origemInput.addEventListener("change", () => {
  renderStatusOptions(statusInput.value);
  atualizaCriativoField();
});

// Campo "Criativo" só aparece quando a origem é Formulário
const criativoField = document.getElementById("criativo-field");
const criativoInput = document.getElementById("criativo");
function atualizaCriativoField() {
  const ehFormulario = origemInput.value === "Formulário";
  criativoField.hidden = !ehFormulario;
  if (!ehFormulario) criativoInput.value = "";
}

formValorFechadoInput.addEventListener("input", () => {
  valorFechadoInput.value = formValorFechadoInput.value;
});

formPagamentoFormaInput.addEventListener("change", () => {
  pagamentoFormaInput.value = formPagamentoFormaInput.value;
  const ehSinal = formPagamentoFormaInput.value === "sinal";
  sinalValorField.hidden = !ehSinal;
  sinalDataField.hidden = !ehSinal;
});

sinalDataInput.addEventListener("input", () => {
  if (pagamentoFormaInput.value === "sinal") followupDataValueInput.value = sinalDataInput.value;
});

formPagamentoParcelasInput.addEventListener("input", () => {
  pagamentoParcelasInput.value = formPagamentoParcelasInput.value;
});

sinalValorInput.addEventListener("input", () => {
  if (pagamentoFormaInput.value === "sinal") valorPagoValueInput.value = sinalValorInput.value;
});

formFechadoPorInput.addEventListener("change", () => {
  fechadoPorInput.value = formFechadoPorInput.value;
});

formTipoMentoriaInput.addEventListener("change", () => {
  tipoMentoriaInput.value = formTipoMentoriaInput.value;
});

formDataVencimentoInput.addEventListener("change", () => {
  dataVencimentoInput.value = formDataVencimentoInput.value;
});

statusInput.addEventListener("change", () => {
  if (statusInput.value === "convertido" || statusInput.value === "formacao") {
    faturamento3mesesField.hidden = false;
    pagamentoDetailsSection.hidden = false;
    document.getElementById("formacao-tipo-field").hidden = statusInput.value !== "formacao";
    if (cancelEditBtn.hidden) {
      openPaymentModal();
    }
  } else if (statusInput.value === "perdido") {
    faturamento3mesesField.hidden = true;
    pagamentoDetailsSection.hidden = true;
    openLostModal();
  } else if (statusInput.value === "follow_up") {
    confirmedStatusValue = statusInput.value;
    faturamento3mesesField.hidden = true;
    pagamentoDetailsSection.hidden = true;
    followupDataField.hidden = false;
    pagamentoFormaInput.value = "";
    pagamentoParcelasInput.value = "";
    valorFechadoInput.value = "";
    dataVencimentoInput.value = "";
    fechadoPorInput.value = "";
    tipoMentoriaInput.value = "";
    formPagamentoFormaInput.value = "";
    formPagamentoParcelasInput.value = "";
    formValorFechadoInput.value = "";
    formDataVencimentoInput.value = "";
    formFechadoPorInput.value = "";
    perdidoMotivoInput.value = "";
    perdidoFollowupInput.value = "";
    perdidoFollowupDataInput.value = "";
    updateStatusSelectColor();
  } else {
    confirmedStatusValue = statusInput.value;
    pagamentoDetailsSection.hidden = true;
    pagamentoFormaInput.value = "";
    pagamentoParcelasInput.value = "";
    valorFechadoInput.value = "";
    dataVencimentoInput.value = "";
    fechadoPorInput.value = "";
    tipoMentoriaInput.value = "";
    formPagamentoFormaInput.value = "";
    formPagamentoParcelasInput.value = "";
    formValorFechadoInput.value = "";
    formDataVencimentoInput.value = "";
    formFechadoPorInput.value = "";
    followupDataField.hidden = true;
    followupDataValueInput.value = "";
    followupDataInput.value = "";
    perdidoMotivoInput.value = "";
    perdidoFollowupInput.value = "";
    perdidoFollowupDataInput.value = "";
    updateStatusSelectColor();
  }
});

/* ---------- Modal de pagamento (ao converter) ---------- */

function updateModalFormaFields() {
  const forma = modalFormaSelect.value;
  modalParcelasField.hidden = !["parcelado_eduzz", "parcelado_sumup", "parcelado_sumup_novo", "sumup_sem_juros"].includes(forma);
  modalRecorrenciaField.hidden = !["recorrente_cartao", "recorrente_sumup_sem_juros", "pix_recorrente"].includes(forma);
  modalRecorrenciaValorField.hidden = forma !== "recorrente_cartao";
  modalDiaPagamentoField.hidden = forma !== "pix_recorrente";
  modalPrimeiroPagamentoField.hidden = !RECORRENTES.includes(forma);
  modalAcordoPagamentoField.hidden = forma !== "a_acertar";
  modalValorPagoField.hidden = forma !== "pix_recorrente";
  modalSinalValorField.hidden = forma !== "sinal";
  modalSinalDataField.hidden = forma !== "sinal";
}

function syncValorFechadoRecorrencia() {
  if (modalFormaSelect.value !== "recorrente_cartao") return;
  const quantidade = Number(modalRecorrenciaQuantidadeInput.value) || 0;
  const valorParcela = Number(modalRecorrenciaValorInput.value) || 0;
  if (quantidade && valorParcela) {
    modalValorFechadoInput.value = (quantidade * valorParcela).toFixed(2);
  }
}

function openPaymentModal() {
  modalFechadoPorSelect.value = fechadoPorInput.value || "Igor";
  modalTipoMentoriaSelect.value = tipoMentoriaInput.value || "Mentoria Titulares";
  modalValorFechadoInput.value = valorFechadoInput.value || "";
  modalDataVencimentoInput.value = dataVencimentoInput.value || "";
  modalFormaSelect.value = pagamentoFormaInput.value || "a_vista";
  modalParcelasSelect.value = pagamentoParcelasInput.value || "2";
  modalDiaPagamentoInput.value = diaPagamentoValueInput.value || "";
  modalPrimeiroPagamentoInput.value = primeiroPagamentoValueInput.value || "";
  modalAcordoPagamentoInput.value = acordoPagamentoValueInput.value || "";
  modalValorPagoInput.value = valorPagoValueInput.value || "";
  if (["recorrente_cartao", "recorrente_sumup_sem_juros", "pix_recorrente"].includes(modalFormaSelect.value)) {
    const quantidade = Number(pagamentoParcelasInput.value) || "";
    modalRecorrenciaQuantidadeInput.value = quantidade;
    modalRecorrenciaValorInput.value =
      quantidade && valorFechadoInput.value ? (Number(valorFechadoInput.value) / quantidade).toFixed(2) : "";
  } else {
    modalRecorrenciaQuantidadeInput.value = "";
    modalRecorrenciaValorInput.value = "";
  }
  updateModalFormaFields();
  paymentModal.hidden = false;
}

function closePaymentModal() {
  paymentModal.hidden = true;
}

modalFormaSelect.addEventListener("change", () => {
  updateModalFormaFields();
  syncValorFechadoRecorrencia();
});

modalRecorrenciaQuantidadeInput.addEventListener("input", syncValorFechadoRecorrencia);
modalRecorrenciaValorInput.addEventListener("input", syncValorFechadoRecorrencia);

followupDataInput.addEventListener("input", () => {
  followupDataValueInput.value = followupDataInput.value;
});

modalConfirmBtn.addEventListener("click", () => {
  fechadoPorInput.value = modalFechadoPorSelect.value;
  tipoMentoriaInput.value = modalTipoMentoriaSelect.value;
  valorFechadoInput.value = modalValorFechadoInput.value;
  dataVencimentoInput.value = modalDataVencimentoInput.value;
  pagamentoFormaInput.value = modalFormaSelect.value;
  if (modalFormaSelect.value === "recorrente_cartao" || modalFormaSelect.value === "recorrente_sumup_sem_juros") {
    pagamentoParcelasInput.value = modalRecorrenciaQuantidadeInput.value;
  } else if (modalFormaSelect.value === "pix_recorrente") {
    pagamentoParcelasInput.value = modalRecorrenciaQuantidadeInput.value;
    diaPagamentoValueInput.value = modalDiaPagamentoInput.value;
    valorPagoValueInput.value = modalValorPagoInput.value;
  } else if (modalFormaSelect.value === "a_acertar") {
    pagamentoParcelasInput.value = "";
    acordoPagamentoValueInput.value = modalAcordoPagamentoInput.value.trim();
  } else if (modalFormaSelect.value === "sinal") {
    valorPagoValueInput.value = modalSinalValorInput.value;
    followupDataInput.value = modalSinalDataInput.value;
    followupDataValueInput.value = modalSinalDataInput.value;
  } else {
    pagamentoParcelasInput.value = modalFormaSelect.value === "a_vista" ? "" : modalParcelasSelect.value;
  }
  if (RECORRENTES.includes(modalFormaSelect.value)) primeiroPagamentoValueInput.value = modalPrimeiroPagamentoInput.value;
  confirmedStatusValue = "convertido";
  statusInput.value = "convertido";
  updateStatusSelectColor();
  closePaymentModal();
});

modalCancelBtn.addEventListener("click", () => {
  statusInput.value = confirmedStatusValue;
  updateStatusSelectColor();
  closePaymentModal();
});

/* ---------- Modal de motivo da perda (ao marcar Perdido) ---------- */

function openLostModal() {
  lostMotivoSelect.value = perdidoMotivoInput.value || "Sem orçamento";
  lostFollowupSelect.value = perdidoFollowupInput.value || "Não";
  lostFollowupDataInput.value = perdidoFollowupDataInput.value || "";
  lostFollowupDataField.hidden = lostFollowupSelect.value !== "Sim";
  lostModal.hidden = false;
}

function closeLostModal() {
  lostModal.hidden = true;
}

lostFollowupSelect.addEventListener("change", () => {
  lostFollowupDataField.hidden = lostFollowupSelect.value !== "Sim";
});

lostConfirmBtn.addEventListener("click", () => {
  perdidoMotivoInput.value = lostMotivoSelect.value;
  perdidoFollowupInput.value = lostFollowupSelect.value;
  perdidoFollowupDataInput.value = lostFollowupSelect.value === "Sim" ? lostFollowupDataInput.value : "";
  confirmedStatusValue = "perdido";
  statusInput.value = "perdido";
  updateStatusSelectColor();
  closeLostModal();
});

lostCancelBtn.addEventListener("click", () => {
  statusInput.value = confirmedStatusValue;
  updateStatusSelectColor();
  closeLostModal();
});

/* ---------- Modal de cancelamento de mentorado ---------- */

function openCancellationModal(mentoradoId) {
  pendingCancellationMentoradoId = mentoradoId;
  cancellationMotivoSelect.value = "";
  cancellationDataInput.value = todayISO();
  cancellationModal.hidden = false;
}

function closeCancellationModal() {
  cancellationModal.hidden = true;
  pendingCancellationMentoradoId = null;
}

cancellationCancelBtn.addEventListener("click", closeCancellationModal);

cancellationConfirmBtn.addEventListener("click", async () => {
  if (!pendingCancellationMentoradoId) return;

  const motivo = cancellationMotivoSelect.value;
  const data = cancellationDataInput.value;

  if (!motivo || !data) {
    alert("Preencha todos os campos obrigatórios");
    return;
  }

  const { error } = await sb.from("leads").update({
    status: "cancelado",
    motivo_cancelamento: motivo,
    data_cancelamento: data
  }).eq("id", pendingCancellationMentoradoId);

  if (error) {
    alert("Erro ao salvar: " + error.message);
    return;
  }

  closeCancellationModal();
  await refreshLeads();
});

function resetForm() {
  form.reset();
  atualizaCriativoField();
  carregarLinksReunioes(null);
  leadIdInput.value = "";
  cadastroDataInput.value = todayISO();
  agendamentoEmInput.value = "";
  pagamentoFormaInput.value = "";
  pagamentoParcelasInput.value = "";
  valorFechadoInput.value = "";
  dataVencimentoInput.value = "";
  fechadoPorInput.value = "";
  tipoMentoriaInput.value = "";
  diaPagamentoValueInput.value = "";
  acordoPagamentoValueInput.value = "";
  primeiroPagamentoValueInput.value = "";
  valorRenovacaoInput.value = "";
  formaRenovacaoInput.value = "";
  dataPagamentoRenovacaoInput.value = "";
  renovacaoPagaInput.checked = false;
  renderRenovacoesExtras();
  document.getElementById("section-leads").classList.remove("modo-mentorado");
  valorPagoValueInput.value = "";
  formValorFechadoInput.value = "";
  formDataVencimentoInput.value = "";
  formFechadoPorInput.value = "";
  formTipoMentoriaInput.value = "";
  formPagamentoFormaInput.value = "";
  formPagamentoParcelasInput.value = "";
  perdidoMotivoInput.value = "";
  perdidoFollowupInput.value = "";
  perdidoFollowupDataInput.value = "";
  followupDataValueInput.value = "";
  followupDataInput.value = "";
  faturamento3mesesInput.value = "";
  faturamento3mesesFieldInput.value = "";
  reuniao3mFeitaInput.checked = false;
  reuniao3mAgendadaInput.checked = false;
  reuniao6mAgendadaInput.checked = false;
  reuniaoOnbFeitaInput.checked = false;
  reuniaoOnbAgendadaInput.checked = false;
  reuniaoOnbDataInput.value = "";
  reuniao3mDataInput.value = "";
  reuniao3mObsInput.value = "";
  reuniao6mFeitaInput.checked = false;
  reuniao6mDataInput.value = "";
  reuniao6mObsInput.value = "";
  faturamento6mesesInput.value = "";
  faturamento3mesesField.hidden = true;
  pagamentoDetailsSection.hidden = true;
  renderStatusOptions("prospect");
  submitBtn.textContent = "Cadastrar lead";
  cancelEditBtn.hidden = true;
}

/* ---------- Utilitários temporários ---------- */

window.updateAllToTitulares = async () => {
  const leads = leadsCache.filter((l) => l.status === "convertido" && l.nome !== "Gisele");
  let updated = 0;
  for (const lead of leads) {
    const { error } = await sb.from("leads").update({ tipo_mentoria: "Mentoria Titulares" }).eq("id", lead.id);
    if (!error) updated++;
  }
  alert(`${updated} mentorados atualizados para Mentoria Titulares`);
  await refreshLeads();
};

/* ---------- Leads do dia ---------- */

function renderLeadsToday(leads) {
  const todayLeads = leads
    .filter((l) => isToday(l.agendamento_em))
    .filter((l) => {
      if (leadsTodayOrigemTab === "fluxo") return l.origem && l.origem.startsWith("Fluxo");
      if (leadsTodayOrigemTab === "organico") return !l.origem || !l.origem.startsWith("Fluxo");
      return true;
    })
    .sort((a, b) => parseTimestamp(a.agendamento_em) - parseTimestamp(b.agendamento_em));
  leadsTodayEmptyState.hidden = todayLeads.length !== 0;

  leadsTodayTbody.innerHTML = todayLeads
    .map((l) => {
      const meta = STATUS_META[l.status];
      return `
        <tr data-id="${l.id}" class="clickable-row">
          <td>${formatDateTimeBR(l.agendamento_em)}</td>
          <td>${avatarNome(l.nome)}</td>
          <td>${escapeHtml(l.instagram || "-")}</td>
          <td>${escapeHtml(l.email || "-")}</td>
          <td>${escapeHtml(l.whatsapp || "-")}</td>
          <td>${escapeHtml(l.profissao)}</td>
          <td><span class="badge" style="background:${meta.bg};color:${meta.text}">${escapeHtml(meta.label)}</span></td>
          <td>${escapeHtml(l.abordado_por)}</td>
          <td>${escapeHtml(l.dificuldade || "-")}</td>
        </tr>
      `;
    })
    .join("");
}

leadsTodayTbody.addEventListener("click", (e) => {
  const row = e.target.closest("tr[data-id]");
  if (!row) return;
  loadLeadIntoForm(leadsCache.find((l) => l.id === row.dataset.id));
  nomeInput.scrollIntoView({ behavior: "smooth", block: "center" });
});

leadsTodayOrigemTabsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".status-tab");
  if (!btn) return;
  leadsTodayOrigemTab = btn.dataset.origem;
  leadsTodayOrigemTabsEl.querySelectorAll(".status-tab").forEach((el) => el.classList.toggle("active", el === btn));
  renderLeadsToday(leadsCache);
});

/* ---------- Faturamento ---------- */

let fatChartMes = null;
let fatChartForma = null;

function renderFaturamentoGraficos(vendas) {
  if (typeof Chart === "undefined") return;

  const porMes = {};
  vendas.forEach((v) => {
    const d = parseTimestamp(v.data_venda || v.created_at);
    if (!d) return;
    const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    porMes[chave] = (porMes[chave] || 0) + v.bruto;
  });
  const chavesMes = Object.keys(porMes).sort();
  const labelsMes = chavesMes.map((c) => {
    const [ano, mes] = c.split("-");
    return `${mes}/${ano}`;
  });
  const valoresMes = chavesMes.map((c) => porMes[c]);

  const porForma = {};
  vendas.forEach((v) => {
    porForma[v.formaLabel] = (porForma[v.formaLabel] || 0) + v.bruto;
  });
  const labelsForma = Object.keys(porForma);
  const valoresForma = labelsForma.map((k) => porForma[k]);

  const corTexto = "#6b7280";
  const cores = ["#22c55e", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4", "#f97316", "#84cc16"];

  if (fatChartMes) fatChartMes.destroy();
  fatChartMes = new Chart(document.getElementById("fat-chart-mes"), {
    type: "bar",
    data: {
      labels: labelsMes,
      datasets: [{ label: "Faturamento bruto (R$)", data: valoresMes, backgroundColor: "#22c55e", borderRadius: 6 }],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: corTexto } },
        y: { ticks: { color: corTexto, callback: (v) => formatBRL(v) }, grid: { color: "#e5e7eb" } },
      },
    },
  });

  if (fatChartForma) fatChartForma.destroy();
  fatChartForma = new Chart(document.getElementById("fat-chart-forma"), {
    type: "doughnut",
    data: {
      labels: labelsForma,
      datasets: [{ data: valoresForma, backgroundColor: cores, borderWidth: 0 }],
    },
    options: {
      plugins: {
        legend: { position: "bottom", labels: { color: corTexto } },
        tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${formatBRL(ctx.raw)}` } },
      },
    },
  });
}

async function carregarParcelasPagas() {
  const { data, error } = await sb.from("parcelas_pagas").select("lead_id, numero, pago_em");
  if (error) {
    console.error(error);
    return;
  }
  parcelasPagas = new Map(data.map((p) => [`${p.lead_id}-${p.numero}`, p.pago_em]));
}

function origemNoFiltroFat(l) {
  if (fatOrigemTab === "fluxo") return !!l.origem && l.origem.startsWith("Fluxo");
  if (fatOrigemTab === "organico") return !l.origem || !l.origem.startsWith("Fluxo");
  return true;
}

function parcelasDoLead(l) {
  const n = Number(l.pagamento_parcelas) || 0;
  const inicio = l.data_primeiro_pagamento || (l.created_at ? isoFromDate(parseTimestamp(l.created_at)) : null);
  if (
    l.status !== "convertido" ||
    !RECORRENTES.includes(l.pagamento_forma) ||
    !inicio ||
    n < 1 ||
    typeof l.valor_fechado !== "number"
  ) {
    return [];
  }
  const primeiro = new Date(inicio + "T00:00:00");
  const hoje = todayISO();
  const automatica = RECORRENTE_AUTOMATICA.includes(l.pagamento_forma);
  const valor = l.valor_fechado / n;
  const lista = [];
  for (let k = 1; k <= n; k++) {
    const data = isoFromDate(addMonthsToDate(primeiro, k - 1));
    const paga = automatica ? data <= hoje : parcelasPagas.has(`${l.id}-${k}`);
    lista.push({ lead: l, numero: k, n, data, valor, automatica, paga, pagoEm: parcelasPagas.get(`${l.id}-${k}`) || null });
  }
  return lista;
}

let renovacoesExtrasCache = [];
const renovacoesExtrasEl = document.getElementById("renovacoes-extras");

async function carregarRenovacoesExtras() {
  const { data, error } = await sb.from("renovacoes").select("*").order("numero", { ascending: true });
  if (error) {
    console.error(error);
    return;
  }
  renovacoesExtrasCache = data;
}

function proximaRenovacaoDe(dataReuniao) {
  if (!dataReuniao) return "";
  return isoFromDate(addMonthsToDate(new Date(dataReuniao + "T00:00:00"), 6));
}

function renovacoesExtrasDoLead(l) {
  return renovacoesExtrasCache
    .filter((r) => r.lead_id === l.id)
    .flatMap((r) => {
      const data = r.data_pagamento || r.data_reuniao;
      if (!r.valor || !r.forma || !data) return [];
      return [
        {
          lead: l,
          numero: r.numero,
          n: 1,
          data,
          valor: Number(r.valor),
          automatica: false,
          paga: !r.data_pagamento || r.paga === true,
          renov: true,
          renovExtra: true,
          forma: r.forma,
        },
      ];
    });
}

function renderRenovacoesExtras() {
  const leadId = leadIdInput.value;
  const lista = leadId ? renovacoesExtrasCache.filter((r) => r.lead_id === leadId) : [];
  renovacoesExtrasEl.innerHTML = lista
    .map(
      (r) => `
      <div class="renovacao-bloco" data-numero="${r.numero}">
        <div class="subsection-title">Renovação ${r.numero}</div>
        <div class="field">
          <label>Data da reunião</label>
          <input type="date" data-campo="data_reuniao" value="${r.data_reuniao || ""}" />
        </div>
        <div class="field">
          <label>Valor (R$)</label>
          <input type="number" min="0" step="0.01" data-campo="valor" value="${r.valor ?? ""}" placeholder="0,00" />
        </div>
        <div class="field">
          <label>Forma de pagamento</label>
          <select data-campo="forma">${formaRenovacaoInput.innerHTML}</select>
        </div>
        <div class="field">
          <label>Data do pagamento agendado (vazio = pago na reunião)</label>
          <input type="date" data-campo="data_pagamento" value="${r.data_pagamento || ""}" />
        </div>
        <div class="field">
          <label><input type="checkbox" data-campo="paga" ${r.paga ? "checked" : ""} /> Pagamento confirmado</label>
        </div>
        <div class="field">
          <label>Próxima renovação (automática: 6 meses)</label>
          <input type="date" disabled value="${proximaRenovacaoDe(r.data_reuniao)}" />
        </div>
        <div class="field">
          <button type="button" class="btn btn-primary btn-small" data-salvar-renov="${r.numero}">Salvar renovação ${r.numero}</button>
        </div>
      </div>`
    )
    .join("");
  renovacoesExtrasEl.querySelectorAll("select[data-campo='forma']").forEach((sel, i) => {
    sel.value = lista[i].forma || "";
  });
}

document.getElementById("add-renovacao-btn").addEventListener("click", async () => {
  const leadId = leadIdInput.value;
  if (!leadId) {
    alert("Abra um mentorado para adicionar renovação.");
    return;
  }
  const existentes = renovacoesExtrasCache.filter((r) => r.lead_id === leadId);
  const numero = Math.max(1, ...existentes.map((r) => r.numero)) + 1;
  const anterior = existentes[existentes.length - 1];
  const base = numero === 2 ? dataRenovacaoInput.value : proximaRenovacaoDe(anterior?.data_reuniao);
  const { error } = await sb.from("renovacoes").insert([{ lead_id: leadId, numero, data_reuniao: base || null }]);
  if (error) {
    alert("Erro ao adicionar renovação: " + error.message);
    return;
  }
  await carregarRenovacoesExtras();
  renderRenovacoesExtras();
});

renovacoesExtrasEl.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-salvar-renov]");
  if (!btn) return;
  const bloco = btn.closest(".renovacao-bloco");
  const campo = (nome) => bloco.querySelector(`[data-campo="${nome}"]`);
  const registro = {
    lead_id: leadIdInput.value,
    numero: Number(btn.dataset.salvarRenov),
    data_reuniao: campo("data_reuniao").value || null,
    valor: campo("valor").value ? Number(campo("valor").value) : null,
    forma: campo("forma").value || null,
    data_pagamento: campo("data_pagamento").value || null,
    paga: campo("paga").checked,
  };
  const { error } = await sb.from("renovacoes").upsert([registro], { onConflict: "lead_id,numero" });
  if (error) {
    alert("Erro ao salvar renovação: " + error.message);
    return;
  }
  await refreshLeads();
});

function renovacaoDoLead(l) {
  const valor = Number(l.valor_renovacao) || 0;
  const data = l.data_pagamento_renovacao || l.reuniao_6m_data;
  if (l.status !== "convertido" || !valor || !l.forma_renovacao || !data) return [];
  const paga = !l.data_pagamento_renovacao || l.renovacao_paga === true;
  return [{ lead: l, numero: 1, n: 1, data, valor, automatica: false, paga, renov: true, forma: l.forma_renovacao }];
}

let dataEntradaAtual = null;

function aplicarRotulosTipo() {
  const eme = formTipoMentoriaInput.value === "Mentoria Eméritos";
  const meses = eme ? 12 : 6;
  document.querySelector("#reuniao6m-details-section > .subsection-title").textContent = `Reunião de ${meses} meses`;
  document.querySelector('label[for="faturamento-6meses-input"]').textContent = `Faturamento - ${meses} meses (R$)`;
  document.querySelector('label[for="reuniao-6m-obs"]').textContent = `Observações da reunião de ${meses} meses`;
  document.querySelector('label[for="reuniao-6m-data"]').textContent = "Data da reunião";
}

function atualizarProximaRenovacao() {
  aplicarRotulosTipo();
  const renovou = renovouInput.value === "true" ? true : renovouInput.value === "false" ? false : null;
  document.getElementById("material-final-field").hidden = renovou !== false;
  const meses = mesesCicloMentoria(formTipoMentoriaInput.value, renovou);
  document.querySelector('label[for="data-renovacao"]').textContent = `Próxima renovação (automática: ${meses} meses da entrada)`;
  if (!dataEntradaAtual) return;
  const entrada = new Date(dataEntradaAtual.getFullYear(), dataEntradaAtual.getMonth(), dataEntradaAtual.getDate());
  dataRenovacaoInput.value = isoFromDate(addMonthsToDate(entrada, meses));
}

formTipoMentoriaInput.addEventListener("change", atualizarProximaRenovacao);
renovouInput.addEventListener("change", atualizarProximaRenovacao);

let evolucaoAlunosChart = null;
let evolucaoFaturamentoChart = null;

function renderEvolucaoGrafico() {
  if (typeof Chart === "undefined") return;
  const v = (id) => Number(document.getElementById(id).value) || 0;
  const labels = ["Entrada", "3 meses", "Renovação 6m"];
  const presencial = [v("alunos-presencial"), v("alunos-presencial-3m"), v("alunos-presencial-6m")];
  const online = [v("alunos-online"), v("alunos-online-3m"), v("alunos-online-6m")];
  const faturamento = [v("faturamento-atual"), v("faturamento-3meses-input"), v("faturamento-6meses-input")];
  if (evolucaoAlunosChart) evolucaoAlunosChart.destroy();
  if (evolucaoFaturamentoChart) evolucaoFaturamentoChart.destroy();
  evolucaoAlunosChart = new Chart(document.getElementById("evolucao-alunos"), {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "Presencial", data: presencial, backgroundColor: "#111827", borderRadius: 4 },
        { label: "Online", data: online, backgroundColor: "#2563eb", borderRadius: 4 },
      ],
    },
    options: {
      plugins: { legend: { position: "bottom" } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#e5e7eb" } } },
    },
  });
  evolucaoFaturamentoChart = new Chart(document.getElementById("evolucao-faturamento"), {
    type: "bar",
    data: {
      labels,
      datasets: [{ label: "Faturamento (R$)", data: faturamento, backgroundColor: "#16a34a", borderRadius: 4 }],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, grid: { color: "#e5e7eb" } } },
    },
  });
}

["alunos-presencial", "alunos-online", "alunos-presencial-3m", "alunos-online-3m", "alunos-presencial-6m", "alunos-online-6m", "faturamento-atual", "faturamento-3meses-input", "faturamento-6meses-input"].forEach((id) => {
  document.getElementById(id).addEventListener("input", renderEvolucaoGrafico);
});

function parcelaParaFaturamento(p) {
  const forma = p.forma || p.lead.pagamento_forma;
  const meta = FORMA_PAGAMENTO_META[forma] || FORMA_PAGAMENTO_META.a_vista;
  const bruto = p.valor;
  const liquido = Math.max(0, bruto - bruto * meta.taxaPercentual - meta.taxaFixa);
  const taxa = bruto ? (bruto - liquido) / bruto : 0;
  return {
    ...p.lead,
    formaKey: forma,
    formaLabel: meta.label,
    taxa,
    bruto,
    bruteTotal: bruto,
    liquido,
    data_venda: p.pagoEm || p.data,
    pagamento_parcelas: p.renov ? "Renovação" : `${p.numero}/${p.n}`,
  };
}

function renderParcelasTabela(parcelas) {
  const tbody = document.getElementById("fat-parcelas-tbody");
  document.getElementById("fat-parcelas-empty").hidden = parcelas.length !== 0;
  tbody.innerHTML = parcelas
    .map((p) => {
      const dataAgendada = formatDateBR(p.data);
      const situacao = p.paga
        ? p.automatica
          ? `Cobrado em ${dataAgendada}`
          : `Pago em ${formatDateBR(p.pagoEm || p.data)}`
        : p.automatica
        ? `Agendado para ${dataAgendada} (automático)`
        : `Agendado para ${dataAgendada}`;
      const cor = p.paga ? "background:#dcfce7;color:#166534" : "background:#fef3c7;color:#92400e";
      const acao = p.renov
        ? p.paga
          ? ""
          : `<button type="button" class="btn btn-primary btn-small" data-parcela-acao="${p.renovExtra ? "renov-extra" : "renov"}" data-lead="${p.lead.id}" data-numero="${p.numero}">Confirmar pagamento</button>`
        : p.automatica
        ? ""
        : `<div class="pago-controle"><label class="pago-check"><input type="checkbox" data-parcela-acao="toggle" data-lead="${p.lead.id}" data-numero="${p.numero}" ${p.paga ? "checked" : ""} /> Pago</label><input type="date" class="pago-data" data-parcela-acao="data" data-lead="${p.lead.id}" data-numero="${p.numero}" value="${p.pagoEm || ""}" ${p.paga ? "" : "disabled"} /></div>`;
      return `
        <tr>
          <td>${avatarNome(p.lead.nome)}</td>
          <td>${p.renov ? (p.renovExtra ? `Renovação ${p.numero}` : "Renovação 1") : `${p.numero}/${p.n}`}</td>
          <td>${formatDateBR(p.data)}</td>
          <td>${escapeHtml(FORMA_PAGAMENTO_META[p.lead.pagamento_forma]?.label || "-")}</td>
          <td style="text-align:right">${formatBRL(p.valor)}</td>
          <td><span class="situacao-pill" style="${cor}">${situacao}</span></td>
          <td>${acao}</td>
        </tr>`;
    })
    .join("");
}

// Regra: ao marcar uma parcela como paga, as anteriores em aberto também ficam como pagas
async function marcarParcelasAnteriores(leadId, numero) {
  const lead = leadsCache.find((l) => l.id === leadId);
  if (!lead) return { error: null };
  const anteriores = parcelasDoLead(lead)
    .filter((p) => p.numero < numero && !p.paga && !p.automatica)
    .map((p) => ({ lead_id: leadId, numero: p.numero, pago_em: todayISO() }));
  if (!anteriores.length) return { error: null };
  return sb.from("parcelas_pagas").upsert(anteriores, { onConflict: "lead_id,numero" });
}

document.getElementById("fat-parcelas-tbody").addEventListener("change", async (e) => {
  const el = e.target.closest("[data-parcela-acao='toggle'], [data-parcela-acao='data']");
  if (!el) return;
  const leadId = el.dataset.lead;
  const numero = Number(el.dataset.numero);
  let resultado;
  if (el.dataset.parcelaAcao === "toggle" && el.checked) {
    const anteriores = await marcarParcelasAnteriores(leadId, numero);
    if (anteriores.error) {
      alert("Erro ao atualizar parcelas anteriores: " + anteriores.error.message);
      return;
    }
  }
  if (el.dataset.parcelaAcao === "toggle") {
    resultado = el.checked
      ? await sb.from("parcelas_pagas").upsert([{ lead_id: leadId, numero, pago_em: todayISO() }], { onConflict: "lead_id,numero" })
      : await sb.from("parcelas_pagas").delete().eq("lead_id", leadId).eq("numero", numero);
  } else {
    if (!el.value) return;
    resultado = await sb.from("parcelas_pagas").update({ pago_em: el.value }).eq("lead_id", leadId).eq("numero", numero);
  }
  if (resultado.error) {
    alert("Erro ao atualizar parcela: " + resultado.error.message);
    return;
  }
  await refreshLeads();
});

document.getElementById("fat-parcelas-tbody").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-parcela-acao]");
  if (!btn) return;
  const leadId = btn.dataset.lead;
  const numero = Number(btn.dataset.numero);
  if (btn.dataset.parcelaAcao === "renov-extra") {
    const r = await sb.from("renovacoes").update({ paga: true }).eq("lead_id", leadId).eq("numero", numero);
    if (r.error) {
      alert("Erro ao confirmar pagamento: " + r.error.message);
      return;
    }
    await refreshLeads();
    return;
  }
  if (btn.dataset.parcelaAcao === "renov") {
    const r = await sb.from("leads").update({ renovacao_paga: true }).eq("id", leadId);
    if (r.error) {
      alert("Erro ao confirmar pagamento: " + r.error.message);
      return;
    }
    await refreshLeads();
    return;
  }
  if (btn.dataset.parcelaAcao === "pagar") {
    const anteriores = await marcarParcelasAnteriores(leadId, numero);
    if (anteriores.error) {
      alert("Erro ao atualizar parcelas anteriores: " + anteriores.error.message);
      return;
    }
  }
  const resultado =
    btn.dataset.parcelaAcao === "pagar"
      ? await sb.from("parcelas_pagas").insert([{ lead_id: leadId, numero, pago_em: todayISO() }])
      : await sb.from("parcelas_pagas").delete().eq("lead_id", leadId).eq("numero", numero);
  if (resultado.error) {
    alert("Erro ao atualizar parcela: " + resultado.error.message);
    return;
  }
  await refreshLeads();
});

function renderFaturamento(leads) {
  const startDate = fatDataInicialInput.value;
  const endDate = fatDataFinalInput.value;
  if (!startDate || !endDate) return;

  const start = new Date(startDate + "T00:00:00");
  const end = new Date(endDate + "T23:59:59");

  const vendasNormais = leads
    .filter((l) => !RECORRENTES.includes(l.pagamento_forma))
    .filter((l) => l.status === "convertido" && typeof l.valor_fechado === "number")
    .filter((l) => {
      if (fatOrigemTab === "fluxo") return l.origem && l.origem.startsWith("Fluxo");
      if (fatOrigemTab === "organico") return !l.origem || !l.origem.startsWith("Fluxo");
      return true;
    })
    .filter((l) => {
      const d = parseTimestamp(l.data_venda || l.created_at);
      return d && d >= start && d <= end;
    })
    .map((l) => {
      const formaKey = l.pagamento_forma || "a_vista";
      const meta = FORMA_PAGAMENTO_META[formaKey] || FORMA_PAGAMENTO_META.a_vista;
      const isRecorrente = formaKey === "recorrente_cartao";
      const isSinal = formaKey === "sinal";
      const bruto = formaKey === "a_acertar" ? 0 : isSinal
        ? Number(l.valor_pago ?? l.pagamento_parcelas) || 0
        : formaKey === "pix_recorrente"
        ? Number(l.valor_pago) || 0
        : isRecorrente
        ? l.valor_fechado / (l.pagamento_parcelas || 1)
        : l.valor_fechado;
      const bruteTotal = isRecorrente ? l.valor_fechado : bruto;
      const ciclos = isRecorrente ? 1 : (meta.taxaFixaPorCiclo ? l.pagamento_parcelas || 1 : 1);
      const liquido = Math.max(0, bruto - bruto * meta.taxaPercentual - meta.taxaFixa * ciclos);
      const taxa = bruto ? (bruto - liquido) / bruto : 0;
      return { ...l, formaKey, formaLabel: meta.label, taxa, bruto, bruteTotal, liquido };
    })
    .sort((a, b) => parseTimestamp(b.data_venda || b.created_at) - parseTimestamp(a.data_venda || a.created_at));

  const parcelasPeriodo = leads
    .flatMap((l) => [...parcelasDoLead(l), ...renovacaoDoLead(l), ...renovacoesExtrasDoLead(l)])
    .filter((p) => {
      // Parcela paga entra no período pela data do pagamento registrado; as demais pela data prevista
      const dataRef = p.paga && p.pagoEm ? p.pagoEm : p.data;
      return dataRef >= startDate && dataRef <= endDate && origemNoFiltroFat(p.lead);
    })
    .sort((a, b) => a.data.localeCompare(b.data));
  const vendas = [...vendasNormais, ...parcelasPeriodo.filter((p) => p.paga).map(parcelaParaFaturamento)].sort(
    (a, b) => parseTimestamp(b.data_venda || b.created_at) - parseTimestamp(a.data_venda || a.created_at)
  );
  renderParcelasTabela(parcelasPeriodo);

  const faturamentoBruto = vendas.reduce((sum, v) => sum + v.bruto, 0);
  const faturamentoLiquido = vendas.reduce((sum, v) => sum + v.liquido, 0);
  const quantidadeVendas = vendas.length;
  const ticketMedio = quantidadeVendas ? faturamentoBruto / quantidadeVendas : 0;

  const todasReunioesFeitas = leads
    .filter((l) => l.status === "convertido" || l.status === "perdido")
    .filter((l) => {
      if (fatOrigemTab === "fluxo") return l.origem && l.origem.startsWith("Fluxo");
      if (fatOrigemTab === "organico") return !l.origem || !l.origem.startsWith("Fluxo");
      return true;
    })
    .filter((l) => {
      const d = parseTimestamp(l.agendamento_em || l.data_venda || l.created_at);
      return d && d >= start && d <= end;
    }).length;

  fatResumoEl.innerHTML = [
    { label: "Faturamento Bruto", value: formatBRL(faturamentoBruto) },
    { label: "Faturamento Líquido", value: formatBRL(faturamentoLiquido) },
    { label: "Quantidade de Vendas", value: quantidadeVendas },
    { label: "Ticket Médio", value: formatBRL(ticketMedio) },
    { label: "Total de Reuniões Feitas", value: todasReunioesFeitas },
  ]
    .map(
      (t) => `
        <div class="summary-tile">
          <span class="label">${t.label}</span>
          <span class="value">${t.value}</span>
        </div>
      `
    )
    .join("");

  fatFormasTbody.innerHTML = Object.keys(FORMA_PAGAMENTO_META)
    .map((key) => {
      const meta = FORMA_PAGAMENTO_META[key];
      const grupo = vendas.filter((v) => v.formaKey === key);
      const quantidade = grupo.length;
      const bruto = grupo.reduce((sum, v) => sum + v.bruto, 0);
      const liquido = grupo.reduce((sum, v) => sum + v.liquido, 0);
      const isRecorrente = key === "recorrente_cartao";
      const bruteTotal = isRecorrente ? grupo.reduce((sum, v) => sum + v.bruteTotal, 0) : 0;
      const mediaParcelas =
        key === "a_vista"
          ? "-"
          : quantidade
          ? (grupo.reduce((sum, v) => sum + (v.pagamento_parcelas || 1), 0) / quantidade).toFixed(1) + "x"
          : "-";
      const observacao = isRecorrente && bruteTotal ? `Valor total da venda: ${formatBRL(bruteTotal)}` : "-";
      return `
        <tr>
          <td>${meta.label}</td>
          <td>${quantidade}</td>
          <td>${formatBRL(bruto)}</td>
          <td>${formatBRL(liquido)}</td>
          <td>${mediaParcelas}</td>
          <td>${observacao}</td>
        </tr>
      `;
    })
    .join("");

  const tiposComVendas = vendas.some((v) => !v.tipo_mentoria) ? [...TIPOS_MENTORIA, null] : TIPOS_MENTORIA;
  fatMentoriaTbody.innerHTML = tiposComVendas
    .map((tipo) => {
      const grupo = vendas.filter((v) => (v.tipo_mentoria || null) === tipo);
      const quantidade = grupo.length;
      const bruto = grupo.reduce((sum, v) => sum + v.bruto, 0);
      const liquido = grupo.reduce((sum, v) => sum + v.liquido, 0);
      return `
        <tr>
          <td>${tipo ? escapeHtml(tipo) : "Não informado"}</td>
          <td>${quantidade}</td>
          <td>${formatBRL(bruto)}</td>
          <td>${formatBRL(liquido)}</td>
        </tr>
      `;
    })
    .join("");

  renderFaturamentoGraficos(vendas);

  fatTransacoesEmptyState.hidden = vendas.length !== 0;
  fatTransacoesTbody.innerHTML = vendas
    .map(
      (v) => `
        <tr>
          <td>${avatarNome(v.nome)}</td>
          <td><span class="situacao-pill" style="background:#ecfeff;color:#155e75">${escapeHtml(v.origem || "-")}</span></td>
          <td>${mentoriaBadge(v.tipo_mentoria)}</td>
          <td>${pessoaBadge(v.abordado_por)}</td>
          <td>${pessoaBadge(v.fechado_por)}</td>
          <td>${formatBRL(v.bruto)}</td>
          <td><span class="situacao-pill" style="background:#f3f4f6;color:#374151">${v.formaLabel}</span></td>
          <td>${v.pagamento_parcelas || "-"}</td>
          <td>${formatBRL(v.liquido)}</td>
          <td>${formatDateBR(v.data_venda || v.created_at)}</td>
        </tr>
      `
    )
    .sort((a, b) => parseTimestamp(b.data_venda || b.created_at) - parseTimestamp(a.data_venda || a.created_at))
    .join("");
}

fatAtualizarBtn.addEventListener("click", () => renderFaturamento(leadsCache));

fatOrigemTabsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".status-tab");
  if (!btn) return;
  fatOrigemTab = btn.dataset.origem;
  fatOrigemTabsEl.querySelectorAll(".status-tab").forEach((el) => el.classList.toggle("active", el === btn));
  renderFaturamento(leadsCache);
});

/* ---------- Renovações próximas ---------- */

function daysUntil(dateStr) {
  const today = new Date(todayISO() + "T00:00:00");
  const target = new Date(dateStr + "T00:00:00");
  return Math.round((target - today) / 86400000);
}

function mesesCicloMentoria(tipo, renovou) {
  const ciclo = tipo === "Mentoria Eméritos" ? 12 : 6;
  return renovou === true ? ciclo * 2 : ciclo;
}

function prazoRenovacao(l) {
  if (!l.created_at) return l.data_vencimento;
  const entrada = parseTimestamp(l.created_at);
  const entradaLocal = new Date(entrada.getFullYear(), entrada.getMonth(), entrada.getDate());
  return isoFromDate(addMonthsToDate(entradaLocal, mesesCicloMentoria(l.tipo_mentoria, l.renovou)));
}

function renderRenewals(leads) {
  const upcoming = leads
    .filter((l) => l.status === "convertido" && l.renovou !== true && l.renovou !== false)
    .map((l) => ({ ...l, prazo: prazoRenovacao(l) }))
    .filter((l) => l.prazo)
    .map((l) => ({ ...l, diasRestantes: daysUntil(l.prazo) }))
    .filter((l) => l.diasRestantes <= 15)
    .sort((a, b) => a.diasRestantes - b.diasRestantes);

  renewalsEmptyState.hidden = upcoming.length !== 0;

  renewalsTbody.innerHTML = upcoming
    .map((l) => {
      const urgente = l.diasRestantes <= 5;
      return `
        <tr class="clickable-row" data-id="${l.id}">
          <td>${avatarNome(l.nome)}</td>
          <td>${escapeHtml(l.email || "-")}</td>
          <td>${escapeHtml(l.whatsapp || "-")}</td>
          <td>${escapeHtml(l.tipo_mentoria || "-")}</td>
          <td>${formatDateBR(l.prazo)}</td>
          <td><span class="badge" style="background:${urgente ? "#ef4444" : "#fb923c"};color:#ffffff">${l.diasRestantes}</span></td>
        </tr>
      `;
    })
    .join("");
}

/* ---------- Alertas de reuniões e renovações ---------- */

const ALERTA_ANTECEDENCIA_DIAS = 20;
const ALERTA_3M_ENTRADA_A_PARTIR_DE = "2026-09-04";

function addMonthsToDate(date, months) {
  return new Date(date.getFullYear(), date.getMonth() + months, date.getDate());
}

function isoFromDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function alertasReuniao(leads, meses, feitaKey, limiteDias = ALERTA_ANTECEDENCIA_DIAS) {
  return leads
    .filter((l) => l.status === "convertido" && l.created_at && l[feitaKey] !== true)
    .map((l) => {
      const entrada = parseTimestamp(l.created_at);
      const entradaLocal = new Date(entrada.getFullYear(), entrada.getMonth(), entrada.getDate());
      const prevista = isoFromDate(addMonthsToDate(entradaLocal, meses));
      return { lead: l, entrada: isoFromDate(entradaLocal), prevista, dias: daysUntil(prevista) };
    })
    .filter((a) => a.dias <= limiteDias)
    .sort((a, b) => a.dias - b.dias);
}

function nomeAlertaCell(l) {
  const detalhes = [l.profissao, l.instagram].filter(Boolean).map(escapeHtml).join(" · ");
  return `<div class="nome-alerta">${avatarNome(l.nome)}${detalhes ? `<small>${detalhes}</small>` : ""}</div>`;
}

function contatoAlertaCell(l) {
  const digits = (l.whatsapp || "").replace(/\D/g, "");
  const numero = digits.length >= 12 ? digits : `55${digits}`;
  const whatsapp = digits
    ? `<a href="https://wa.me/${numero}" target="_blank" rel="noopener">${escapeHtml(l.whatsapp)}</a>`
    : "-";
  return `${whatsapp}<br /><small>${escapeHtml(l.email || "-")}</small>`;
}

function situacaoBadge(dias) {
  const texto = dias < 0 ? `Atrasada há ${-dias} dias` : dias === 0 ? "Vence hoje" : `Faltam ${dias} dias`;
  const estilo = dias <= 15 ? "background:#fee2e2;color:#b91c1c" : "background:#ffedd5;color:#9a3412";
  return `<span class="situacao-pill" style="${estilo}">${texto}</span>`;
}

let alertasContagem = { m3: 0, m6: 0, m12: 0 };

function agendaControle(l, tipo) {
  const agendada = l[`reuniao_${tipo}_agendada`] === true;
  const data = l[`reuniao_${tipo}_data`] || "";
  return `<div class="agenda-controle">
    <label><input type="checkbox" data-agenda-id="${l.id}" data-agenda-tipo="${tipo}" data-agenda-campo="check" ${agendada ? "checked" : ""} /> Agendada</label>
    <input type="date" data-agenda-id="${l.id}" data-agenda-tipo="${tipo}" data-agenda-campo="data" value="${data}" />
  </div>`;
}

function agendaData(l, tipo) {
  const data = l[`reuniao_${tipo}_data`] || "";
  return `<div class="agenda-controle">
    <input type="date" data-agenda-id="${l.id}" data-agenda-tipo="${tipo}" data-agenda-campo="data" value="${data}" />
  </div>`;
}

document.getElementById("section-alertas").addEventListener("change", async (e) => {
  const el = e.target.closest("[data-agenda-id]");
  if (!el) return;
  const tipo = el.dataset.agendaTipo;
  const campo = el.dataset.agendaCampo === "check" ? `reuniao_${tipo}_agendada` : `reuniao_${tipo}_data`;
  const valor = el.dataset.agendaCampo === "check" ? el.checked : el.value || null;
  const { error } = await sb.from("leads").update({ [campo]: valor }).eq("id", el.dataset.agendaId);
  if (error) {
    alert("Erro ao salvar agendamento: " + error.message);
    return;
  }
  await refreshLeads();
});

const STATUS_RENOVACAO = [
  ["", "Selecione..."],
  ["mensagem_form_datas", "Mandei mensagem com form + datas"],
  ["preencheu_escolheu_data", "Preencheu form e escolheu data"],
  ["preencheu_sem_data", "Preencheu form e não escolheu data"],
];

function statusRenovacaoSelect(l) {
  return `<select class="onb-select" data-status-renov="${l.id}">${STATUS_RENOVACAO.map(
    ([v, t]) => `<option value="${v}" ${(l.status_renovacao || "") === v ? "selected" : ""}>${t}</option>`
  ).join("")}</select>`;
}

document.getElementById("section-alertas").addEventListener("change", async (e) => {
  const el = e.target.closest("select[data-status-renov]");
  if (!el) return;
  const { error } = await sb.from("leads").update({ status_renovacao: el.value || null }).eq("id", el.dataset.statusRenov);
  if (error) {
    alert("Erro ao salvar status: " + error.message);
    return;
  }
  await refreshLeads();
});

function renderAlertas(leads) {
  const titulares = leads.filter((l) => l.tipo_mentoria === "Mentoria Titulares");
  const emeritos = leads.filter((l) => l.tipo_mentoria === "Mentoria Eméritos");
  const entradaMinima = new Date(ALERTA_3M_ENTRADA_A_PARTIR_DE + "T00:00:00");
  const titularesComReuniao3m = titulares.filter((l) => {
    const entrada = parseTimestamp(l.created_at);
    return entrada && entrada >= entradaMinima;
  });
  const reunioes3m = alertasReuniao(titularesComReuniao3m, 3, "reuniao_3m_feita", 30);
  const reunioes12m = emeritos
    .filter((l) => l.renovou !== false && l.created_at)
    .map((l) => {
      const entrada = parseTimestamp(l.created_at);
      const base = new Date(entrada.getFullYear(), entrada.getMonth(), entrada.getDate());
      const hoje = new Date(todayISO() + "T00:00:00");
      let k = 1;
      let proximo = addMonthsToDate(base, 12 * k);
      while (proximo < hoje) {
        k++;
        proximo = addMonthsToDate(base, 12 * k);
      }
      const prevista = isoFromDate(proximo);
      return { lead: l, entrada: isoFromDate(base), prevista, dias: daysUntil(prevista) };
    })
    .filter((a) => a.dias <= ALERTA_ANTECEDENCIA_DIAS)
    .sort((a, b) => a.dias - b.dias);
  const reunioes6m = alertasReuniao(
    titulares.filter((l) => l.renovou !== true && l.renovou !== false),
    6,
    "reuniao_6m_feita"
  );

  alertasContagem = { m3: reunioes3m.length, m6: reunioes6m.length, m12: reunioes12m.length };
  carregarLinksTodos().then(() => renderCronograma(leads));
  document.getElementById("alert-3m-empty").hidden = reunioes3m.length !== 0;
  document.getElementById("alert-3m-tbody").innerHTML = reunioes3m
    .map((a) => `
      <tr class="clickable-row" data-id="${a.lead.id}">
        <td>${nomeAlertaCell(a.lead)}</td>
        <td>${contatoAlertaCell(a.lead)}</td>
        <td>${formatDateBR(a.entrada)}</td>
        <td>${formatDateBR(a.prevista)}</td>
        <td>${situacaoBadge(a.dias)}</td>
              <td>${agendaControle(a.lead, "3m")}</td>
      </tr>`)
    .join("");

  document.getElementById("alert-6m-empty").hidden = reunioes6m.length !== 0;
  document.getElementById("alert-6m-tbody").innerHTML = reunioes6m
    .map((a) => `
      <tr class="clickable-row" data-id="${a.lead.id}">
        <td>${nomeAlertaCell(a.lead)}</td>
        <td>${contatoAlertaCell(a.lead)}</td>
        <td>${formatDateBR(a.prevista)}</td>
        <td>${situacaoBadge(a.dias)}</td>
              <td>${agendaData(a.lead, "6m")}</td>
              <td>${statusRenovacaoSelect(a.lead)}</td>
      </tr>`)
    .join("");

  document.getElementById("alert-12m-empty").hidden = reunioes12m.length !== 0;
  document.getElementById("alert-12m-tbody").innerHTML = reunioes12m
    .map((a) => `
      <tr class="clickable-row" data-id="${a.lead.id}">
        <td>${nomeAlertaCell(a.lead)}</td>
        <td>${contatoAlertaCell(a.lead)}</td>
        <td>${formatDateBR(a.entrada)}</td>
        <td>${formatDateBR(a.prevista)}</td>
        <td>${situacaoBadge(a.dias)}</td>
      </tr>`)
    .join("");
}

document.getElementById("section-alertas").addEventListener("click", (e) => {
  if (e.target.closest("a, input, label, select")) return;
  const row = e.target.closest("tr[data-id]");
  if (!row) return;
  loadLeadIntoForm(leadsCache.find((l) => l.id === row.dataset.id));
  document.querySelector('.nav-tab[data-section="leads"]').click();
  window.scrollTo(0, 0);
});

/* ---------- Custo de tráfego (Fluxo) ---------- */

function getCurrentCostPeriodDates() {
  const now = new Date();
  const day = now.getDate();
  const start = day >= 15 ? new Date(now.getFullYear(), now.getMonth(), 15) : new Date(now.getFullYear(), now.getMonth() - 1, 15);
  const end = day >= 15 ? new Date(now.getFullYear(), now.getMonth() + 1, 15) : new Date(now.getFullYear(), now.getMonth(), 15);
  const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { start: toISO(start), end: toISO(end) };
}

let custoChart = null;

function renderCustoGrafico(fluxoPeriodo) {
  if (typeof Chart === "undefined") return;
  const statusKeys = ["agendado", "follow_up", "convertido", "formacao", "nao_compareceu", "nao_respondeu", "desqualificado", "perdido", "desistencia"];
  const labels = ["Agendado", "Follow up", "Convertido", "Formação", "Não compareceu", "Não respondeu", "Desqualificado", "Perdido", "Desistência"];
  const dados = statusKeys.map((k) => fluxoPeriodo.filter((l) => l.status === k).length);
  if (custoChart) custoChart.destroy();
  custoChart = new Chart(document.getElementById("cust-chart"), {
    type: "bar",
    data: { labels, datasets: [{ label: "Leads", data: dados, backgroundColor: "#2563eb", borderRadius: 4 }] },
    options: {
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#e5e7eb" } } },
    },
  });
}

function renderCusto(leads) {
  const startDate = custoDataInicialInput.value;
  const endDate = custoDataFinalInput.value;
  if (!startDate || !endDate) return;

  const start = new Date(startDate + "T00:00:00");
  const end = new Date(endDate + "T23:59:59");
  const valorInvestido = Number(custoValorInvestidoInput.value) || 0;

  const fluxoPeriodo = leads.filter((l) => {
    if (!l.origem || !l.origem.startsWith("Fluxo")) return false;
    const d = parseTimestamp(l.agendamento_em);
    return d && d >= start && d <= end;
  });

  const totalAgendamentos = fluxoPeriodo.length;
  const totalVendas = fluxoPeriodo.filter((l) => l.status === "convertido").length;
  const totalReunioesFeitas = fluxoPeriodo.filter((l) => l.status === "convertido" || l.status === "perdido").length;
  const totalDesqualificados = fluxoPeriodo.filter((l) => l.status === "desqualificado").length;
  const totalAgendamentoQualificado = totalAgendamentos - totalDesqualificados;
  const totalNoShow = fluxoPeriodo.filter((l) => l.status === "nao_compareceu" || l.status === "nao_respondeu").length;
  const totalCompareceu = fluxoPeriodo.filter((l) => l.status === "convertido" || l.status === "perdido" || l.status === "follow_up").length;

  const taxaConversao = totalAgendamentos ? ((totalVendas / totalAgendamentos) * 100).toFixed(1) : "0.0";
  const taxaComparecimento = totalAgendamentos ? ((totalCompareceu / totalAgendamentos) * 100).toFixed(1) : "0.0";
  const taxaDesqualificacao = totalAgendamentos ? ((totalDesqualificados / totalAgendamentos) * 100).toFixed(1) : "0.0";
  const taxaNoShow = totalAgendamentos ? ((totalNoShow / totalAgendamentos) * 100).toFixed(1) : "0.0";

  const custoPor = (total) => (total ? valorInvestido / total : 0);

  custoResumoEl.innerHTML = [
    { label: "Total de agendamentos", value: totalAgendamentos },
    { label: "Custo por agendamento", value: formatBRL(custoPor(totalAgendamentos)) },
    { label: "Total de vendas", value: totalVendas },
    { label: "Taxa de conversão", value: `${taxaConversao}%` },
    { label: "Taxa de comparecimento", value: `${taxaComparecimento}%` },
    { label: "Taxa de desqualificação", value: `${taxaDesqualificacao}%` },
    { label: "Taxa de no-show", value: `${taxaNoShow}%` },
    { label: "Custo por venda", value: formatBRL(custoPor(totalVendas)) },
    { label: "Total de reuniões feitas", value: totalReunioesFeitas },
    { label: "Custo por reunião feita", value: formatBRL(custoPor(totalReunioesFeitas)) },
    { label: "Total de agendamento qualificado", value: totalAgendamentoQualificado },
    { label: "Custo por agendamento qualificado", value: formatBRL(custoPor(totalAgendamentoQualificado)) },
    { label: "Total de no show", value: totalNoShow },
  ]
    .map(
      (t) => `
        <div class="summary-tile">
          <span class="label">${t.label}</span>
          <span class="value">${t.value}</span>
        </div>
      `
    )
    .join("");

  const statusBreakdown = {
    agendado: fluxoPeriodo.filter((l) => l.status === "agendado").length,
    convertido: fluxoPeriodo.filter((l) => l.status === "convertido").length,
    nao_compareceu: fluxoPeriodo.filter((l) => l.status === "nao_compareceu").length,
    nao_respondeu: fluxoPeriodo.filter((l) => l.status === "nao_respondeu").length,
    desqualificado: fluxoPeriodo.filter((l) => l.status === "desqualificado").length,
    follow_up: fluxoPeriodo.filter((l) => l.status === "follow_up").length,
    perdido: fluxoPeriodo.filter((l) => l.status === "perdido").length,
    desistencia: fluxoPeriodo.filter((l) => l.status === "desistencia").length,
  };

  const statusLabels = {
    agendado: "Agendado",
    convertido: "Convertido",
    nao_compareceu: "Não compareceu",
    nao_respondeu: "Não respondeu/Desmarcado",
    desqualificado: "Desqualificado/Desmarcado",
    follow_up: "Follow up",
    perdido: "Perdido",
    desistencia: "Desistência",
  };

  renderCustoGrafico(fluxoPeriodo);

  const custoResumoEl2 = document.getElementById("custo-faturamento");
  if (custoResumoEl2) {
    custoResumoEl2.innerHTML = Object.keys(statusBreakdown)
      .map((key) => {
        const count = statusBreakdown[key];
        const percentage = totalAgendamentos ? ((count / totalAgendamentos) * 100).toFixed(1) : "0.0";
        return `
          <div class="summary-tile">
            <span class="label">${statusLabels[key]}</span>
            <span class="value">${count} (${percentage}%)</span>
          </div>
        `;
      })
      .join("");
  }
}

custoAtualizarBtn.addEventListener("click", () => renderCusto(leadsCache));

/* ---------- CRM Mentorados ---------- */

function renderMentorados(leads) {
  const searchTerm = document.getElementById("mentorados-search")?.value.toLowerCase() || "";
  const telefoneBusca = searchTerm.replace(/\D/g, "");
  const mentorados = leads.filter((l) =>
    l.status === "convertido" &&
    !(l.renovou === false && l.upgrade_emeritos !== true) &&
    l.tipo_mentoria === mentoriaTypeTab &&
    (searchTerm === "" ||
      l.nome.toLowerCase().includes(searchTerm) ||
      (telefoneBusca !== "" && (l.whatsapp || "").replace(/\D/g, "").includes(telefoneBusca)))
  );

  const ativos = mentorados;
  const totalConvertidos = mentorados.length;
  const totalFaturamento = mentorados.reduce((sum, l) => sum + (l.valor_fechado || 0), 0);
  const ticketMedioVenda = totalConvertidos ? totalFaturamento / totalConvertidos : 0;

  const totalFaturamentoRenovacao = mentorados.reduce((sum, l) => sum + (l.faturamento_6meses || 0), 0);
  const ticketMedioRenovacao = totalConvertidos ? totalFaturamentoRenovacao / totalConvertidos : 0;

  const titularesCount = leads.filter((l) => l.status === "convertido" && l.tipo_mentoria === "Mentoria Titulares").length;
  const emeritosCount = leads.filter((l) => l.status === "convertido" && l.tipo_mentoria === "Mentoria Eméritos").length;

  mentoriaTypeTabsEl.querySelectorAll(".status-tab").forEach((btn) => {
    const mentoria = btn.dataset.mentoria;
    const count = mentoria === "Mentoria Titulares" ? titularesCount : emeritosCount;
    const countEl = btn.querySelector(".status-tab-count");
    if (countEl) countEl.textContent = count;
  });

  mentoradosResumoEl.innerHTML = [
    { label: "Total de mentorados ativos", value: totalConvertidos },
    { label: "Faturamento total (Venda)", value: formatBRL(totalFaturamento) },
    { label: "Ticket médio (Venda)", value: formatBRL(ticketMedioVenda) },
    { label: "Faturamento total (Renovação)", value: formatBRL(totalFaturamentoRenovacao) },
    { label: "Ticket médio (Renovação)", value: formatBRL(ticketMedioRenovacao) },
    { label: "Mentorados em acompanhamento", value: mentorados.filter((l) => l.data_vencimento && new Date(l.data_vencimento) > new Date()).length },
  ]
    .map(
      (t) => `
        <div class="summary-tile">
          <span class="label">${t.label}</span>
          <span class="value">${t.value}</span>
        </div>
      `
    )
    .join("");

  mentoradosEmptyState.hidden = ativos.length !== 0;

  const totalPages = Math.ceil(ativos.length / mentoradosPerPage);
  const startIdx = (mentoradosCurrentPage - 1) * mentoradosPerPage;
  const pageAtivos = ativos.slice(startIdx, startIdx + mentoradosPerPage);

  mentoradosCardsEl.innerHTML = pageAtivos
    .map((l) => `
      <div class="mentorado-card" data-id="${l.id}" style="background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 16px; cursor: pointer; margin-bottom: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px; gap: 8px;">
          <div class="mentorado-card-name" style="font-weight: 700; font-size: 16px; color: #1a1a1a; flex: 1;">${escapeHtml(l.nome)}</div>
          <button type="button" class="btn btn-warning btn-small mentorado-cancel-btn" data-id="${l.id}" style="margin-left: 4px; padding: 4px 8px; font-size: 10px;">Cancelar</button>          <button type="button" class="btn btn-danger btn-small mentorado-delete-btn" data-id="${l.id}" style="margin-left: 4px; padding: 4px 8px; font-size: 10px;">Excluir</button>
        </div>
        <div style="font-size: 12px; color: #6b6b6b; line-height: 1.6; margin-bottom: 4px;">Email: <span style="font-weight: 600; color: #1a1a1a;">${escapeHtml(l.email || "-")}</span></div>
        <div style="font-size: 12px; color: #6b6b6b; line-height: 1.6; margin-bottom: 4px;">WhatsApp: <span style="font-weight: 600; color: #1a1a1a;">${escapeHtml(l.whatsapp || "-")}</span></div>
        <div style="font-size: 12px; color: #6b6b6b; line-height: 1.6; margin-bottom: 4px;">Entrada: <span style="font-weight: 600; color: #1a1a1a;">${l.created_at ? parseTimestamp(l.created_at).toLocaleDateString("pt-BR") : "-"}</span></div>
        <div style="font-size: 12px; color: #6b6b6b; line-height: 1.6; margin-bottom: 4px;">Valor pago: <span style="font-weight: 600; color: #1a1a1a;">${formatBRL(l.valor_fechado || 0)}</span></div>
      </div>
    `)
    .join("");

  document.querySelectorAll(".mentorado-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest(".mentorado-cancel-btn")) {
        const id = e.target.closest(".mentorado-cancel-btn").dataset.id;
        e.stopPropagation();
        openCancellationModal(id);
      } else if (e.target.closest(".mentorado-delete-btn")) {
        const id = e.target.closest(".mentorado-delete-btn").dataset.id;
        e.stopPropagation();
        if (confirm("Tem certeza que deseja excluir este mentorado?")) {
          deleteMentorado(id);
        }
      } else {
        const id = card.dataset.id;
        window.clickMentorado(id);
      }
    });
  });

  mentoradosPaginationEl.innerHTML = Array.from({ length: totalPages }, (_, i) => `
    <button type="button" class="pagination-tab ${i + 1 === mentoradosCurrentPage ? "active" : ""}" data-page="${i + 1}">${i + 1}</button>
  `).join("");

  const mentoradosCancelados = leads.filter(
    (l) =>
      l.status === "cancelado" &&
      l.tipo_mentoria === mentoriaTypeTab &&
      l.motivo_cancelamento !== "Upgrade para Eméritos" &&
      l.upgrade_emeritos !== true
  );
  mentoradosSaidosEmptyState.hidden = mentoradosCancelados.length !== 0;
  mentoradosSaidosTbody.innerHTML = mentoradosCancelados
    .map((l) => `
      <tr>
        <td>${avatarNome(l.nome)}</td>
        <td>${escapeHtml(l.email || "-")}</td>
        <td>${formatDateBR(l.created_at)}</td>
        <td>${formatDateBR(l.data_cancelamento || "-")}</td>
        <td>${formatBRL(l.valor_fechado || 0)}</td>
        <td>${escapeHtml(l.informacoes_gerais || "-")}</td>
        <td>${escapeHtml(l.motivo_cancelamento || "-")}</td>
      </tr>
    `)
    .join("");

  const termoInativos = (document.getElementById("inativos-search")?.value || "").toLowerCase().trim();
  const digitosInativos = termoInativos.replace(/\D/g, "");
  const mentoradosNaoRenovados = leads.filter((l) =>
    (l.status === "nao_renovou" || (l.status === "convertido" && l.renovou === false)) &&
    l.upgrade_emeritos !== true &&
    l.tipo_mentoria === mentoriaTypeTab &&
    (termoInativos === "" ||
      l.nome.toLowerCase().includes(termoInativos) ||
      (digitosInativos !== "" && (l.whatsapp || "").replace(/\D/g, "").includes(digitosInativos)))
  );
  mentoradosNaoRenovadosEmptyState.hidden = mentoradosNaoRenovados.length !== 0;
  mentoradosNaoRenovadosTbody.innerHTML = mentoradosNaoRenovados
    .map((l) => `
      <tr>
        <td>${avatarNome(l.nome)}</td>
        <td>${escapeHtml(l.email || "-")}</td>
        <td>${escapeHtml(l.whatsapp || "-")}</td>
        <td>${formatDateBR(l.created_at)}</td>
        <td>${formatDateBR(l.data_cancelamento || "-")}</td>
        <td>${formatBRL(l.valor_fechado || 0)}</td>
        <td>${escapeHtml(l.motivo_cancelamento || "-")}</td>
      </tr>
    `)
    .join("");
}

async function deleteMentorado(leadId) {
  const { error } = await sb.from("leads").delete().eq("id", leadId);
  if (error) {
    alert("Erro ao excluir mentorado: " + error.message);
    return;
  }
  await refreshLeads();
}

function devolverFormulario() {
  const detalhe = document.getElementById("mentorado-detalhe");
  if (detalhe.hidden) return;
  const leadsSection = document.getElementById("section-leads");
  leadsSection.insertBefore(document.getElementById("lead-form-card"), leadsSection.firstChild);
  detalhe.hidden = true;
  document.getElementById("section-mentorados").classList.remove("modo-detalhe");
}

window.clickMentorado = function(leadId) {
  const lead = leadsCache.find((l) => l.id === leadId);
  if (!lead) return;
  document.getElementById("mentorado-detalhe-slot").appendChild(document.getElementById("lead-form-card"));
  document.getElementById("mentorado-detalhe").hidden = false;
  document.getElementById("section-mentorados").classList.add("modo-detalhe");
  loadLeadIntoForm(lead);
  renderPagamentosMentorado(lead);
  document.getElementById("mentorado-detalhe").scrollIntoView({ behavior: "smooth", block: "start" });
};

// Histórico de pagamentos do mentorado, dentro da aba Mentorados
function renderPagamentosMentorado(lead) {
  const el = document.getElementById("mentorado-pagamentos");
  const hoje = todayISO();
  const formaLabel = (forma) => (FORMA_PAGAMENTO_META[forma] ? FORMA_PAGAMENTO_META[forma].label : forma || "-");
  const pill = (texto, pago) =>
    `<span class="situacao-pill" style="background:${pago ? "#dcfce7" : "#fef3c7"};color:${pago ? "#166534" : "#92400e"}">${texto}</span>`;
  const linhas = [];

  if (RECORRENTES.includes(lead.pagamento_forma)) {
    parcelasDoLead(lead).forEach((p) => {
      const situacao = p.paga
        ? pill(`Pago em ${formatDateBR(p.pagoEm || p.data)}`, true)
        : p.automatica && p.data <= hoje
          ? pill(`Cobrado em ${formatDateBR(p.data)}`, true)
          : pill(`Em aberto · vence ${formatDateBR(p.data)}`, false);
      linhas.push({ item: `Parcela ${p.numero}/${p.n}`, forma: formaLabel(lead.pagamento_forma), valor: p.valor, situacao });
    });
  } else if (lead.status === "convertido" && typeof lead.valor_fechado === "number") {
    const data = lead.data_venda || (lead.created_at ? isoFromDate(parseTimestamp(lead.created_at)) : null);
    linhas.push({
      item: "Venda",
      forma: formaLabel(lead.pagamento_forma),
      valor: lead.valor_fechado,
      situacao: pill(`Data da venda ${formatDateBR(data)}`, true),
    });
  }

  [...renovacaoDoLead(lead), ...renovacoesExtrasDoLead(lead)].forEach((r) => {
    const situacao = r.paga
      ? pill(`Pago em ${formatDateBR(r.pagoEm || r.data)}`, true)
      : pill(`Em aberto · vence ${formatDateBR(r.data)}`, false);
    linhas.push({ item: `Renovação ${r.numero}`, forma: formaLabel(r.forma), valor: r.valor, situacao });
  });

  el.innerHTML = `
    <h3 class="subsection-title">Pagamentos</h3>
    ${linhas.length
      ? `<div class="table-wrapper"><table>
          <thead><tr><th>Item</th><th>Forma</th><th>Valor</th><th>Situação</th></tr></thead>
          <tbody>
            ${linhas.map((l) => `<tr><td>${escapeHtml(l.item)}</td><td>${escapeHtml(l.forma)}</td><td>${formatBRL(l.valor)}</td><td>${l.situacao}</td></tr>`).join("")}
          </tbody>
        </table></div>`
      : '<p class="empty-state">Nenhum pagamento registrado para este mentorado.</p>'}`;
}

document.getElementById("detalhe-voltar").addEventListener("click", devolverFormulario);


mentoradosPaginationEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".pagination-tab");
  if (!btn) return;
  mentoradosCurrentPage = parseInt(btn.dataset.page, 10);
  renderMentorados(leadsCache);
});

mentoriaTypeTabsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".status-tab");
  if (!btn) return;
  mentoriaTypeTab = btn.dataset.mentoria;
  mentoriaTypeTabsEl.querySelectorAll(".status-tab").forEach((el) => el.classList.toggle("active", el === btn));
  renderMentorados(leadsCache);
});

mentoradosMainTabsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".status-tab");
  if (!btn) return;
  mentoradosMainTab = btn.dataset.tab;
  mentoradosMainTabsEl.querySelectorAll(".status-tab").forEach((el) => el.classList.toggle("active", el === btn));

  document.getElementById("tab-ativos").hidden = mentoradosMainTab !== "ativos";
  document.getElementById("tab-renovacoes").hidden = mentoradosMainTab !== "renovacoes";
  document.getElementById("tab-saidos").hidden = mentoradosMainTab !== "saidos";
  document.getElementById("tab-naorenovados").hidden = mentoradosMainTab !== "naorenovados";
});

document.getElementById("inativos-search")?.addEventListener("input", () => {
  renderMentorados(leadsCache);
});

const mentoradosSearchInput = document.getElementById("mentorados-search");
if (mentoradosSearchInput) {
  mentoradosSearchInput.addEventListener("input", () => {
    mentoradosCurrentPage = 1;
    renderMentorados(leadsCache);
  });
}

/* ---------- Tabela de leads ---------- */

function renderStatusTabs(leads) {
  const origemValue = origemFilter.value;
  const abordadoValue = abordadoFilter.value;

  const preFiltered = leads.filter((lead) => {
    const matchesOrigem = !origemValue || lead.origem === origemValue;
    const matchesAbordado = !abordadoValue || lead.abordado_por === abordadoValue;
    return matchesOrigem && matchesAbordado;
  });

  statusTabsEl.querySelectorAll(".status-tab").forEach((btn) => {
    const status = btn.dataset.status;
    const count = status ? preFiltered.filter((l) => l.status === status).length : preFiltered.length;
    btn.querySelector(".status-tab-count").textContent = count;
    btn.classList.toggle("active", status === activeStatusTab);
  });
}

function renderTable(leads) {
  renderStatusTabs(leads);

  const origemValue = origemFilter.value;
  const abordadoValue = abordadoFilter.value;
  const searchValue = leadsSearchInput.value.trim().toLowerCase();

  const hasActiveFilter = !!activeStatusTab || !!origemValue || !!abordadoValue || !!searchValue;

  if (!hasActiveFilter) {
    tbody.innerHTML = "";
    emptyState.hidden = true;
    leadsPromptState.hidden = false;
    return;
  }
  leadsPromptState.hidden = true;

  const filtered = leads.filter((lead) => {
    const matchesOrigem = !origemValue || lead.origem === origemValue;
    const matchesStatus = !activeStatusTab || lead.status === activeStatusTab;
    const matchesAbordado = !abordadoValue || lead.abordado_por === abordadoValue;
    const matchesSearch =
      !searchValue ||
      (lead.nome && lead.nome.toLowerCase().includes(searchValue)) ||
      (lead.whatsapp && lead.whatsapp.toLowerCase().includes(searchValue)) ||
      (lead.email && lead.email.toLowerCase().includes(searchValue));
    return matchesOrigem && matchesStatus && matchesAbordado && matchesSearch;
  });

  tbody.innerHTML = "";
  emptyState.hidden = filtered.length !== 0;

  const filtroAtual = JSON.stringify([origemValue, abordadoValue, activeStatusTab, searchValue]);
  if (filtroAtual !== leadsFiltroAnterior) {
    leadsPagina = 1;
    leadsFiltroAnterior = filtroAtual;
  }

  const ordenados = filtered.slice().sort((a, b) => parseTimestamp(b.created_at) - parseTimestamp(a.created_at));
  const totalPaginas = Math.max(1, Math.ceil(ordenados.length / LEADS_POR_PAGINA));
  leadsPagina = Math.min(leadsPagina, totalPaginas);
  const inicio = (leadsPagina - 1) * LEADS_POR_PAGINA;
  const pagina = ordenados.slice(inicio, inicio + LEADS_POR_PAGINA);

  leadsPaginacaoEl.innerHTML = ordenados.length
    ? `
      <span class="paginacao-info">Mostrando ${inicio + 1} a ${inicio + pagina.length} de ${ordenados.length}</span>
      <div class="paginacao-botoes">
        <button type="button" class="btn btn-secondary btn-small" data-pagina="${leadsPagina - 1}" ${leadsPagina === 1 ? "disabled" : ""}>Anterior</button>
        <span class="paginacao-atual">${leadsPagina} / ${totalPaginas}</span>
        <button type="button" class="btn btn-secondary btn-small" data-pagina="${leadsPagina + 1}" ${leadsPagina === totalPaginas ? "disabled" : ""}>Próxima</button>
      </div>`
    : "";

  pagina
    .forEach((lead) => {
      const tr = document.createElement("tr");
      const meta = STATUS_META[lead.status];

      tr.innerHTML = `
        <td>
          <button class="btn btn-secondary btn-small" data-action="edit" data-id="${lead.id}">Editar</button>
          <button class="btn btn-danger btn-small" data-action="delete" data-id="${lead.id}">Deletar</button>
        </td>
        <td>${avatarNome(lead.nome)}</td>
        <td>${escapeHtml(lead.email)}</td>
        <td>${escapeHtml(lead.whatsapp || "-")}</td>
        <td>${escapeHtml(lead.profissao)}</td>
        <td>${escapeHtml(lead.origem)}</td>
        <td><span class="badge" style="background:${meta.bg};color:${meta.text}">${escapeHtml(meta.label)}</span></td>
        <td>${escapeHtml(lead.fluxo || "-")}</td>
        <td>${formatDateTimeBR(lead.agendamento_em)}</td>
        <td>${escapeHtml(lead.abordado_por)}</td>
      `;

      tbody.appendChild(tr);
    });
}

const deleteModal = document.getElementById("delete-modal");
const deleteCancelBtn = document.getElementById("delete-cancel-btn");
const deleteConfirmBtn = document.getElementById("delete-confirm-btn");
let pendingDeleteId = null;

async function deleteLead(leadId) {
  const { error } = await sb.from("leads").delete().eq("id", leadId);
  if (error) {
    alert("Erro ao deletar lead: " + error.message);
    return;
  }
  await refreshLeads();
}

deleteCancelBtn.addEventListener("click", () => {
  deleteModal.classList.remove("show");
  pendingDeleteId = null;
});

deleteConfirmBtn.addEventListener("click", () => {
  if (pendingDeleteId) {
    deleteLead(pendingDeleteId);
    deleteModal.classList.remove("show");
    pendingDeleteId = null;
  }
});

tbody.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const leadId = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === "edit") {
    const lead = leadsCache.find((l) => l.id === leadId);
    if (lead) {
      loadLeadIntoForm(lead);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  } else if (action === "delete") {
    pendingDeleteId = leadId;
    deleteModal.classList.add("show");
  }
});

function renderAll() {
  const secoes = [
    () => renderOnboarding(leadsCache),
    () => renderHome(leadsCache),
    () => renderTable(leadsCache),
    () => renderRenewals(leadsCache),
    () => renderAlertas(leadsCache),
    () => renderLeadsToday(leadsCache),
    () => renderFaturamento(leadsCache),
    () => renderCusto(leadsCache),
    () => renderMentorados(leadsCache),
  ];
  for (const render of secoes) {
    try {
      render();
    } catch (erro) {
      console.error(erro);
    }
  }
}

/* ---------- Form submit (criar / editar) ---------- */

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nome = nomeInput.value.trim();
  const whatsapp = whatsappInput.value.trim();
  const email = emailInput.value.trim();

  if (!nome || !whatsapp) {
    alert("Nome e WhatsApp são obrigatórios.");
    return;
  }

  const editingId = leadIdInput.value;

  const leadData = {
    nome,
    email,
    instagram: instagramInput.value.trim(),
    whatsapp,
    profissao: profissaoInput.value,
    origem: origemInput.value,
    criativo: origemInput.value === "Formulário" ? criativoInput.value.trim() || null : null,
    abordado_por: abordadoPorInput.value,
    status: statusInput.value,
    dificuldade: dificuldadeInput.value.trim(),
    online: onlineInput.value,
    fluxo: (origemInput.value.startsWith("Fluxo") ? origemInput.value : null),
    agendamento_em: agendamentoEmInput.value ? new Date(agendamentoEmInput.value).toISOString() : null,
    valor_fechado: statusInput.value === "convertido" && valorFechadoInput.value ? Number(valorFechadoInput.value) : null,
    data_vencimento: statusInput.value === "convertido" ? dataVencimentoInput.value || null : null,
    pagamento_forma: statusInput.value === "convertido" ? pagamentoFormaInput.value || null : null,
    fechado_por: statusInput.value === "convertido" ? fechadoPorInput.value || null : null,
    tipo_mentoria: statusInput.value === "convertido" ? tipoMentoriaInput.value || null : null,
    pagamento_parcelas:
      statusInput.value === "convertido" && pagamentoParcelasInput.value ? Number(pagamentoParcelasInput.value) : null,
    dia_pagamento:
      statusInput.value === "convertido" && diaPagamentoValueInput.value ? Number(diaPagamentoValueInput.value) : null,
    acordo_pagamento: statusInput.value === "convertido" ? acordoPagamentoValueInput.value || null : null,
    data_primeiro_pagamento: statusInput.value === "convertido" ? primeiroPagamentoValueInput.value || null : null,
    valor_renovacao: statusInput.value === "convertido" && valorRenovacaoInput.value ? Number(valorRenovacaoInput.value) : null,
    forma_renovacao: statusInput.value === "convertido" ? formaRenovacaoInput.value || null : null,
    data_pagamento_renovacao: statusInput.value === "convertido" ? dataPagamentoRenovacaoInput.value || null : null,
    renovacao_paga: statusInput.value === "convertido" ? renovacaoPagaInput.checked : false,
    material_analise_final: statusInput.value === "convertido" ? document.getElementById("material-analise-final").checked : false,
    valor_pago: statusInput.value === "convertido" && valorPagoValueInput.value ? Number(valorPagoValueInput.value) : null,
    perdido_motivo: statusInput.value === "perdido" ? perdidoMotivoInput.value || null : null,
    perdido_followup: statusInput.value === "perdido" ? perdidoFollowupInput.value || null : null,
    perdido_followup_data:
      statusInput.value === "perdido" && perdidoFollowupInput.value === "Sim" ? perdidoFollowupDataInput.value || null : null,
    followup_data:
      statusInput.value === "follow_up" || (statusInput.value === "convertido" && pagamentoFormaInput.value === "sinal")
        ? followupDataValueInput.value || null
        : null,
    faturamento_3meses: statusInput.value === "convertido" && faturamento3mesesFieldInput.value ? Number(faturamento3mesesFieldInput.value) : null,
    entrei_contato: statusInput.value === "convertido" && entreiContatoInput.value ? entreiContatoInput.value === "true" : null,
    respondeu: statusInput.value === "convertido" && respondeuInput.value ? respondeuInput.value === "true" : null,
    agendou_reuniao: statusInput.value === "convertido" && agendouReuniaoInput.value ? agendouReuniaoInput.value === "true" : null,
    renovou: statusInput.value === "convertido" && renovouInput.value ? renovouInput.value === "true" : null,
    reuniao_3m_feita: statusInput.value === "convertido" ? reuniao3mFeitaInput.checked : null,
    reuniao_3m_agendada: statusInput.value === "convertido" ? reuniao3mAgendadaInput.checked : null,
    reuniao_3m_data: statusInput.value === "convertido" ? reuniao3mDataInput.value || null : null,
    reuniao_3m_obs: statusInput.value === "convertido" ? reuniao3mObsInput.value || null : null,
    reuniao_6m_feita: statusInput.value === "convertido" ? reuniao6mFeitaInput.checked : null,
    reuniao_6m_agendada: statusInput.value === "convertido" ? reuniao6mAgendadaInput.checked : null,
    onboarding_reuniao_feita: statusInput.value === "convertido" ? reuniaoOnbFeitaInput.checked : null,
    onboarding_reuniao_agendada: statusInput.value === "convertido" ? reuniaoOnbAgendadaInput.checked : null,
    onboarding_reuniao_data: statusInput.value === "convertido" ? reuniaoOnbDataInput.value || null : null,
    reuniao_6m_data: statusInput.value === "convertido" ? reuniao6mDataInput.value || null : null,
    reuniao_6m_obs: statusInput.value === "convertido" ? reuniao6mObsInput.value || null : null,
    faturamento_6meses: statusInput.value === "convertido" && faturamento6mesesInput.value ? Number(faturamento6mesesInput.value) : null,
    data_renovacao: statusInput.value === "convertido" ? dataRenovacaoInput.value || null : null,
    upgrade_emeritos: statusInput.value === "convertido" ? upgradeEmeritosInput.checked : null,
    faturamento_atual: statusInput.value === "convertido" && faturamentoAtualInput.value ? Number(faturamentoAtualInput.value) : null,
    alunos_presencial_3m: statusInput.value === "convertido" && alunosPresencial3mInput.value ? Number(alunosPresencial3mInput.value) : null,
    alunos_online_3m: statusInput.value === "convertido" && alunosOnline3mInput.value ? Number(alunosOnline3mInput.value) : null,
    alunos_presencial_6m: statusInput.value === "convertido" && alunosPresencial6mInput.value ? Number(alunosPresencial6mInput.value) : null,
    alunos_online_6m: statusInput.value === "convertido" && alunosOnline6mInput.value ? Number(alunosOnline6mInput.value) : null,
    alunos_presencial: statusInput.value === "convertido" && alunosPresencialInput.value ? Number(alunosPresencialInput.value) : null,
    alunos_online: statusInput.value === "convertido" && alunosOnlineInput.value ? Number(alunosOnlineInput.value) : null,
    informacoes_gerais: statusInput.value === "convertido" ? informacoesGeraisInput.value.trim() || null : null,
  };

  if (editingId) {
    const existing = leadsCache.find((l) => l.id === editingId);
    if (existing && existing.status !== leadData.status) {
      leadData.status_changed_at = new Date().toISOString();
    }
    const { error } = await sb.from("leads").update(leadData).eq("id", editingId);
    if (error) {
      alert("Erro ao salvar lead: " + error.message);
      return;
    }
  } else {
    leadData.status_changed_at = new Date().toISOString();
    const { error } = await sb.from("leads").insert([leadData]);
    if (error) {
      alert("Erro ao cadastrar lead: " + error.message);
      return;
    }
  }

  if (editingId) {
    await refreshLeads();
    const atualizado = leadsCache.find((l) => l.id === editingId);
    if (atualizado) loadLeadIntoForm(atualizado);
    return;
  }

  resetForm();
  await refreshLeads();
});

/* ---------- Formulário de Mentorados ---------- */

const mentoradoForm = document.getElementById("mentorado-form");
if (mentoradoForm) {
  mentoradoForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nome = document.getElementById("mentorado-nome").value.trim();
    const whatsapp = document.getElementById("mentorado-whatsapp").value.trim();
    const email = document.getElementById("mentorado-email").value.trim();
    const tipo = document.getElementById("mentorado-tipo").value;
    const data = document.getElementById("mentorado-data").value;

    if (!nome || !whatsapp || !tipo || !data) {
      alert("Preencha todos os campos obrigatórios!");
      return;
    }

    const mentoradoData = {
      nome,
      whatsapp,
      email,
      tipo_mentoria: tipo,
      created_at: new Date(data + "T00:00:00").toISOString(),
      valor_fechado: document.getElementById("mentorado-valor").value ? Number(document.getElementById("mentorado-valor").value) : null,
      faturamento_atual: document.getElementById("mentorado-faturamento").value ? Number(document.getElementById("mentorado-faturamento").value) : null,
      faturamento_3meses: document.getElementById("mentorado-faturamento-3m").value ? Number(document.getElementById("mentorado-faturamento-3m").value) : null,
      pagamento_forma: document.getElementById("mentorado-forma").value || null,
      informacoes_gerais: document.getElementById("mentorado-info").value.trim() || null,
      status: "convertido",
      status_changed_at: new Date().toISOString(),
    };

    const { error } = await sb.from("leads").insert([mentoradoData]);
    if (error) {
      alert("Erro ao cadastrar mentorado: " + error.message);
      return;
    }

    alert("Mentorado cadastrado com sucesso!");
    mentoradoForm.reset();
    await refreshLeads();
  });
}

/* ---------- Reuniões com links (transcrição e gravação): uma caixinha por reunião ---------- */

let linksReunioesAtuais = [];
let linksLeadId = null;

function linkReuniaoCaixaHtml(r) {
  const dataTxt = r.data ? formatDateBR(r.data) : "sem data";
  return `<details class="reuniao-caixa" data-rl-id="${r.id}" ${r.novo ? "open" : ""}>
    <summary>Reunião nº ${r.numero || 1} · ${dataTxt}</summary>
    <div class="reuniao-caixa-campos">
      <label>Número da reunião<input type="number" min="1" step="1" data-rl="numero" value="${r.numero || 1}" /></label>
      <label>Data da reunião<input type="date" data-rl="data" value="${r.data || ""}" /></label>
      <label>Link da transcrição<input type="text" data-rl="link_transcricao" value="${escapeHtml(r.link_transcricao || "")}" placeholder="Cole o link" /></label>
      <label>Link da gravação<input type="text" data-rl="link_gravacao" value="${escapeHtml(r.link_gravacao || "")}" placeholder="Cole o link" /></label>
      <button type="button" class="btn btn-secondary btn-small" data-rl="remover">Remover reunião</button>
    </div>
  </details>`;
}

function renderLinksEtapa(etapa) {
  const box = document.querySelector(`.links-reuniao[data-etapa="${etapa}"]`);
  if (!box) return;
  const rows = linksReunioesAtuais
    .filter((x) => x.etapa === etapa)
    .sort((a, b) => (a.numero || 1) - (b.numero || 1) || String(a.data || "").localeCompare(String(b.data || "")));
  box.querySelector(".links-reuniao-lista").innerHTML = rows.length
    ? rows.map(linkReuniaoCaixaHtml).join("")
    : `<p class="reunioes-links-vazio">Nenhuma reunião cadastrada.</p>`;
  box.querySelector(".links-reuniao-add").disabled = !linksLeadId;
}

function renderTodosLinks() {
  ["onboarding", "3m", "6m"].forEach(renderLinksEtapa);
}

async function carregarLinksReunioes(leadId) {
  linksLeadId = leadId || null;
  linksReunioesAtuais = [];
  if (!linksLeadId) {
    renderTodosLinks();
    return;
  }
  const { data, error } = await sb
    .from("reunioes_links")
    .select("*")
    .eq("lead_id", linksLeadId);
  if (error) {
    alert("Erro ao carregar reuniões: " + error.message);
    return;
  }
  linksReunioesAtuais = data || [];
  renderTodosLinks();
}

document.addEventListener("click", async (e) => {
  const addBtn = e.target.closest(".links-reuniao-add");
  if (addBtn) {
    if (!linksLeadId) return;
    const etapa = addBtn.closest(".links-reuniao").dataset.etapa;
    const numero = linksReunioesAtuais.filter((x) => x.etapa === etapa).length + 1;
    const { data, error } = await sb
      .from("reunioes_links")
      .insert([{ lead_id: linksLeadId, etapa, numero, data: null }])
      .select()
      .single();
    if (error) {
      alert("Erro ao adicionar reunião: " + error.message);
      return;
    }
    data.novo = true;
    linksReunioesAtuais.push(data);
    renderLinksEtapa(etapa);
    carregarLinksTodos().then(() => renderCronograma(leadsCache));
    return;
  }

  const remover = e.target.closest('.reuniao-caixa [data-rl="remover"]');
  if (remover) {
    const id = remover.closest("[data-rl-id]").dataset.rlId;
    const linha = linksReunioesAtuais.find((x) => x.id === id);
    if (!linha || !confirm("Remover esta reunião e os links dela?")) return;
    const { error } = await sb.from("reunioes_links").delete().eq("id", id);
    if (error) {
      alert("Erro ao remover reunião: " + error.message);
      return;
    }
    linksReunioesAtuais = linksReunioesAtuais.filter((x) => x.id !== id);
    renderLinksEtapa(linha.etapa);
    carregarLinksTodos().then(() => renderCronograma(leadsCache));
  }
});

document.addEventListener("change", async (e) => {
  const el = e.target.closest(".reuniao-caixa [data-rl]");
  if (!el || el.dataset.rl === "remover") return;
  const caixa = el.closest("[data-rl-id]");
  const id = caixa.dataset.rlId;
  const campo = el.dataset.rl;
  let valor = el.value.trim();
  if (campo === "numero") valor = valor ? Number(valor) : 1;
  else valor = valor || null;
  const { error } = await sb.from("reunioes_links").update({ [campo]: valor }).eq("id", id);
  if (error) {
    alert("Erro ao salvar reunião: " + error.message);
    return;
  }
  const linha = linksReunioesAtuais.find((x) => x.id === id);
  if (linha) {
    linha[campo] = valor;
    caixa.querySelector("summary").textContent = `Reunião nº ${linha.numero || 1} · ${linha.data ? formatDateBR(linha.data) : "sem data"}`;
    carregarLinksTodos().then(() => renderCronograma(leadsCache));
  }
});

/* ---------- Cronograma de reuniões (visão mensal) ---------- */

const CRONO_MESES = 12;
const CRONO_TIPOS = { "3m": "3m", "6m": "6m", "12m": "12m", onb: "onboarding" };

// Reuniões cadastradas nas caixinhas (reunioes_links), usadas pelo cronograma
let linksTodosCache = [];

async function carregarLinksTodos() {
  const { data, error } = await sb.from("reunioes_links").select("*");
  if (error) {
    alert("Erro ao carregar reuniões: " + error.message);
    return;
  }
  linksTodosCache = data || [];
}

function cronogramaEventos(leads, inicioMes, fimJanela) {
  const eventos = [];
  leads
    .filter((l) => l.status === "convertido" && !(l.renovou === false && l.upgrade_emeritos !== true) && l.created_at)
    .forEach((l) => {
      const entrada = parseTimestamp(l.created_at);
      const base = new Date(entrada.getFullYear(), entrada.getMonth(), entrada.getDate());
      const add = (data, tipo, agendada = false) => {
        if (data < fimJanela) eventos.push({ lead: l, data, tipo, agendada });
      };
      // Datas das caixinhas (cada renovação tem a sua linha, com data preenchida)
      const datasDe = (etapa) =>
        linksTodosCache
          .filter((r) => r.lead_id === l.id && r.etapa === etapa && r.data)
          .map((r) => new Date(r.data + "T00:00:00"))
          .filter((d) => d >= inicioMes);

      if (l.tipo_mentoria === "Mentoria Eméritos") {
        if (l.renovou === false) return;
        let k = 1;
        let d = addMonthsToDate(base, 12 * k);
        while (d < inicioMes) {
          k++;
          d = addMonthsToDate(base, 12 * k);
        }
        add(d, "12m");
      } else {
        const datas3 = datasDe("3m");
        if (datas3.length) {
          datas3.forEach((d) => add(d, "3m", true));
        } else if (l.reuniao_3m_feita !== true && entrada >= new Date(ALERTA_3M_ENTRADA_A_PARTIR_DE + "T00:00:00")) {
          add(l.reuniao_3m_data ? new Date(l.reuniao_3m_data + "T00:00:00") : addMonthsToDate(base, 3), "3m", !!l.reuniao_3m_data || l.reuniao_3m_agendada === true);
        }

        const datas6 = datasDe("6m");
        if (datas6.length) {
          datas6.forEach((d) => add(d, "6m", true));
        } else if (l.renovou !== true && l.renovou !== false && l.reuniao_6m_feita !== true) {
          add(l.reuniao_6m_data ? new Date(l.reuniao_6m_data + "T00:00:00") : addMonthsToDate(base, 6), "6m", !!l.reuniao_6m_data || l.reuniao_6m_agendada === true);
        }
      }

      const datasOnb = datasDe("onboarding");
      if (datasOnb.length) {
        datasOnb.forEach((d) => add(d, "onb", true));
      } else if (l.onboarding_reuniao_feita !== true && l.onboarding_reuniao_data) {
        const dataOnb = new Date(l.onboarding_reuniao_data + "T00:00:00");
        if (dataOnb >= inicioMes) add(dataOnb, "onb", true);
      }
    });
  return eventos;
}


let cronoModo = "semanal";

function cronoFmtDia(d) {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function cronogramaColunas() {
  const hoje = new Date(todayISO() + "T00:00:00");
  const colunas = [];
  if (cronoModo === "mensal") {
    const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    for (let i = 0; i < 12; i++) {
      const ini = addMonthsToDate(inicio, i);
      const fim = addMonthsToDate(inicio, i + 1);
      const rotuloMes = ini.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
      colunas.push({ inicio: ini, fim, label: i === 0 ? `Este mês (${rotuloMes})` : rotuloMes });
    }
  } else if (cronoModo === "semanal") {
    const seg = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - ((hoje.getDay() + 6) % 7));
    for (let i = 0; i < 12; i++) {
      const ini = new Date(seg.getFullYear(), seg.getMonth(), seg.getDate() + 7 * i);
      const fim = new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + 7);
      const ultimo = new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + 6);
      colunas.push({ inicio: ini, fim, label: i === 0 ? "Esta semana" : i === 1 ? "Semana que vem" : `${cronoFmtDia(ini)} a ${cronoFmtDia(ultimo)}` });
    }
  } else {
    for (let i = 0; i < 14; i++) {
      const ini = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + i);
      const fim = new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + 1);
      colunas.push({
        inicio: ini,
        fim,
        label: i === 0 ? "Hoje" : i === 1 ? "Amanhã" : ini.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }),
      });
    }
  }
  return colunas;
}

function cronoPlural(n) {
  return n === 1 ? "1 reunião" : `${n} reuniões`;
}

// Onboarding é acompanhado só para entradas a partir desta data (as anteriores já estão em dia)
const ONB_CONTROLE_A_PARTIR_DE = "2026-12-02";

function renderCronograma(leads) {
  const resumoEl = document.getElementById("cronograma-resumo");
  const el = document.getElementById("cronograma-tabela");
  if (!el || !resumoEl) return;
  const colunas = cronogramaColunas();
  const inicioJanela = colunas[0].inicio;
  const fimJanela = colunas[colunas.length - 1].fim;
  const eventos = cronogramaEventos(leads, inicioJanela, fimJanela).sort((a, b) => a.data - b.data);
  const atrasadas = eventos.filter((e) => e.data < inicioJanela);
  const noCol = (col, e) => e.data >= col.inicio && e.data < col.fim;

  const porPeriodo = colunas.map((col) => ({ col, evs: eventos.filter((e) => noCol(col, e)) }));
  const max = Math.max(0, ...porPeriodo.map((p) => p.evs.length));

  // Faixa de resumo: um cartão por período
  const cartoes = [];
  if (atrasadas.length) {
    cartoes.push(`<div class="crono-card atrasado"><div class="crono-card-data">Atrasadas</div><div class="crono-card-total">${atrasadas.length}</div><div class="crono-card-sub">a resolver</div></div>`);
  }
  porPeriodo.forEach(({ col, evs }) => {
    const renov = evs.filter((e) => e.tipo === "6m" || e.tipo === "12m").length;
    const cls = evs.length === 0 ? "vazio" : evs.length === max ? "top" : "";
    cartoes.push(`<div class="crono-card ${cls}"><div class="crono-card-data">${escapeHtml(col.label)}</div><div class="crono-card-total">${evs.length}</div><div class="crono-card-sub">${renov} renov.</div></div>`);
  });
  // Alerta: onboarding sem data marcada (só entradas a partir de ONB_CONTROLE_A_PARTIR_DE)
  const dataMinOnb = new Date(ONB_CONTROLE_A_PARTIR_DE + "T00:00:00");
  const onbSemData = leads.filter(
    (l) =>
      l.status === "convertido" &&
      l.created_at &&
      parseTimestamp(l.created_at) >= dataMinOnb &&
      l.onboarding_reuniao_feita !== true &&
      !l.onboarding_reuniao_data
  );
  const alertaOnb = onbSemData.length
    ? `<div class="crono-alerta">
        <strong>Onboarding sem data marcada (${onbSemData.length})</strong>
        <div>${onbSemData
          .map((l) => `<span class="crono-alerta-nome" data-id="${l.id}">${escapeHtml(l.nome)}</span>`)
          .join("")}</div>
      </div>`
    : "";
  resumoEl.innerHTML = alertaOnb;

  if (cronoVisao === "calendario") {
    renderCronoCalendario(leads, el);
    return;
  }

  // Lista detalhada: só períodos com reunião
  const linhaEvento = (e) => {
    const nomeTipo = e.tipo === "onb" ? "onboarding" : e.tipo;
    return `<div class="crono-evento" data-id="${e.lead.id}">
      <span class="crono-data">${cronoFmtDia(e.data)}</span>
      <span class="crono-evento-nome">${escapeHtml(e.lead.nome)}</span>
      <span class="crono-pill crono-${CRONO_TIPOS[e.tipo]}">${nomeTipo}</span>
    </div>`;
  };

  let html = "";
  if (atrasadas.length) {
    html += `<div class="crono-grupo atrasado"><div class="crono-grupo-titulo">Atrasadas</div>${atrasadas.map(linhaEvento).join("")}</div>`;
  }
  porPeriodo
    .filter((p) => p.evs.length)
    .forEach((p) => {
      html += `<div class="crono-grupo"><div class="crono-grupo-titulo">${escapeHtml(p.col.label)} · ${cronoPlural(p.evs.length)}</div>${p.evs.map(linhaEvento).join("")}</div>`;
    });

  if (cronoVisao === "gantt") {
    const tipos = [
      ["onb", "Onboarding"],
      ["3m", "3 meses"],
      ["6m", "Renovação Titulares"],
      ["12m", "Renovação Eméritos"],
    ];
    const colsG = [...(atrasadas.length ? [{ label: "Atrasadas", atraso: true }] : []), ...colunas];
    const dentroCol = (c, e) => (c.atraso ? e.data < inicioJanela : noCol(c, e));
    const cab = colsG.map((c, i) => `<th data-col="${i}" title="Ver todas as reuniões deste período">${escapeHtml(c.label)}</th>`).join("");
    // Largura do bloco proporcional ao número de reuniões (o maior bloco ocupa a célula toda)
    const contagem = (tipo, c, ag) => eventos.filter((e) => e.tipo === tipo && e.agendada === ag && dentroCol(c, e)).length;
    const maxG = Math.max(1, ...tipos.flatMap(([tipo]) => colsG.flatMap((c) => [true, false].map((ag) => contagem(tipo, c, ag)))));
    const linhasG = tipos
      .map(([tipo, rotulo]) => {
        const celulas = colsG
          .map((c, i) => {
            const partes = [true, false]
              .map((ag) => ({ ag, n: contagem(tipo, c, ag) }))
              .filter((x) => x.n)
              .map(({ ag, n }) => {
                const pct = Math.max(4, (n / maxG) * 100);
                return `<div class="crono-trilho"><div class="crono-track"><button type="button" class="crono-bloco crono-${CRONO_TIPOS[tipo]}${ag ? "" : " previsto"}" style="width:${pct.toFixed(1)}%" data-tipo="${tipo}" data-col="${i}" data-ag="${ag ? 1 : 0}" title="${n} ${ag ? "agendada" : "prevista"}"></button></div><span class="crono-num">${n}${ag ? "" : " prev."}</span></div>`;
              });
            return `<td>${partes.join("")}</td>`;
          })
          .join("");
        return `<tr><th class="crono-nome-gantt"><span class="crono-pill crono-${CRONO_TIPOS[tipo]}">${rotulo}</span></th>${celulas}</tr>`;
      })
      .join("");
    const totais = colsG
      .map((c) => `<td class="crono-total"><strong>${eventos.filter((e) => dentroCol(c, e)).length}</strong></td>`)
      .join("");
    cronoUltimo = { colsG, eventos, dentroCol };
    el.innerHTML = eventos.length
      ? `<div class="crono-gantt-wrap"><table class="crono-gantt"><thead><tr><th class="crono-nome-gantt">Tipo</th>${cab}</tr></thead><tbody>${linhasG}<tr class="crono-linha-total"><th class="crono-nome-gantt">Total</th>${totais}</tr></tbody></table></div><div id="crono-detalhe"></div>`
      : `<p class="empty-state">Nenhuma reunião prevista neste período.</p>`;
    return;
  }

  el.innerHTML = html || `<p class="empty-state">Nenhuma reunião prevista neste período.</p>`;
}

let cronoVisao = "calendario";

// Mostra embaixo do gráfico/calendário a lista de reuniões de um período (nomes clicáveis)
function cronoMostrarDetalhe(titulo, lista) {
  const det = document.getElementById("crono-detalhe");
  if (!det) return;
  const ordenada = [...lista].sort((a, b) => a.data - b.data);
  det.innerHTML = `<div class="crono-detalhe-card">
    <div class="crono-grupo-titulo">${escapeHtml(titulo)} · ${cronoPlural(ordenada.length)}</div>
    ${ordenada
      .map(
        (ev) => `<div class="crono-evento" data-id="${ev.lead.id}">
          <span class="crono-data">${ev.agendada ? cronoFmtDia(ev.data) : ""}</span>
          <span class="crono-evento-nome">${escapeHtml(ev.lead.nome)}</span>
          <span class="crono-pill crono-${CRONO_TIPOS[ev.tipo]}${ev.agendada ? "" : " previsto"}">${ev.tipo === "onb" ? "onboarding" : ev.tipo}${ev.agendada ? "" : " (prevista)"}</span>
        </div>`
      )
      .join("")}
  </div>`;
  det.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.getElementById("cronograma-tabela").addEventListener("click", (e) => {
  const th = e.target.closest("th[data-col]");
  if (!th || !cronoUltimo.dentroCol) return;
  const col = cronoUltimo.colsG[Number(th.dataset.col)];
  const lista = cronoUltimo.eventos.filter((ev) => cronoUltimo.dentroCol(col, ev));
  cronoMostrarDetalhe(col.label, lista);
});
let cronoCalMes = null;
let cronoCalEventos = [];

function renderCronoCalendario(leads, el) {
  const hoje = new Date(todayISO() + "T00:00:00");
  if (!cronoCalMes) cronoCalMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const mes = cronoCalMes;
  const fimMes = addMonthsToDate(mes, 1);
  cronoCalEventos = cronogramaEventos(leads, mes, fimMes).filter((e) => e.data >= mes && e.data < fimMes);

  const diasNoMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const deslocamento = (mes.getDay() + 6) % 7; // semana começa na segunda
  const totalCelulas = Math.ceil((deslocamento + diasNoMes) / 7) * 7;
  const inicioGrid = new Date(mes.getFullYear(), mes.getMonth(), 1 - deslocamento);
  const hojeIso = todayISO();

  // Contagem por dia e tipo; a barra de cada dia é proporcional ao maior número do mês
  const contagem = {};
  cronoCalEventos.forEach((e) => {
    if (!e.agendada) return;
    const chave = `${isoFromDate(e.data)}|${e.tipo}|${e.agendada ? 1 : 0}`;
    contagem[chave] = (contagem[chave] || 0) + 1;
  });
  const maxDia = Math.max(1, ...Object.values(contagem));

  const celulas = [];
  for (let i = 0; i < totalCelulas; i++) {
    const d = new Date(inicioGrid.getFullYear(), inicioGrid.getMonth(), inicioGrid.getDate() + i);
    const iso = isoFromDate(d);
    const foraDoMes = d.getMonth() !== mes.getMonth();
    const chips = ["onb", "3m", "6m", "12m"]
      .flatMap((t) => [1, 0].map((ag) => ({ t, ag, n: contagem[`${iso}|${t}|${ag}`] || 0 })))
      .filter((x) => x.n)
      .map(({ t, ag, n }) => {
        const pct = Math.max(4, (n / maxDia) * 100).toFixed(1);
        const nomeT = t === "onb" ? "onboarding" : t;
        return `<button type="button" class="cal-linha" data-dia="${iso}" data-tipo="${t}" title="${n} ${nomeT} ${ag ? "agendada" : "prevista"}">
          <span class="cal-trilho"><span class="crono-chip-barra crono-${CRONO_TIPOS[t]}${ag ? "" : " previsto"}" style="width:${pct}%"></span></span>
          <b>${n}${ag ? "" : " prev."}</b>
        </button>`;
      })
      .join("");
    celulas.push(`<div class="cal-dia${foraDoMes ? " fora" : ""}${iso === hojeIso ? " hoje" : ""}" data-dia="${iso}">
      <div class="cal-num">${d.getDate()}</div>
      ${chips}
    </div>`);
  }

  const nomeMes = mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const cabecalho = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => `<div class="cal-cab">${d}</div>`).join("");

  // Previstas do mês: sem data marcada, então ficam num resumo (não nos dias)
  const previstasMes = cronoCalEventos.filter((e) => !e.agendada);
  const chipsPrevistas = ["onb", "3m", "6m", "12m"]
    .map((t) => ({ t, n: previstasMes.filter((e) => e.tipo === t).length }))
    .filter((x) => x.n)
    .map(
      ({ t, n }) =>
        `<button type="button" class="crono-chip-prev crono-${CRONO_TIPOS[t]} previsto" data-prev="${t}">${t === "onb" ? "onboarding" : t}: ${n} prevista${n > 1 ? "s" : ""}</button>`
    )
    .join("");
  const resumoPrevistas = previstasMes.length
    ? `<div class="crono-previstas-mes"><span class="crono-controle-rotulo">Previstas no mês (sem data marcada)</span>${chipsPrevistas}</div>`
    : "";

  el.innerHTML = `<div class="cal-nav">
      <button type="button" class="status-tab" data-cal="ant">‹ Mês anterior</button>
      <strong class="cal-titulo">${nomeMes}</strong>
      <button type="button" class="status-tab" data-cal="hoje">Hoje</button>
      <button type="button" class="status-tab" data-cal="prox">Próximo mês ›</button>
    </div>
    ${resumoPrevistas}
    <div class="cal-grid">${cabecalho}${celulas.join("")}</div>
    <div id="crono-detalhe"></div>`;
}

document.getElementById("cronograma-tabela").addEventListener("click", (e) => {
  const nav = e.target.closest("[data-cal]");
  if (nav) {
    const hoje = new Date(todayISO() + "T00:00:00");
    const base = cronoCalMes || new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    if (nav.dataset.cal === "ant") cronoCalMes = addMonthsToDate(base, -1);
    else if (nav.dataset.cal === "prox") cronoCalMes = addMonthsToDate(base, 1);
    else cronoCalMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    renderCronograma(leadsCache);
    return;
  }
  const prev = e.target.closest("[data-prev]");
  if (prev) {
    const tipoPrev = prev.dataset.prev;
    const listaPrev = cronoCalEventos.filter((ev) => !ev.agendada && ev.tipo === tipoPrev);
    cronoMostrarDetalhe(`Previstas · ${tipoPrev === "onb" ? "onboarding" : tipoPrev}`, listaPrev);
    return;
  }
  const chip = e.target.closest(".cal-linha");
  if (!chip) {
    const diaEl = e.target.closest(".cal-dia");
    if (!diaEl) return;
    const isoDia = diaEl.dataset.dia;
    const listaDia = cronoCalEventos.filter((ev) => ev.agendada && isoFromDate(ev.data) === isoDia);
    const [anoD, mesD, diaD] = isoDia.split("-");
    cronoMostrarDetalhe(`${diaD}/${mesD}/${anoD}`, listaDia);
    return;
  }
  const dia = chip.dataset.dia;
  const tipo = chip.dataset.tipo;
  const lista = cronoCalEventos.filter((ev) => ev.agendada && isoFromDate(ev.data) === dia && ev.tipo === tipo);
  const [ano, mesNum, diaNum] = dia.split("-");
  const nomeTipo = tipo === "onb" ? "onboarding" : tipo;
  document.getElementById("crono-detalhe").innerHTML = `<div class="crono-detalhe-card">
    <div class="crono-grupo-titulo">${diaNum}/${mesNum}/${ano} · ${nomeTipo} · ${cronoPlural(lista.length)}</div>
    ${lista
      .map(
        (ev) => `<div class="crono-evento" data-id="${ev.lead.id}">
          <span class="crono-evento-nome">${escapeHtml(ev.lead.nome)}</span>
        </div>`
      )
      .join("")}
  </div>`;
});
let cronoUltimo = { colsG: [], eventos: [], dentroCol: null };

document.getElementById("cronograma-tabela").addEventListener("click", (e) => {
  const bloco = e.target.closest(".crono-bloco");
  if (!bloco || !cronoUltimo.dentroCol) return;
  document.querySelectorAll("#cronograma-tabela .mostrar-num").forEach((x) => x.classList.remove("mostrar-num"));
  bloco.closest(".crono-trilho")?.classList.add("mostrar-num");
  const col = cronoUltimo.colsG[Number(bloco.dataset.col)];
  const tipo = bloco.dataset.tipo;
  const lista = cronoUltimo.eventos.filter((ev) => ev.tipo === tipo && cronoUltimo.dentroCol(col, ev));
  const nomeTipo = tipo === "onb" ? "onboarding" : tipo;
  document.getElementById("crono-detalhe").innerHTML = `<div class="crono-detalhe-card">
    <div class="crono-grupo-titulo">${escapeHtml(col.label)} · ${nomeTipo} · ${cronoPlural(lista.length)}</div>
    ${lista
      .map(
        (ev) => `<div class="crono-evento" data-id="${ev.lead.id}">
          <span class="crono-data">${cronoFmtDia(ev.data)}</span>
          <span class="crono-evento-nome">${escapeHtml(ev.lead.nome)}</span>
        </div>`
      )
      .join("")}
  </div>`;
});

document.getElementById("cronograma-visao").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-visao]");
  if (!btn) return;
  cronoVisao = btn.dataset.visao;
  document.querySelectorAll("#cronograma-visao [data-visao]").forEach((b) => b.classList.toggle("active", b === btn));
  document.getElementById("crono-controle-periodo").hidden = cronoVisao === "calendario";
  renderCronograma(leadsCache);
});

document.getElementById("cronograma-modos").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-crono]");
  if (!btn) return;
  cronoModo = btn.dataset.crono;
  document.querySelectorAll("#cronograma-modos [data-crono]").forEach((b) => b.classList.toggle("active", b === btn));
  renderCronograma(leadsCache);
});

document.getElementById("cronograma-resumo").addEventListener("click", (e) => {
  const nome = e.target.closest(".crono-alerta-nome");
  if (!nome) return;
  loadLeadIntoForm(leadsCache.find((l) => l.id === nome.dataset.id));
  document.querySelector('.nav-tab[data-section="leads"]').click();
  window.scrollTo(0, 0);
});

document.getElementById("cronograma-tabela").addEventListener("click", (e) => {
  const row = e.target.closest("[data-id]");
  if (!row) return;
  loadLeadIntoForm(leadsCache.find((l) => l.id === row.dataset.id));
  document.querySelector('.nav-tab[data-section="leads"]').click();
  window.scrollTo(0, 0);
});

/* ---------- Ações da tabela ---------- */

function loadLeadIntoForm(lead) {
  if (!lead) return;

  leadIdInput.value = lead.id;
  nomeInput.value = lead.nome;
  emailInput.value = lead.email;
  instagramInput.value = lead.instagram || "";
  whatsappInput.value = lead.whatsapp || "";
  profissaoInput.value = lead.profissao;
  origemInput.value = lead.origem;
  criativoInput.value = lead.criativo || "";
  atualizaCriativoField();
  abordadoPorInput.value = lead.abordado_por;
  renderStatusOptions(lead.status);
  cadastroDataInput.value = lead.created_at ? toDatetimeLocalValue(lead.created_at).slice(0, 10) : todayISO();
  agendamentoEmInput.value = toDatetimeLocalValue(lead.agendamento_em);
  valorFechadoInput.value = lead.valor_fechado || "";
  dataVencimentoInput.value = lead.data_vencimento || "";
  fechadoPorInput.value = lead.fechado_por || "";
  tipoMentoriaInput.value = lead.tipo_mentoria || "";
  pagamentoFormaInput.value = lead.pagamento_forma || "";
  pagamentoParcelasInput.value = lead.pagamento_parcelas || "";
  diaPagamentoValueInput.value = lead.dia_pagamento || "";
  acordoPagamentoValueInput.value = lead.acordo_pagamento || "";
  primeiroPagamentoValueInput.value = lead.data_primeiro_pagamento || "";
  valorRenovacaoInput.value = lead.valor_renovacao ?? "";
  formaRenovacaoInput.value = lead.forma_renovacao || "";
  dataPagamentoRenovacaoInput.value = lead.data_pagamento_renovacao || "";
  renovacaoPagaInput.checked = lead.renovacao_paga === true;
  document.getElementById("material-analise-final").checked = lead.material_analise_final === true;
  renderEvolucaoGrafico();
  renderRenovacoesExtras();
  valorPagoValueInput.value = (lead.pagamento_forma === "sinal" ? lead.valor_pago ?? lead.pagamento_parcelas : lead.valor_pago) ?? "";
  formValorFechadoInput.value = lead.valor_fechado || "";
  formDataVencimentoInput.value = lead.data_vencimento || "";
  formFechadoPorInput.value = lead.fechado_por || "";
  formTipoMentoriaInput.value = lead.tipo_mentoria || "";
  formPagamentoFormaInput.value = lead.pagamento_forma || "";
  formPagamentoParcelasInput.value = lead.pagamento_parcelas || "";
  perdidoMotivoInput.value = lead.perdido_motivo || "";
  perdidoFollowupInput.value = lead.perdido_followup || "";
  perdidoFollowupDataInput.value = lead.perdido_followup_data || "";
  followupDataValueInput.value = lead.followup_data || "";
  followupDataInput.value = lead.followup_data || "";
  faturamento3mesesInput.value = lead.faturamento_3meses || "";
  faturamento3mesesFieldInput.value = lead.faturamento_3meses || "";
  dificuldadeInput.value = lead.dificuldade || "";
  onlineInput.value = lead.online;
  entreiContatoInput.value = lead.entrei_contato !== null && lead.entrei_contato !== undefined ? String(lead.entrei_contato) : "";
  respondeuInput.value = lead.respondeu !== null && lead.respondeu !== undefined ? String(lead.respondeu) : "";
  agendouReuniaoInput.value = lead.agendou_reuniao !== null && lead.agendou_reuniao !== undefined ? String(lead.agendou_reuniao) : "";
  renovouInput.value = lead.renovou !== null && lead.renovou !== undefined ? String(lead.renovou) : "";
  reuniao3mFeitaInput.checked = lead.reuniao_3m_feita === true;
  reuniao3mAgendadaInput.checked = lead.reuniao_3m_agendada === true;
  reuniao6mAgendadaInput.checked = lead.reuniao_6m_agendada === true;
  reuniaoOnbFeitaInput.checked = lead.onboarding_reuniao_feita === true;
  reuniaoOnbAgendadaInput.checked = lead.onboarding_reuniao_agendada === true;
  reuniaoOnbDataInput.value = lead.onboarding_reuniao_data || "";
  reuniao3mDataInput.value = lead.reuniao_3m_data || "";
  reuniao3mObsInput.value = lead.reuniao_3m_obs || "";
  reuniao6mFeitaInput.checked = lead.reuniao_6m_feita === true;
  reuniao6mDataInput.value = lead.reuniao_6m_data || "";
  reuniao6mObsInput.value = lead.reuniao_6m_obs || "";
  faturamento6mesesInput.value = lead.faturamento_6meses || "";
  dataEntradaAtual = lead.created_at ? parseTimestamp(lead.created_at) : null;
  if (dataEntradaAtual) {
    atualizarProximaRenovacao();
  } else {
    dataRenovacaoInput.value = lead.data_renovacao || "";
  }
  upgradeEmeritosInput.checked = lead.upgrade_emeritos === true;
  faturamentoAtualInput.value = lead.faturamento_atual || "";
  alunosPresencial3mInput.value = lead.alunos_presencial_3m ?? "";
  alunosOnline3mInput.value = lead.alunos_online_3m ?? "";
  alunosPresencial6mInput.value = lead.alunos_presencial_6m ?? "";
  alunosOnline6mInput.value = lead.alunos_online_6m ?? "";
  alunosPresencialInput.value = lead.alunos_presencial || "";
  alunosOnlineInput.value = lead.alunos_online || "";
  informacoesGeraisInput.value = lead.informacoes_gerais || "";
  carregarLinksReunioes(lead.id);

  if (lead.status === "convertido" || lead.status === "formacao") {
    faturamento3mesesField.hidden = false;
    pagamentoDetailsSection.hidden = false;
    if (lead.status === "convertido") {
      renovacaoDetailsSection.hidden = false;
      reuniao6mDetailsSection.hidden = false;
      renovacaoPagamentoSection.hidden = false;
      progressoDetailsSection.hidden = false;
    } else {
      renovacaoDetailsSection.hidden = true;
      reuniao6mDetailsSection.hidden = true;
      renovacaoPagamentoSection.hidden = true;
      progressoDetailsSection.hidden = true;
    }

    if (lead.pagamento_forma === "sinal") {
      sinalValorField.hidden = false;
      sinalDataField.hidden = false;
      sinalValorInput.value = lead.valor_pago ?? lead.pagamento_parcelas ?? "";
      sinalDataInput.value = lead.followup_data || "";
    } else {
      sinalValorField.hidden = true;
      sinalDataField.hidden = true;
    }
  } else if (lead.status === "follow_up") {
    followupDataField.hidden = false;
    pagamentoDetailsSection.hidden = true;
    renovacaoDetailsSection.hidden = true;
    reuniao6mDetailsSection.hidden = true;
    renovacaoPagamentoSection.hidden = true;
    progressoDetailsSection.hidden = true;
    sinalValorField.hidden = true;
    sinalDataField.hidden = true;
  } else {
    faturamento3mesesField.hidden = true;
    pagamentoDetailsSection.hidden = true;
    followupDataField.hidden = true;
    renovacaoDetailsSection.hidden = true;
    reuniao6mDetailsSection.hidden = true;
    renovacaoPagamentoSection.hidden = true;
    progressoDetailsSection.hidden = true;
    sinalValorField.hidden = true;
    sinalDataField.hidden = true;
  }

  submitBtn.textContent = "Salvar alterações";
  cancelEditBtn.hidden = false;
  atualizarProximaRenovacao();
  renderEvolucaoGrafico();
  nomeInput.focus();
  nomeInput.scrollIntoView({ behavior: "smooth", block: "center" });
}

tbody.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const { action, id } = btn.dataset;

  if (action === "delete") {
    if (confirm("Tem certeza que deseja deletar este lead?")) {
      const { error } = await sb.from("leads").delete().eq("id", id);
      if (error) {
        alert("Erro ao deletar lead: " + error.message);
        return;
      }
      await refreshLeads();
    }
  }

  if (action === "edit") {
    loadLeadIntoForm(leadsCache.find((l) => l.id === id));
  }
});

renewalsTbody.addEventListener("click", (e) => {
  const row = e.target.closest("tr[data-id]");
  if (!row) return;
  window.clickMentorado(row.dataset.id);
});

cancelEditBtn.addEventListener("click", resetForm);
document.getElementById("clear-form-btn").addEventListener("click", resetForm);

/* ---------- Cálculo de Reuniões por Período ---------- */

function calcularReunioesPeríodo() {
  const startDate = leadsDataInicialInput.value;
  const endDate = leadsDataFinalInput.value;
  const origemValue = origemFilter.value;
  const abordadoValue = abordadoFilter.value;

  if (!startDate || !endDate) {
    leadsReunioesResumoEl.innerHTML = "";
    leadsReunioesTableWrapper.hidden = true;
    return;
  }

  const start = new Date(startDate + "T00:00:00");
  const end = new Date(endDate + "T23:59:59");

  const todasReunioesFeitas = leadsCache
    .filter((l) => l.status !== "agendado" && l.status !== "nao_compareceu" && l.status !== "nao_respondeu" && l.status !== "desqualificado")
    .filter((l) => {
      if (!origemValue) return true;
      if (origemValue === "Fluxo") return l.origem && l.origem.startsWith("Fluxo");
      return l.origem === origemValue;
    })
    .filter((l) => !abordadoValue || l.abordado_por === abordadoValue)
    .filter((l) => {
      const d = parseTimestamp(l.agendamento_em || l.data_venda || l.created_at);
      return d && d >= start && d <= end;
    })
    .sort((a, b) => parseTimestamp(b.agendamento_em || b.data_venda || b.created_at) - parseTimestamp(a.agendamento_em || a.data_venda || a.created_at));

  const reunioesFeitas = todasReunioesFeitas.length;

  const vendas = todasReunioesFeitas.filter((l) => l.status === "convertido" && typeof l.valor_fechado === "number").length;

  leadsReunioesResumoEl.innerHTML = [
    { label: "Total de Reuniões Feitas", value: reunioesFeitas },
    { label: "Total de Vendas", value: vendas },
  ]
    .map(
      (t) => `
        <div class="summary-tile">
          <span class="label">${t.label}</span>
          <span class="value">${t.value}</span>
        </div>
      `
    )
    .join("");

  leadsReunioesTableBody.innerHTML = todasReunioesFeitas
    .map((l) => {
      const meta = STATUS_META[l.status];
      return `
        <tr>
          <td>${formatDateTimeBR(l.agendamento_em || l.data_venda || l.created_at)}</td>
          <td>${avatarNome(l.nome)}</td>
          <td><span class="badge" style="background:${meta.bg};color:${meta.text}">${escapeHtml(meta.label)}</span></td>
          <td>${escapeHtml(l.origem || "-")}</td>
          <td>${escapeHtml(l.abordado_por || "-")}</td>
          <td>${escapeHtml(l.profissao || "-")}</td>
        </tr>
      `;
    })
    .join("");

  leadsReunioesTableWrapper.hidden = false;
}

leadsCalcularBtn.addEventListener("click", calcularReunioesPeríodo);

/* ---------- Filtros ---------- */

origemFilter.addEventListener("change", () => renderTable(leadsCache));
abordadoFilter.addEventListener("change", () => renderTable(leadsCache));
leadsSearchInput.addEventListener("input", () => renderTable(leadsCache));

statusTabsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".status-tab");
  if (!btn) return;
  activeStatusTab = btn.dataset.status;
  renderTable(leadsCache);
});

/* ---------- Realtime (sincroniza Gabi e Paulo) ---------- */

function setupRealtime() {
  // Pagamentos (parcelas_pagas), renovações e reuniões também precisam atualizar a tela de todos
  ["leads", "parcelas_pagas", "renovacoes", "reunioes_links"].forEach((tabela) => {
    sb.channel(`realtime-${tabela}`)
      .on("postgres_changes", { event: "*", schema: "public", table: tabela }, () => refreshLeads())
      .subscribe();
  });
}

function renderDashboardRenovacoes() {
  const dataInicial = dashDataInicialInput.value;
  const dataFinal = dashDataFinalInput.value;

  if (!dataInicial || !dataFinal) {
    alert("Selecione data inicial e final");
    return;
  }

  const filtrados = leadsCache.filter((l) => {
    if (l.status !== "convertido") return false;
    const dataVenc = l.data_renovacao || l.data_vencimento;
    if (!dataVenc) return false;
    return dataVenc >= dataInicial && dataVenc <= dataFinal;
  });

  const stats = {
    renovacoesPrevistas: filtrados.length,
    renovacoesFeitas: filtrados.filter((l) => l.renovou === true).length,
    entreiContato: filtrados.filter((l) => l.entrei_contato === true).length,
    responderam: filtrados.filter((l) => l.respondeu === true).length,
    agendaram: filtrados.filter((l) => l.agendou_reuniao === true).length,
  };

  dashResumoEl.innerHTML = [
    { label: "Renovações previstas", value: stats.renovacoesPrevistas },
    { label: "Renovações feitas", value: stats.renovacoesFeitas },
    { label: "Entrei em contato", value: stats.entreiContato },
    { label: "Responderam", value: stats.responderam },
    { label: "Agendaram reunião", value: stats.agendaram },
  ]
    .map(
      (t) => `
        <div class="summary-tile">
          <span class="label">${t.label}</span>
          <span class="value">${t.value}</span>
        </div>
      `
    )
    .join("");

  const simNao = (v) => (v === true ? "Sim" : v === false ? "Não" : "-");
  document.getElementById("dash-lista-empty").hidden = filtrados.length !== 0;
  document.getElementById("dash-lista-tbody").innerHTML = filtrados
    .slice()
    .sort((a, b) => (a.data_renovacao || a.data_vencimento).localeCompare(b.data_renovacao || b.data_vencimento))
    .map(
      (l) => `
        <tr>
          <td>${avatarNome(l.nome)}</td>
          <td>${escapeHtml(l.whatsapp || "-")}</td>
          <td>${formatDateBR(l.data_renovacao || l.data_vencimento)}</td>
          <td>${simNao(l.entrei_contato)}</td>
          <td>${simNao(l.respondeu)}</td>
          <td>${simNao(l.agendou_reuniao)}</td>
          <td>${simNao(l.renovou)}</td>
        </tr>`
    )
    .join("");
}

/* ---------- Init ---------- */

/* ---------- Main navigation ---------- */

document.querySelectorAll(".nav-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    const section = btn.dataset.section;
    devolverFormulario();

    document.querySelectorAll(".nav-tab").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".section-container").forEach((s) => s.hidden = true);

    btn.classList.add("active");
    document.getElementById(`section-${section}`).hidden = false;
    if (section === "leads") document.getElementById("section-leads").classList.remove("modo-mentorado");
  });
});

async function startApp() {
  resetForm();
  const now = new Date();
  fatDataInicialInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  fatDataFinalInput.value = todayISO();
  const costPeriod = getCurrentCostPeriodDates();
  custoDataInicialInput.value = costPeriod.start;
  custoDataFinalInput.value = costPeriod.end;
  dashDataInicialInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  dashDataFinalInput.value = todayISO();

  await refreshLeads();
  setupRealtime();
}

dashAtualizarBtn.addEventListener("click", renderDashboardRenovacoes);

document.getElementById("alertas-tabs").addEventListener("click", (e) => {
  const btn = e.target.closest(".status-tab");
  if (!btn) return;
  document.querySelectorAll("#alertas-tabs .status-tab").forEach((el) => el.classList.toggle("active", el === btn));
  ["3m", "6m", "dash", "cronograma"].forEach((k) => {
    document.getElementById(`alertas-${k}`).hidden = btn.dataset.alerta !== k;
  });
});

const evtProximosCarrosselEl = document.getElementById("evt-proximos");
document.getElementById("prox-anterior").addEventListener("click", () => {
  evtProximosCarrosselEl.scrollBy({ left: -evtProximosCarrosselEl.clientWidth * 0.8, behavior: "smooth" });
});
document.getElementById("prox-proxima").addEventListener("click", () => {
  evtProximosCarrosselEl.scrollBy({ left: evtProximosCarrosselEl.clientWidth * 0.8, behavior: "smooth" });
});

document.querySelector('.nav-tab[data-section="faturamento"]').addEventListener("click", () => {
  window.dispatchEvent(new Event("resize"));
});

// ===== Exportar agendamentos (CSV) =====
const EXPORT_COLUNAS = [
  ["nome", "Nome"],
  ["whatsapp", "WhatsApp"],
  ["email", "E-mail"],
  ["instagram", "Instagram"],
  ["profissao", "Profissão"],
  ["status", "Status"],
  ["origem", "Origem"],
  ["criativo", "Criativo"],
  ["fluxo", "Fluxo"],
  ["abordado_por", "Agendado por"],
  ["tipo_mentoria", "Tipo de mentoria"],
  ["data_cadastro", "Data de cadastro"],
  ["agendamento_em", "Agendamento em"],
  ["valor_fechado", "Valor fechado"],
  ["fechado_por", "Fechado por"],
  ["dificuldade", "Principais dores"],
];

function exportCelula(valor) {
  const texto = valor === null || valor === undefined ? "" : String(valor);
  return `"${texto.replace(/"/g, '""')}"`;
}

function baixarAgendamentosCSV() {
  const inicio = document.getElementById("export-data-inicio").value;
  const fim = document.getElementById("export-data-fim").value;
  const categoria = document.getElementById("export-status").value;
  const origem = document.getElementById("export-origem").value;

  if (inicio && fim && inicio > fim) {
    alert("A data inicial é depois da data final.");
    return;
  }

  const filtrados = leadsCache
    .filter((l) => {
      if (!l.created_at) return false;
      const dataCadastro = isoFromDate(parseTimestamp(l.created_at));
      if (inicio && dataCadastro < inicio) return false;
      if (fim && dataCadastro > fim) return false;
      if (categoria && l.status !== categoria) return false;
      if (origem === "Fluxo" && !(l.origem || "").startsWith("Fluxo")) return false;
      if (origem && origem !== "Fluxo" && l.origem !== origem) return false;
      return true;
    })
    .sort((a, b) => parseTimestamp(a.created_at) - parseTimestamp(b.created_at));

  if (!filtrados.length) {
    alert("Nenhum agendamento encontrado com esses filtros.");
    return;
  }

  const linhas = [EXPORT_COLUNAS.map(([, titulo]) => exportCelula(titulo)).join(";")];
  filtrados.forEach((l) => {
    const linha = EXPORT_COLUNAS.map(([campo]) => {
      if (campo === "data_cadastro") return exportCelula(formatDateBR(isoFromDate(parseTimestamp(l.created_at))));
      if (campo === "agendamento_em") return exportCelula(l.agendamento_em ? formatDateBR(isoFromDate(parseTimestamp(l.agendamento_em))) : "");
      return exportCelula(l[campo]);
    });
    linhas.push(linha.join(";"));
  });

  // BOM UTF-8 para o Excel abrir os acentos corretamente
  const blob = new Blob(["\uFEFF" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const sufixo = [inicio || "inicio", fim || "hoje", categoria || "todas", origem || "todas_origens"].join("_");
  a.href = url;
  a.download = `agendamentos_${sufixo}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

document.getElementById("export-leads-btn").addEventListener("click", baixarAgendamentosCSV);
