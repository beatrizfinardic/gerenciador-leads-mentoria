/* ---------- Tráfego por criativo ----------
   Cruza o relatório de anúncios do Gerenciador (CSV) com os leads de origem
   "Formulário" do sistema. A planilha do formulário (CSV) é opcional: conta os
   leads de cada criativo e identifica pelo WhatsApp o criativo de quem foi
   cadastrado sem ele. Os arquivos ficam salvos só neste navegador. */

const TRF_STORAGE_META = "trafego_meta_csv";
const TRF_STORAGE_FORM = "trafego_form_csv";
const TRF_SEM_CRIATIVO = "__sem_criativo__";

const TRF_COMPARECEU = ["convertido", "perdido", "follow_up"];
const TRF_FALTOU = ["nao_compareceu", "nao_respondeu"];
const TRF_A_CONFIRMAR = ["agendado", "confirmado"];

const trfMetaFile = document.getElementById("trf-meta-file");
const trfFormFile = document.getElementById("trf-form-file");
const trfMetaInfo = document.getElementById("trf-meta-info");
const trfFormInfo = document.getElementById("trf-form-info");
const trfDataInicial = document.getElementById("trf-data-inicial");
const trfDataFinal = document.getElementById("trf-data-final");
const trfVazio = document.getElementById("trf-vazio");
const trfConteudo = document.getElementById("trf-conteudo");

let trfMeta = null; // { nome, inicio, fim, anuncios: Map(chave -> dados) }
let trfForm = null; // { nome, leads: [{ chave, nome, tel8, data }] }
let trfChartRetorno = null;
let trfChartCustos = null;
let trfChartFunil = null;
let trfChartGasto = null;
let trfChartFunilGeral = null;

/* ----- utilidades ----- */

function trfChave(nome) {
  return String(nome || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function trfTel8(tel) {
  const d = String(tel || "").replace(/\D/g, "");
  return d.length >= 8 ? d.slice(-8) : "";
}

// Aceita "1234.56", "1.234,56", "1234,56" e "R$ 1.234,56"
function trfNum(v) {
  let s = String(v ?? "").trim().replace(/[R$\s%]/g, "");
  if (!s) return 0;
  if (s.includes(",") && s.includes(".")) {
    s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (s.includes(",")) {
    s = s.replace(",", ".");
  }
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

// Contagens (impressões, leads): "1.297" é mil duzentos e noventa e sete
function trfInt(v) {
  const s = String(v ?? "").trim();
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return parseInt(s.replace(/[.,]/g, ""), 10);
  return Math.round(trfNum(s));
}

function trfParseCSV(texto) {
  texto = texto.replace(/^﻿/, "");
  const primeira = texto.split(/\r?\n/, 1)[0];
  const contar = (c) => primeira.split(c).length;
  const sep = [";", ",", "\t"].sort((a, b) => contar(b) - contar(a))[0];

  const linhas = [];
  let linha = [];
  let campo = "";
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === sep) { linha.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      linha.push(campo); campo = "";
      if (linha.some((x) => x.trim() !== "")) linhas.push(linha);
      linha = [];
    } else campo += c;
  }
  linha.push(campo);
  if (linha.some((x) => x.trim() !== "")) linhas.push(linha);
  return linhas;
}

function trfColuna(cabecalho, ...testes) {
  const h = cabecalho.map(trfChave);
  for (const teste of testes) {
    const i = h.findIndex(teste);
    if (i !== -1) return i;
  }
  return -1;
}

// "2026-10-27", "27/10/2026" ou "2026-10-27T21:36:42-05:00" -> "2026-10-27"
function trfDataISO(v) {
  const s = String(v || "").trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return "";
}

const trfBRL = (v) => (v == null ? "–" : formatBRL(v));
const trfPct = (v, casas = 1) => (v == null ? "–" : `${v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })}%`);
const trfInteiro = (v) => (v == null ? "–" : v.toLocaleString("pt-BR"));
const trfDec = (v, casas = 2) => (v == null ? "–" : v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }));
const trfDiv = (a, b) => (b ? a / b : null);

/* ----- leitura dos arquivos ----- */

