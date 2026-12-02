const onbMesInput = document.getElementById("onb-mes");
const onbTbody = document.getElementById("onboarding-tbody");
const onbEmpty = document.getElementById("onboarding-empty");

onbMesInput.value = todayISO().slice(0, 7);

const ONB_STATUS = [
  ["", "Selecione..."],
  ["mensagem_form_datas", "Mandei mensagem com form + datas"],
  ["preencheu_escolheu_data", "Preencheu form e escolheu data"],
  ["preencheu_sem_data", "Preencheu form e não escolheu data"],
];

let onbLinks = {};

async function renderOnboarding(leads) {
  const mes = onbMesInput.value;
  if (!mes) return;
  const { data, error } = await sb.from("reunioes_links").select("*").eq("etapa", "onboarding");
  if (error) {
    alert("Erro ao carregar links do onboarding: " + error.message);
  }
  onbLinks = {};
  (data || []).forEach((r) => (onbLinks[r.lead_id] = r));
  const lista = leads
    .filter((l) => l.status === "convertido" && l.created_at && isoFromDate(parseTimestamp(l.created_at)).slice(0, 7) === mes)
    .sort((a, b) => parseTimestamp(a.created_at) - parseTimestamp(b.created_at));

  onbEmpty.hidden = lista.length !== 0;
  onbTbody.innerHTML = lista
    .map(
      (l) => `
        <tr class="clickable-row" data-id="${l.id}">
          <td>${avatarNome(l.nome)}</td>
          <td>${escapeHtml(l.whatsapp || "-")}</td>
          <td>${formatDateBR(isoFromDate(parseTimestamp(l.created_at)))}</td>
          <td>
            <label class="pago-check"><input type="checkbox" data-onb="mensagem" data-id="${l.id}" ${l.onboarding_mensagem ? "checked" : ""} /> Enviada</label>
          </td>
          <td>
            <select class="onb-select" data-onb="status" data-id="${l.id}">
              ${ONB_STATUS.map(([v, t]) => `<option value="${v}" ${(l.onboarding_status || "") === v ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </td>
          <td>
            <div class="pago-controle">
              <label class="pago-check"><input type="checkbox" data-onb="reuniao" data-id="${l.id}" ${l.onboarding_reuniao_agendada ? "checked" : ""} /> Agendada</label>
              <input type="date" class="pago-data" data-onb="reuniao_data" data-id="${l.id}" value="${l.onboarding_reuniao_data || ""}" />
            </div>
          </td>
          <td>
            <input type="text" class="onb-link" data-onb="link_transcricao" data-id="${l.id}" value="${escapeHtml(onbLinks[l.id]?.link_transcricao || "")}" placeholder="Cole o link" />
          </td>
          <td>
            <input type="text" class="onb-link" data-onb="link_gravacao" data-id="${l.id}" value="${escapeHtml(onbLinks[l.id]?.link_gravacao || "")}" placeholder="Cole o link" />
          </td>
        </tr>`
    )
    .join("");
}

onbMesInput.addEventListener("change", () => renderOnboarding(leadsCache));

document.getElementById("section-onboarding").addEventListener("click", (e) => {
  if (e.target.closest("a, input, label, select")) return;
  const row = e.target.closest("tr[data-id]");
  if (!row) return;
  loadLeadIntoForm(leadsCache.find((l) => l.id === row.dataset.id));
  document.querySelector('.nav-tab[data-section="leads"]').click();
  window.scrollTo(0, 0);
});

onbTbody.addEventListener("change", async (e) => {
  const el = e.target.closest("[data-onb]");
  if (!el) return;
  const id = el.dataset.id;
  const campo = el.dataset.onb;
  if (campo === "link_transcricao" || campo === "link_gravacao") {
    const linha = await upsertLinkReuniao(id, "onboarding", campo, el.value.trim(), onbLinks[id]);
    if (linha) onbLinks[id] = linha;
    return;
  }
  const atualiza = {
    mensagem: { onboarding_mensagem: el.checked },
    status: { onboarding_status: el.value || null },
    reuniao: { onboarding_reuniao_agendada: el.checked },
    reuniao_data: { onboarding_reuniao_data: el.value || null },
  }[campo];
  const { error } = await sb.from("leads").update(atualiza).eq("id", id);
  if (error) {
    alert("Erro ao salvar onboarding: " + error.message);
    return;
  }
  await refreshLeads();
});

document.querySelector('.nav-tab[data-section="onboarding"]').addEventListener("click", () => renderOnboarding(leadsCache));