function trfLerMeta(texto, nomeArquivo) {
  const linhas = trfParseCSV(texto);
  if (linhas.length < 2) throw new Error("O arquivo está vazio.");
  const cab = linhas[0];
  const col = {
    nome: trfColuna(cab, (h) => h.startsWith("nome do anuncio"), (h) => h === "anuncio"),
    gasto: trfColuna(cab, (h) => h.startsWith("valor gasto"), (h) => h.startsWith("valor usado")),
    impressoes: trfColuna(cab, (h) => h === "impressoes"),
    frequencia: trfColuna(cab, (h) => h.startsWith("frequencia")),
    ctr: trfColuna(cab, (h) => h.startsWith("ctr") && h.includes("link"), (h) => h.startsWith("ctr")),
    cpc: trfColuna(cab, (h) => h.startsWith("cpc")),
    leads: trfColuna(cab, (h) => h === "leads", (h) => /^leads\b/.test(h) && !h.includes("custo")),
    inicio: trfColuna(cab, (h) => h.startsWith("inicio dos relatorios")),
    fim: trfColuna(cab, (h) => h.startsWith("encerramento dos relatorios")),
  };
  if (col.nome === -1 || col.gasto === -1) {
    throw new Error('Não encontrei as colunas "Nome do anúncio" e "Valor gasto". Exporte o relatório no nível de anúncio.');
  }

  const anuncios = new Map();
  let inicio = "";
  let fim = "";
  linhas.slice(1).forEach((l) => {
    const nome = (l[col.nome] || "").trim();
    if (!nome) return; // linha de total do Gerenciador
    const chave = trfChave(nome);
    const gasto = trfNum(l[col.gasto]);
    const imp = col.impressoes !== -1 ? trfInt(l[col.impressoes]) : 0;
    const freq = col.frequencia !== -1 ? trfNum(l[col.frequencia]) : 0;
    const ctr = col.ctr !== -1 ? trfNum(l[col.ctr]) : 0;
    const cpc = col.cpc !== -1 ? trfNum(l[col.cpc]) : 0;
    const a = anuncios.get(chave) || { nome, gasto: 0, impressoes: 0, alcance: 0, cliquesLink: 0, cliques: 0, leadsMeta: null };
    a.gasto += gasto;
    a.impressoes += imp;
    a.alcance += freq ? imp / freq : 0;
    a.cliquesLink += (ctr * imp) / 100;
    a.cliques += cpc ? gasto / cpc : 0;
    if (col.leads !== -1) a.leadsMeta = (a.leadsMeta || 0) + trfInt(l[col.leads]);
    anuncios.set(chave, a);

    const ini = col.inicio !== -1 ? trfDataISO(l[col.inicio]) : "";
    const end = col.fim !== -1 ? trfDataISO(l[col.fim]) : "";
    if (ini && (!inicio || ini < inicio)) inicio = ini;
    if (end && (!fim || end > fim)) fim = end;
  });
  if (!anuncios.size) throw new Error("Nenhum anúncio encontrado no arquivo.");
  return { nome: nomeArquivo, inicio, fim, anuncios };
}

function trfLerForm(texto, nomeArquivo) {
  const linhas = trfParseCSV(texto);
  if (linhas.length < 2) throw new Error("O arquivo está vazio.");
  const cab = linhas[0];
  const col = {
    anuncio: trfColuna(cab, (h) => h === "ad_name", (h) => h.startsWith("nome do anuncio")),
    telefone: trfColuna(cab, (h) => h === "phone_number", (h) => h.includes("telefone"), (h) => h.includes("whatsapp")),
    data: trfColuna(cab, (h) => h === "created_time", (h) => h.includes("data")),
    nome: trfColuna(cab, (h) => h === "full_name", (h) => h === "nome"),
  };
  if (col.anuncio === -1) throw new Error('Não encontrei a coluna "ad_name" na planilha do formulário.');
  const leads = linhas
    .slice(1)
    .map((l) => ({
      chave: trfChave(l[col.anuncio]),
      anuncio: (l[col.anuncio] || "").trim(),
      nome: col.nome !== -1 ? (l[col.nome] || "").trim() : "",
      tel8: col.telefone !== -1 ? trfTel8(l[col.telefone]) : "",
      data: col.data !== -1 ? trfDataISO(l[col.data]) : "",
    }))
    .filter((l) => l.chave);
  return { nome: nomeArquivo, leads };
}

function trfCarregarSalvos() {
  try {
    const meta = JSON.parse(localStorage.getItem(TRF_STORAGE_META) || "null");
    if (meta) trfMeta = trfLerMeta(meta.texto, meta.nome);
  } catch (e) { console.warn("Tráfego: relatório salvo inválido", e); }
  try {
    const form = JSON.parse(localStorage.getItem(TRF_STORAGE_FORM) || "null");
    if (form) trfForm = trfLerForm(form.texto, form.nome);
  } catch (e) { console.warn("Tráfego: planilha salva inválida", e); }
}

async function trfSalvar(chave, nome, texto) {
  try {
    localStorage.setItem(chave, JSON.stringify({ nome, texto }));
  } catch (e) {
    console.warn("Tráfego: não foi possível salvar o arquivo no navegador", e);
  }
  const { error } = await sb
    .from("trafego_arquivos")
    .upsert({ id: chave, nome, texto, updated_at: new Date().toISOString() });
  if (error) alert("Arquivo carregado, mas não consegui salvar no sistema: " + error.message);
}

// Carrega os arquivos salvos no banco, para o painel aparecer para toda a equipe
async function trfCarregarDoBanco() {
  try {
    const { data, error } = await sb.from("trafego_arquivos").select("id, nome, texto");
    if (error) throw error;
    trfMeta = null;
    trfForm = null;
    (data || []).forEach((r) => {
      if (r.id === TRF_STORAGE_META) trfMeta = trfLerMeta(r.texto, r.nome);
      if (r.id === TRF_STORAGE_FORM) trfForm = trfLerForm(r.texto, r.nome);
    });
    if (trfMeta && trfMeta.inicio && !trfDataInicial.value) trfDataInicial.value = trfMeta.inicio;
    if (trfMeta && trfMeta.fim && !trfDataFinal.value) trfDataFinal.value = trfMeta.fim;
  } catch (e) {
    console.warn("Tráfego: não consegui carregar os arquivos do sistema", e);
  }
}

function trfAtualizarInfos() {
  trfMetaInfo.textContent = trfMeta
    ? `${trfMeta.nome} · ${trfMeta.anuncios.size} anúncios${trfMeta.inicio ? ` · ${formatDateBR(trfMeta.inicio)} a ${formatDateBR(trfMeta.fim)}` : ""}`
    : "";
  trfFormInfo.textContent = trfForm ? `${trfForm.nome} · ${trfForm.leads.length} leads` : "";
}

trfMetaFile.addEventListener("change", async () => {
  const arquivo = trfMetaFile.files[0];
  if (!arquivo) return;
  try {
    const texto = await arquivo.text();
    trfMeta = trfLerMeta(texto, arquivo.name);
    await trfSalvar(TRF_STORAGE_META, arquivo.name, texto);
    if (trfMeta.inicio) trfDataInicial.value = trfMeta.inicio;
    if (trfMeta.fim) trfDataFinal.value = trfMeta.fim;
    trfRender();
  } catch (e) {
    alert("Não consegui ler o relatório do Gerenciador: " + e.message);
  }
  trfMetaFile.value = "";
});

trfFormFile.addEventListener("change", async () => {
  const arquivo = trfFormFile.files[0];
  if (!arquivo) return;
  try {
    const texto = await arquivo.text();
    trfForm = trfLerForm(texto, arquivo.name);
    await trfSalvar(TRF_STORAGE_FORM, arquivo.name, texto);
    trfRender();
  } catch (e) {
    alert("Não consegui ler a planilha do formulário: " + e.message);
  }
  trfFormFile.value = "";
});

document.getElementById("trf-limpar-btn").addEventListener("click", async () => {
  if (!confirm("Remover os arquivos de tráfego salvos no sistema? Eles deixam de aparecer para toda a equipe.")) return;
  localStorage.removeItem(TRF_STORAGE_META);
  localStorage.removeItem(TRF_STORAGE_FORM);
  const { error } = await sb.from("trafego_arquivos").delete().in("id", [TRF_STORAGE_META, TRF_STORAGE_FORM]);
  if (error) alert("Não consegui remover no sistema: " + error.message);
  trfMeta = null;
  trfForm = null;
  trfRender();
});

document.getElementById("trf-atualizar-btn").addEventListener("click", () => trfRender());

/* ----- cálculo ----- */

function trfCalcular() {
  const ini = trfDataInicial.value;
  const fim = trfDataFinal.value;
  const noPeriodo = (iso) => iso && (!ini || iso >= ini) && (!fim || iso <= fim);

  const linhas = new Map();
  const linha = (chave, nome) => {
    if (!linhas.has(chave)) {
      linhas.set(chave, {
        chave, nome, anuncio: null, leadsForm: 0,
        agendamentos: 0, compareceu: 0, faltou: 0, aConfirmar: 0, vendas: 0, faturamento: 0,
      });
    }
    return linhas.get(chave);
  };

  trfMeta.anuncios.forEach((a, chave) => { linha(chave, a.nome).anuncio = a; });

  // Planilha do formulário: leads por criativo e índice por WhatsApp
  const porTelefone = new Map();
  if (trfForm) {
    trfForm.leads.forEach((l) => {
      if (l.tel8 && !porTelefone.has(l.tel8)) porTelefone.set(l.tel8, l);
      if (!l.data || noPeriodo(l.data)) linha(l.chave, l.anuncio).leadsForm++;
    });
  }

  const identificadosPeloWhats = [];
  const semCriativo = [];
  const leadsSistema = (typeof leadsCache !== "undefined" ? leadsCache : []).filter((l) => {
    if (l.origem !== "Formulário" || !l.created_at) return false;
    return noPeriodo(isoFromDate(parseTimestamp(l.created_at)));
  });

  leadsSistema.forEach((l) => {
    let alvo;
    if (l.criativo && l.criativo.trim()) {
      alvo = linha(trfChave(l.criativo), l.criativo.trim());
    } else {
      const doForm = porTelefone.get(trfTel8(l.whatsapp));
      if (doForm) {
        alvo = linha(doForm.chave, doForm.anuncio);
        identificadosPeloWhats.push({ lead: l, criativo: doForm.anuncio });
      } else {
        alvo = linha(TRF_SEM_CRIATIVO, "Sem criativo identificado");
        semCriativo.push(l);
      }
    }
    alvo.agendamentos++;
    if (TRF_COMPARECEU.includes(l.status)) alvo.compareceu++;
    if (TRF_FALTOU.includes(l.status)) alvo.faltou++;
    if (TRF_A_CONFIRMAR.includes(l.status)) alvo.aConfirmar++;
    if (l.status === "convertido") {
      alvo.vendas++;
      alvo.faturamento += Number(l.valor_fechado) || 0;
    }
  });

  const usarLeadsForm = !!trfForm;
  const resultado = [...linhas.values()].map((r) => {
    const a = r.anuncio;
    const gasto = a ? a.gasto : 0;
    const leads = usarLeadsForm ? r.leadsForm : a && a.leadsMeta != null ? a.leadsMeta : null;
    return {
      ...r,
      gasto,
      leads,
      impressoes: a ? a.impressoes : null,
      cpm: a ? trfDiv(a.gasto * 1000, a.impressoes) : null,
      frequencia: a ? trfDiv(a.impressoes, a.alcance) : null,
      ctr: a ? trfDiv(a.cliquesLink * 100, a.impressoes) : null,
      cpc: a ? trfDiv(a.gasto, a.cliques) : null,
      cpl: leads ? gasto / leads : null,
      taxaAgendamento: leads ? (r.agendamentos / leads) * 100 : null,
      custoAgendamento: a ? trfDiv(gasto, r.agendamentos) : null,
      custoVenda: a ? trfDiv(gasto, r.vendas) : null,
      retorno: gasto ? r.faturamento / gasto : null,
    };
  });

  resultado.sort((x, y) => {
    if (x.chave === TRF_SEM_CRIATIVO) return 1;
    if (y.chave === TRF_SEM_CRIATIVO) return -1;
    return y.gasto - x.gasto || y.agendamentos - x.agendamentos;
  });

  const soma = (campo) => resultado.reduce((t, r) => t + (r[campo] || 0), 0);
  const anuncios = [...trfMeta.anuncios.values()];
  const imp = anuncios.reduce((t, a) => t + a.impressoes, 0);
  const gastoTotal = soma("gasto");
  const temLeads = resultado.some((r) => r.leads != null);
  const leadsTotal = temLeads ? soma("leads") : null;
  const agend = soma("agendamentos");
  const vendas = soma("vendas");
  const fat = soma("faturamento");
  const total = {
    nome: "Total",
    gasto: gastoTotal,
    impressoes: imp,
    cpm: trfDiv(gastoTotal * 1000, imp),
    frequencia: null,
    ctr: trfDiv(anuncios.reduce((t, a) => t + a.cliquesLink, 0) * 100, imp),
    cpc: trfDiv(gastoTotal, anuncios.reduce((t, a) => t + a.cliques, 0)),
    leads: leadsTotal,
    cpl: leadsTotal ? gastoTotal / leadsTotal : null,
    agendamentos: agend,
    taxaAgendamento: leadsTotal ? (agend / leadsTotal) * 100 : null,
    custoAgendamento: trfDiv(gastoTotal, agend),
    compareceu: soma("compareceu"),
    faltou: soma("faltou"),
    aConfirmar: soma("aConfirmar"),
    vendas,
    custoVenda: trfDiv(gastoTotal, vendas),
    faturamento: fat,
    retorno: gastoTotal ? fat / gastoTotal : null,
  };

  const nomesMeta = new Set(trfMeta.anuncios.keys());
  const criativosSemAnuncio = resultado.filter(
    (r) => r.chave !== TRF_SEM_CRIATIVO && !nomesMeta.has(r.chave) && r.agendamentos > 0
  );

  return { linhas: resultado, total, identificadosPeloWhats, semCriativo, criativosSemAnuncio, usarLeadsForm };
}

/* ----- exibição ----- */

function trfRender() {
  trfAtualizarInfos();
  trfAtualizarSugestoes();
  if (!trfMeta) {
    trfVazio.hidden = false;
    trfConteudo.hidden = true;
    return;
  }
  trfVazio.hidden = true;
  trfConteudo.hidden = false;

  const d = trfCalcular();
  const t = d.total;

  document.getElementById("trf-resumo").innerHTML = [
    { label: "Investimento", value: trfBRL(t.gasto) },
    { label: "Leads", value: trfInteiro(t.leads) },
    { label: "Custo por lead", value: trfBRL(t.cpl) },
    { label: "Agendamentos", value: trfInteiro(t.agendamentos) },
    { label: "Custo por agendamento", value: trfBRL(t.custoAgendamento) },
    { label: "Vendas", value: trfInteiro(t.vendas) },
    { label: "Custo por venda", value: trfBRL(t.custoVenda) },
    { label: "Faturamento", value: trfBRL(t.faturamento) },
    { label: "Retorno (R$ por R$ 1)", value: trfDec(t.retorno) },
  ]
    .map((x) => `<div class="summary-tile"><span class="label">${x.label}</span><span class="value">${x.value}</span></div>`)
    .join("");

  trfRenderDashboard(d);
  const avisoEl = document.getElementById("trf-aviso");
  if (d.semCriativo.length) {
    const nomes = d.semCriativo.slice(0, 5).map((l) => escapeHtml(l.nome)).join(", ");
    const restante = d.semCriativo.length - 5;
    avisoEl.innerHTML = `<strong>${d.semCriativo.length} lead(s) do formulário sem criativo</strong>: ${nomes}${restante > 0 ? ` e mais ${restante}` : ""}. Preencha o campo Criativo no cadastro deles para entrarem no ranking (a lista completa está no fim da página).`;
    avisoEl.hidden = false;
  } else {
    avisoEl.hidden = true;
  }

  const classe = (r) =>
    r.chave === TRF_SEM_CRIATIVO ? "trf-sem-match" : r.vendas > 0 ? "trf-destaque" : "";

  const midia = d.linhas.filter((r) => r.anuncio);
  document.getElementById("trf-tabela-midia").innerHTML = `
    <thead><tr>
      <th>Criativo</th><th class="num">Gasto</th><th class="num">Impressões</th><th class="num">CPM</th>
      <th class="num">Frequência</th><th class="num">CTR (link)</th><th class="num">CPC</th>
    </tr></thead>
    <tbody>
      ${[...midia, t]
        .map(
          (r) => `<tr class="${r === t ? "trf-total" : ""}">
            <td>${escapeHtml(r.nome)}</td>
            <td class="num">${trfBRL(r.gasto)}</td>
            <td class="num">${trfInteiro(r.impressoes)}</td>
            <td class="num">${trfBRL(r.cpm)}</td>
            <td class="num">${trfDec(r.frequencia)}</td>
            <td class="num">${trfPct(r.ctr, 2)}</td>
            <td class="num">${trfBRL(r.cpc)}</td>
          </tr>`
        )
        .join("")}
    </tbody>`;

  document.getElementById("trf-tabela-funil").innerHTML = `
    <thead><tr>
      <th>Criativo</th><th class="num">Gasto</th><th class="num">Leads</th><th class="num">Custo por lead</th>
      <th class="num">Agend.</th><th class="num">Lead → agend.</th><th class="num">Custo por agend.</th>
      <th class="num">Compareceu</th><th class="num">Faltou</th><th class="num">A confirmar</th>
      <th class="num">Vendas</th><th class="num">Custo por venda</th><th class="num">Faturamento</th><th class="num">Retorno</th>
    </tr></thead>
    <tbody>
      ${[...d.linhas, t]
        .map(
          (r) => `<tr class="${r === t ? "trf-total" : classe(r)}">
            <td>${escapeHtml(r.nome)}</td>
            <td class="num">${r.anuncio || r === t ? trfBRL(r.gasto) : "–"}</td>
            <td class="num">${trfInteiro(r.leads)}</td>
            <td class="num">${trfBRL(r.cpl)}</td>
            <td class="num">${trfInteiro(r.agendamentos)}</td>
            <td class="num">${trfPct(r.taxaAgendamento)}</td>
            <td class="num">${trfBRL(r.custoAgendamento)}</td>
            <td class="num">${trfInteiro(r.compareceu)}</td>
            <td class="num">${trfInteiro(r.faltou)}</td>
            <td class="num">${trfInteiro(r.aConfirmar)}</td>
            <td class="num">${trfInteiro(r.vendas)}</td>
            <td class="num">${trfBRL(r.custoVenda)}</td>
            <td class="num">${r.faturamento ? trfBRL(r.faturamento) : "–"}</td>
            <td class="num">${trfDec(r.retorno)}</td>
          </tr>`
        )
        .join("")}
    </tbody>`;

  trfRenderPendencias(d);
  trfRenderGraficos(d.linhas.filter((r) => r.chave !== TRF_SEM_CRIATIVO && (r.gasto > 0 || r.faturamento > 0)));
}

function trfRenderPendencias(d) {
  const blocos = [];
  if (!d.usarLeadsForm && d.total.leads == null) {
    blocos.push(
      "<p><strong>Leads e custo por lead:</strong> o relatório do Gerenciador não tem a coluna de leads. Suba a planilha do formulário para preencher essas colunas.</p>"
    );
  }
  if (d.identificadosPeloWhats.length) {
    blocos.push(
      `<p><strong>Criativo identificado pelo WhatsApp</strong> (preencha o campo Criativo no cadastro para não depender da planilha):</p>
      <ul>${d.identificadosPeloWhats
        .map((x) => `<li>${escapeHtml(x.lead.nome)} → ${escapeHtml(x.criativo)}</li>`)
        .join("")}</ul>`
    );
  }
  if (d.semCriativo.length) {
    blocos.push(
      `<p><strong>Leads do formulário sem criativo</strong> (não encontrados na planilha pelo WhatsApp):</p>
      <ul>${d.semCriativo
        .map((l) => `<li>${escapeHtml(l.nome)} · ${escapeHtml(l.whatsapp || "sem WhatsApp")}</li>`)
        .join("")}</ul>`
    );
  }
  if (d.criativosSemAnuncio.length) {
    blocos.push(
      `<p><strong>Criativos do sistema que não aparecem no relatório</strong> (confira se o nome está igual ao do Gerenciador):</p>
      <ul>${d.criativosSemAnuncio.map((r) => `<li>${escapeHtml(r.nome)}</li>`).join("")}</ul>`
    );
  }
  document.getElementById("trf-pendencias").innerHTML = blocos.join("");
}

function trfRenderGraficos(linhas) {
  if (typeof Chart === "undefined") return;
  const labels = linhas.map((r) => r.nome);
  const moeda = (v) => formatBRL(v);
  const opcoes = {
    plugins: {
      tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${c.raw == null ? "–" : moeda(c.raw)}` } },
    },
    scales: {
      y: { beginAtZero: true, ticks: { callback: (v) => moeda(v) }, grid: { color: "#e5e7eb" } },
      x: { ticks: { autoSkip: false, maxRotation: 30, minRotation: 0 } },
    },
  };

  if (trfChartRetorno) trfChartRetorno.destroy();
  trfChartRetorno = new Chart(document.getElementById("trf-chart-retorno"), {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "Investimento", data: linhas.map((r) => r.gasto), backgroundColor: "#9ca3af", borderRadius: 4 },
        { label: "Faturamento", data: linhas.map((r) => r.faturamento), backgroundColor: "#166534", borderRadius: 4 },
      ],
    },
    options: opcoes,
  });

  if (trfChartCustos) trfChartCustos.destroy();
  trfChartCustos = new Chart(document.getElementById("trf-chart-custos"), {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "Custo por lead", data: linhas.map((r) => r.cpl), backgroundColor: "#93c5fd", borderRadius: 4 },
        { label: "Custo por agendamento", data: linhas.map((r) => r.custoAgendamento), backgroundColor: "#2563eb", borderRadius: 4 },
        { label: "Custo por venda", data: linhas.map((r) => r.custoVenda), backgroundColor: "#1e3a8a", borderRadius: 4 },
      ],
    },
    options: opcoes,
  });

  const comCriativo = linhas.filter((r) => r.anuncio);

  if (trfChartFunil) trfChartFunil.destroy();
  trfChartFunil = new Chart(document.getElementById("trf-chart-funil"), {
    type: "bar",
    data: {
      labels: comCriativo.map((r) => r.nome),
      datasets: [
        {
          type: "bar",
          label: "Leads",
          data: comCriativo.map((r) => r.leads),
          backgroundColor: "#bfdbfe",
          borderRadius: 4,
          yAxisID: "y",
          order: 2,
        },
        {
          type: "line",
          label: "Vendas",
          data: comCriativo.map((r) => r.vendas),
          borderColor: "#166534",
          backgroundColor: "#166534",
          borderWidth: 3,
          pointRadius: 6,
          pointHoverRadius: 8,
          tension: 0.2,
          yAxisID: "y1",
          order: 1,
        },
      ],
    },
    options: {
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { position: "bottom" },
        tooltip: {
          callbacks: {
            afterBody: (itens) => {
              const r = comCriativo[itens[0].dataIndex];
              if (!r) return "";
              return [
                `Gasto: ${formatBRL(r.gasto)}`,
                `Custo por lead: ${r.cpl == null ? "–" : formatBRL(r.cpl)}`,
                `Custo por venda: ${r.custoVenda == null ? "–" : formatBRL(r.custoVenda)}`,
              ];
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          position: "left",
          title: { display: true, text: "Leads" },
          ticks: { precision: 0 },
          grid: { color: "#e5e7eb" },
        },
        y1: {
          beginAtZero: true,
          position: "right",
          title: { display: true, text: "Vendas" },
          ticks: { precision: 0 },
          grid: { drawOnChartArea: false },
        },
        x: { ticks: { autoSkip: false, maxRotation: 30, minRotation: 0 } },
      },
    },
  });

  if (trfChartGasto) trfChartGasto.destroy();
  trfChartGasto = new Chart(document.getElementById("trf-chart-gasto"), {
    type: "doughnut",
    data: {
      labels: comCriativo.map((r) => r.nome),
      datasets: [
        {
          data: comCriativo.map((r) => r.gasto),
          backgroundColor: ["#1e3a8a", "#2563eb", "#93c5fd", "#166534", "#86efac", "#9ca3af", "#fbbf24", "#f97316"],
        },
      ],
    },
    options: {
      plugins: {
        legend: { position: "right" },
        tooltip: { callbacks: { label: (c) => `${c.label}: ${formatBRL(c.raw)}` } },
      },
    },
  });
}

/* ----- download do relatório (CSV para Excel) ----- */
function trfBaixarCSV() {
  if (!trfMeta) return;
  const d = trfCalcular();
  const num = (v) => (v == null || isNaN(v) ? "" : Number(v).toFixed(2).replace(".", ","));
  const cab = [
    "Criativo", "Gasto", "Leads", "Custo por lead", "Agendamentos", "Custo por agendamento",
    "Vendas", "Custo por venda", "Faturamento", "Retorno",
  ];
  const linhas = [cab.join(";")];
  d.linhas.forEach((r) => {
    const campos = [
      r.nome, num(r.gasto), r.leads, num(r.cpl), r.agendamentos, num(r.custoAgendamento),
      r.vendas, num(r.custoVenda), num(r.faturamento), num(r.retorno),
    ];
    linhas.push(campos.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";"));
  });
  const blob = new Blob(["﻿" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `trafego_criativos_${trfDataInicial.value || "inicio"}_${trfDataFinal.value || "fim"}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

document.getElementById("trf-baixar-btn").addEventListener("click", trfBaixarCSV);

/* ----- sugestões no campo Criativo do cadastro (continua texto livre) ----- */

function trfAtualizarSugestoes() {
  const lista = document.getElementById("criativos-sugestoes");
  if (!lista) return;
  const nomes = new Map();
  if (trfMeta) trfMeta.anuncios.forEach((a, chave) => nomes.set(chave, a.nome));
  (typeof leadsCache !== "undefined" ? leadsCache : []).forEach((l) => {
    if (l.criativo && l.criativo.trim()) {
      const chave = trfChave(l.criativo);
      if (!nomes.has(chave)) nomes.set(chave, l.criativo.trim());
    }
  });
  lista.innerHTML = [...nomes.values()]
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .map((n) => `<option value="${escapeHtml(n).replace(/"/g, "&quot;")}"></option>`)
    .join("");
}

document.getElementById("criativo").addEventListener("focus", trfAtualizarSugestoes);

/* ----- início ----- */

(function trfIniciar() {
  const agora = new Date();
  trfDataInicial.value = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-01`;
  trfDataFinal.value = todayISO();
  trfCarregarSalvos();
  if (trfMeta && trfMeta.inicio) trfDataInicial.value = trfMeta.inicio;
  if (trfMeta && trfMeta.fim) trfDataFinal.value = trfMeta.fim;
  trfAtualizarInfos();
})();

document.querySelector('.nav-tab[data-section="trafego"]').addEventListener("click", async () => {
  await trfCarregarDoBanco();
  trfRender();
});

/* ----- baixar as tabelas exatamente como aparecem na tela (CSV para Excel) ----- */
function trfBaixarTabela(idTabela, nomeArquivo) {
  const tabela = document.getElementById(idTabela);
  if (!tabela || !tabela.rows.length) return;
  const linhas = Array.from(tabela.rows).map((tr) =>
    Array.from(tr.cells)
      .map((c) => `"${c.textContent.trim().replace(/\s+/g, " ").replace(/"/g, '""')}"`)
      .join(";")
  );
  const blob = new Blob(["\uFEFF" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${nomeArquivo}_${trfDataInicial.value || "inicio"}_${trfDataFinal.value || "fim"}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

document.getElementById("trf-baixar-funil-btn").addEventListener("click", () =>
  trfBaixarTabela("trf-tabela-funil", "trafego_funil_criativos")
);
document.getElementById("trf-baixar-midia-btn").addEventListener("click", () =>
  trfBaixarTabela("trf-tabela-midia", "trafego_midia_criativos")
);

/* ----- painel visual: funil geral e ranking por criativo ----- */
function trfRenderDashboard(d) {
  trfRenderResumoFunil(d);
  const t = d.total;
  const pct = (a, b) => (b ? `${((a / b) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%` : "–");

  // Etapas do funil com a taxa de passagem entre elas
  const etapas = [
    { nome: "Leads", valor: t.leads, taxa: null },
    { nome: "Agendamentos", valor: t.agendamentos, taxa: pct(t.agendamentos, t.leads) },
    { nome: "Compareceram", valor: t.compareceu, taxa: pct(t.compareceu, t.agendamentos) },
    { nome: "Vendas", valor: t.vendas, taxa: pct(t.vendas, t.compareceu) },
  ];
  document.getElementById("trf-funil-etapas").innerHTML = etapas
    .map(
      (e, i) => `
        ${i > 0 ? `<div class="trf-seta"><span>${e.taxa}</span><small>passam para a etapa</small></div>` : ""}
        <div class="trf-etapa trf-etapa-${i}">
          <span class="label">${e.nome}</span>
          <span class="valor">${trfInteiro(e.valor)}</span>
        </div>`
    )
    .join("") +
    `<div class="trf-seta trf-seta-total"><span>${pct(t.vendas, t.leads)}</span><small>de lead a venda</small></div>`;

  if (typeof Chart !== "undefined") {
    if (trfChartFunilGeral) trfChartFunilGeral.destroy();
    const porCriativo = d.linhas
      .filter((r) => r.anuncio || r.chave === TRF_SEM_CRIATIVO)
      .sort((a, b) => (b.leads || 0) - (a.leads || 0));
    trfChartFunilGeral = new Chart(document.getElementById("trf-chart-funil-criativo"), {
      type: "bar",
      data: {
        labels: porCriativo.map((r) => r.nome),
        datasets: [
          { label: "Leads", data: porCriativo.map((r) => r.leads || 0), backgroundColor: "#bfdbfe", borderRadius: 4 },
          { label: "Agendamentos", data: porCriativo.map((r) => r.agendamentos || 0), backgroundColor: "#60a5fa", borderRadius: 4 },
          { label: "Compareceram", data: porCriativo.map((r) => r.compareceu || 0), backgroundColor: "#2563eb", borderRadius: 4 },
          { label: "Vendas", data: porCriativo.map((r) => r.vendas || 0), backgroundColor: "#166534", borderRadius: 4 },
        ],
      },
      options: {
        plugins: { legend: { position: "bottom" } },
        scales: {
          y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#e5e7eb" } },
          x: { ticks: { autoSkip: false, maxRotation: 30, minRotation: 0 } },
        },
      },
    });
  }

  const ranking = d.linhas
    .filter((r) => r.anuncio || r.chave === TRF_SEM_CRIATIVO)
    .sort((a, b) => (b.vendas || 0) - (a.vendas || 0) || (b.leads || 0) - (a.leads || 0));
  const maxLeads = Math.max(1, ...ranking.map((r) => r.leads || 0));
  const somaVendas = ranking.reduce((acc, r) => acc + (r.vendas || 0), 0);
  const somaFaturamento = ranking.reduce((acc, r) => acc + (r.faturamento || 0), 0);
  document.getElementById("trf-ranking").innerHTML = ranking.length
    ? ranking
        .map((r) => {
          const largura = Math.round(((r.leads || 0) / maxLeads) * 100);
          const semCriativo = r.chave === TRF_SEM_CRIATIVO;
          return `
          <div class="trf-rank-item ${semCriativo ? "trf-rank-sem" : ""}">
            <div class="trf-rank-topo">
              <strong>${escapeHtml(r.nome)}</strong>
              <span class="trf-rank-venda ${r.vendas > 0 ? "ativo" : ""}">${trfInteiro(r.vendas)} venda(s)</span>
            </div>
            <div class="trf-rank-barra"><span style="width:${largura}%"></span></div>
            <div class="trf-rank-info">
              ${semCriativo
                ? `Leads ${trfInteiro(r.leads)} · Agend. ${trfInteiro(r.agendamentos)} · Faturamento ${trfBRL(r.faturamento)}`
                : `Gasto ${trfBRL(r.gasto)} · Leads ${trfInteiro(r.leads)} · Agend. ${trfInteiro(r.agendamentos)} · Custo por venda ${trfBRL(r.custoVenda)} · Retorno ${trfDec(r.retorno)}`}
            </div>
          </div>`;
        })
        .join("") +
      `<div class="trf-rank-total">Total: ${trfInteiro(somaVendas)} venda(s) · ${trfBRL(somaFaturamento)} de faturamento</div>`
    : '<p class="trf-ajuda">Nenhum criativo com dados no período.</p>';
}

document.getElementById("trf-imprimir-btn").addEventListener("click", () => window.print());

/* ----- resumo do funil em tabela, sem rolagem lateral ----- */
function trfRenderResumoFunil(d) {
  const el = document.getElementById("trf-resumo-funil");
  if (!el) return;
  const linhas = d.linhas
    .filter((r) => r.anuncio || r.chave === TRF_SEM_CRIATIVO)
    .sort((a, b) => (b.vendas || 0) - (a.vendas || 0) || (b.leads || 0) - (a.leads || 0));
  const t = d.total;
  const linhaHtml = (r, extra = "") => `
    <tr class="${extra}">
      <td class="nome">${escapeHtml(r.nome)}</td>
      <td class="num">${r.gasto ? trfBRL(r.gasto) : "–"}</td>
      <td class="num">${trfInteiro(r.leads)}</td>
      <td class="num">${r.cpl != null ? trfBRL(r.cpl) : "–"}</td>
      <td class="num">${trfInteiro(r.agendamentos)}</td>
      <td class="num">${r.custoAgendamento != null ? trfBRL(r.custoAgendamento) : "–"}</td>
      <td class="num">${trfInteiro(r.compareceu)}</td>
      <td class="num">${trfInteiro(r.faltou)}</td>
      <td class="num destaque-venda">${trfInteiro(r.vendas)}</td>
      <td class="num">${r.custoVenda != null ? trfBRL(r.custoVenda) : "–"}</td>
      <td class="num">${r.faturamento ? trfBRL(r.faturamento) : "–"}</td>
      <td class="num">${r.retorno != null && r.gasto ? trfDec(r.retorno) : "–"}</td>
    </tr>`;
  el.innerHTML = `
    <table class="trf-tabela-simples">
      <thead>
        <tr>
          <th>Criativo</th><th class="num">Gasto</th><th class="num">Leads</th><th class="num">Custo por lead</th><th class="num">Agend.</th><th class="num">Custo por agend.</th>
          <th class="num">Compareceu</th><th class="num">Faltou</th><th class="num">Vendas</th><th class="num">Custo por venda</th>
          <th class="num">Faturamento</th><th class="num">Retorno</th>
        </tr>
      </thead>
      <tbody>
        ${linhas.map((r) => linhaHtml(r, r.chave === TRF_SEM_CRIATIVO ? "sem" : "")).join("")}
        <tr class="total">
          <td class="nome">Total</td>
          <td class="num">${trfBRL(t.gasto)}</td>
          <td class="num">${trfInteiro(t.leads)}</td>
          <td class="num">${t.cpl != null ? trfBRL(t.cpl) : "–"}</td>
          <td class="num">${trfInteiro(t.agendamentos)}</td>
          <td class="num">${t.custoAgendamento != null ? trfBRL(t.custoAgendamento) : "–"}</td>
          <td class="num">${trfInteiro(t.compareceu)}</td>
          <td class="num">${trfInteiro(t.faltou)}</td>
          <td class="num destaque-venda">${trfInteiro(t.vendas)}</td>
          <td class="num">${t.custoVenda != null ? trfBRL(t.custoVenda) : "–"}</td>
          <td class="num">${trfBRL(t.faturamento)}</td>
          <td class="num">${trfDec(t.retorno)}</td>
        </tr>
      </tbody>
    </table>`;
}
