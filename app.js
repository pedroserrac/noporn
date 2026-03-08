const STORAGE_KEY = "recomeco-plus-state";
const DEFAULT_BLOCKLIST = [
  "pornhub.com",
  "xvideos.com",
  "xnxx.com",
  "redtube.com",
  "xhamster.com",
  "youporn.com",
];
const HABITS = [
  "Treinar por 20 minutos",
  "Ler 10 páginas",
  "Tomar banho gelado",
  "Meditar por 5 minutos",
  "Dormir sem celular na cama",
];
const FALLBACK_OPEN_RESOURCES = [
  {
    title: "Compulsive Sexual Behaviour Disorder (ICD-11)",
    source: "World Health Organization (WHO)",
    kind: "Referência clínica",
    license: "Uso público institucional",
    description: "Definição diagnóstica oficial da OMS.",
    url: "https://icd.who.int/browse/2024-01/mms/en#1630268048",
  },
  {
    title: "PubMed Central: problematic pornography use",
    source: "NIH - PubMed Central",
    kind: "Artigos científicos open access",
    license: "Acesso aberto",
    description: "Busca aberta com revisão por pares sobre uso problemático de pornografia.",
    url: "https://pmc.ncbi.nlm.nih.gov/?term=problematic+pornography+use",
  },
  {
    title: "YouTube CC: pornografia e saúde mental",
    source: "YouTube",
    kind: "Vídeos CC",
    license: "Creative Commons",
    description: "Resultados com filtro Creative Commons no YouTube.",
    url: "https://www.youtube.com/results?search_query=pornography+addiction+science&sp=EgIwAQ%253D%253D",
  },
];

const state = loadState();

const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");
const streakDays = document.getElementById("streakDays");
const streakMessage = document.getElementById("streakMessage");
const urgeCount = document.getElementById("urgeCount");
const triggerCount = document.getElementById("triggerCount");
const habitPercent = document.getElementById("habitPercent");
const checkinBtn = document.getElementById("checkinBtn");
const relapseBtn = document.getElementById("relapseBtn");
const urgeBtn = document.getElementById("urgeBtn");
const focusBtn = document.getElementById("focusBtn");
const focusTimer = document.getElementById("focusTimer");
const consentToggle = document.getElementById("consentToggle");
const siteInput = document.getElementById("siteInput");
const addSiteBtn = document.getElementById("addSiteBtn");
const siteList = document.getElementById("siteList");
const copyListBtn = document.getElementById("copyListBtn");
const downloadListBtn = document.getElementById("downloadListBtn");
const notifyBtn = document.getElementById("notifyBtn");
const triggerForm = document.getElementById("triggerForm");
const triggerInput = document.getElementById("triggerInput");
const triggerList = document.getElementById("triggerList");
const journal = document.getElementById("journal");
const habitList = document.getElementById("habitList");
const habitTemplate = document.getElementById("habitTemplate");
const resourceList = document.getElementById("resourceList");
const resourceTemplate = document.getElementById("resourceTemplate");
const refreshLibraryBtn = document.getElementById("refreshLibraryBtn");
const libraryStatus = document.getElementById("libraryStatus");

let timerRef = null;

function loadState() {
  const fallback = {
    streak: 0,
    lastCheckin: null,
    urgeCount: 0,
    triggers: [],
    journal: "",
    habitDone: {},
    consent: false,
    blockedSites: DEFAULT_BLOCKLIST,
    activeTab: "journeyTab",
    resources: FALLBACK_OPEN_RESOURCES,
    resourcesUpdatedAt: null,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      blockedSites: Array.from(new Set([...(parsed.blockedSites || []), ...DEFAULT_BLOCKLIST])),
    };
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeDomain(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0];
}

function activateTab(tabId) {
  tabButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
  tabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === tabId);
  });
  state.activeTab = tabId;
  saveState();
}

function updateStreakView() {
  streakDays.textContent = state.streak;
  if (state.streak === 0) streakMessage.textContent = "Comece hoje. Um dia por vez.";
  else if (state.streak < 7) streakMessage.textContent = "Ótimo começo! Foque no próximo dia.";
  else if (state.streak < 30) streakMessage.textContent = "Você está criando consistência. Continue!";
  else streakMessage.textContent = "Excelente constância. Seu esforço vale muito.";
}

function updateStats() {
  urgeCount.textContent = state.urgeCount;
  triggerCount.textContent = state.triggers.length;
  const done = Object.values(state.habitDone[todayKey()] || {}).filter(Boolean).length;
  habitPercent.textContent = `${Math.round((done / HABITS.length) * 100)}%`;
}

function renderTriggers() {
  triggerList.innerHTML = "";
  if (state.triggers.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "Nenhum gatilho registrado ainda.";
    triggerList.appendChild(empty);
    return;
  }
  state.triggers
    .slice()
    .reverse()
    .forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${item.when}: ${item.text}`;
      triggerList.appendChild(li);
    });
}

function renderHabits() {
  habitList.innerHTML = "";
  const today = todayKey();
  const todayState = state.habitDone[today] || {};
  HABITS.forEach((habit) => {
    const node = habitTemplate.content.cloneNode(true);
    const checkbox = node.querySelector("input");
    const text = node.querySelector("span");
    text.textContent = habit;
    checkbox.checked = Boolean(todayState[habit]);
    checkbox.addEventListener("change", () => {
      if (!state.habitDone[today]) state.habitDone[today] = {};
      state.habitDone[today][habit] = checkbox.checked;
      saveState();
      updateStats();
    });
    habitList.appendChild(node);
  });
}

function renderSites() {
  siteList.innerHTML = "";
  state.blockedSites.forEach((site) => {
    const li = document.createElement("li");
    li.textContent = site;
    siteList.appendChild(li);
  });
}

function renderResourceLibrary() {
  resourceList.innerHTML = "";
  state.resources.forEach((resource) => {
    const node = resourceTemplate.content.cloneNode(true);
    node.querySelector(".resource-title").textContent = resource.title;
    node.querySelector(".license-pill").textContent = resource.license;
    node.querySelector(".resource-meta").textContent = `${resource.source} • ${resource.kind}`;
    node.querySelector(".resource-desc").textContent = resource.description;
    const link = node.querySelector(".resource-link");
    link.href = resource.url;
    resourceList.appendChild(node);
  });
}

async function updateResourceLibrary(force = false) {
  if (!force && state.resourcesUpdatedAt && Date.now() - state.resourcesUpdatedAt < 1000 * 60 * 30) {
    libraryStatus.textContent = `Atualizada há pouco (${new Date(state.resourcesUpdatedAt).toLocaleTimeString("pt-BR")}).`;
    return;
  }

  libraryStatus.textContent = "Atualizando biblioteca...";

  try {
    const endpoint =
      "https://archive.org/advancedsearch.php?q=(title:(pornography OR \"compulsive+sexual+behavior\" OR addiction)+AND+mediatype:(movies))&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=licenseurl&fl[]=description&fl[]=date&sort[]=date+desc&rows=8&page=1&output=json";
    const response = await fetch(endpoint);
    const data = await response.json();
    const docs = data?.response?.docs || [];

    const dynamic = docs
      .filter((item) => item.identifier && item.title)
      .map((item) => ({
        title: item.title,
        source: item.creator || "Internet Archive",
        kind: "Vídeo científico / educacional",
        license: item.licenseurl ? "Licença aberta" : "Verificar licença",
        description: (item.description || "Conteúdo audiovisual com atualização automática.").toString().slice(0, 180),
        url: `https://archive.org/details/${item.identifier}`,
      }));

    state.resources = [...FALLBACK_OPEN_RESOURCES, ...dynamic.slice(0, 8)];
    state.resourcesUpdatedAt = Date.now();
    saveState();
    renderResourceLibrary();
    libraryStatus.textContent = `Biblioteca atualizada em ${new Date(state.resourcesUpdatedAt).toLocaleTimeString("pt-BR")}.`;
  } catch {
    libraryStatus.textContent = "Não foi possível atualizar agora. Exibindo biblioteca local confiável.";
    if (!state.resources || state.resources.length === 0) {
      state.resources = FALLBACK_OPEN_RESOURCES;
      renderResourceLibrary();
    }
  }
}

function assertConsent() {
  if (state.consent) return true;
  alert("Ative o consentimento antes de gerenciar o bloqueio.");
  return false;
}

function blocklistText() {
  return state.blockedSites.map((site) => `||${site}^`).join("\n");
}

function startFocusTimer() {
  const endAt = Date.now() + 3 * 60 * 1000;
  clearInterval(timerRef);
  timerRef = setInterval(() => {
    const remainingMs = endAt - Date.now();
    if (remainingMs <= 0) {
      clearInterval(timerRef);
      focusTimer.textContent = "Tempo concluído. Excelente decisão de autocontrole. ✅";
      return;
    }
    const minutes = Math.floor(remainingMs / 60000);
    const seconds = Math.floor((remainingMs % 60000) / 1000)
      .toString()
      .padStart(2, "0");
    focusTimer.textContent = `Modo foco: ${minutes}:${seconds}`;
  }, 200);
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activateTab(btn.dataset.tab);
    if (btn.dataset.tab === "libraryTab") updateResourceLibrary(false);
  });
});

checkinBtn.addEventListener("click", () => {
  const today = todayKey();
  if (state.lastCheckin === today) {
    alert("Você já marcou o check-in de hoje 👏");
    return;
  }
  state.streak += 1;
  state.lastCheckin = today;
  saveState();
  updateStreakView();
});

relapseBtn.addEventListener("click", () => {
  state.streak = 0;
  state.lastCheckin = null;
  saveState();
  updateStreakView();
});

urgeBtn.addEventListener("click", () => {
  state.urgeCount += 1;
  saveState();
  updateStats();
  alert("Vontade registrada. Respire e inicie o modo foco por 3 minutos.");
});

focusBtn.addEventListener("click", startFocusTimer);

consentToggle.checked = state.consent;
consentToggle.addEventListener("change", () => {
  state.consent = consentToggle.checked;
  saveState();
});

addSiteBtn.addEventListener("click", () => {
  if (!assertConsent()) return;
  const site = normalizeDomain(siteInput.value);
  if (!site || !site.includes(".")) {
    alert("Digite um domínio válido. Exemplo: exemplo.com");
    return;
  }
  if (state.blockedSites.includes(site)) {
    alert("Esse domínio já está na sua lista.");
    return;
  }
  state.blockedSites.push(site);
  siteInput.value = "";
  saveState();
  renderSites();
});

copyListBtn.addEventListener("click", async () => {
  if (!assertConsent()) return;
  try {
    await navigator.clipboard.writeText(blocklistText());
    alert("Lista copiada. Importe no bloqueador do seu celular/navegador.");
  } catch {
    alert("Não foi possível copiar automaticamente neste navegador.");
  }
});

downloadListBtn.addEventListener("click", () => {
  if (!assertConsent()) return;
  const blob = new Blob([blocklistText()], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "recomeco-blocklist.txt";
  link.click();
  URL.revokeObjectURL(link.href);
});

notifyBtn.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    alert("Seu navegador não suporta notificações.");
    return;
  }
  const result = await Notification.requestPermission();
  if (result === "granted") {
    new Notification("Recomeço+", {
      body: "Lembrete ativo: escolha um hábito substituto sempre que surgir vontade.",
    });
  }
});

refreshLibraryBtn.addEventListener("click", () => updateResourceLibrary(true));

triggerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = triggerInput.value.trim();
  if (!value) return;
  state.triggers.push({
    text: value,
    when: new Date().toLocaleDateString("pt-BR"),
  });
  if (state.triggers.length > 20) state.triggers.shift();
  triggerInput.value = "";
  saveState();
  renderTriggers();
  updateStats();
});

journal.value = state.journal;
journal.addEventListener("input", () => {
  state.journal = journal.value;
  saveState();
});

activateTab(state.activeTab || "journeyTab");
updateStreakView();
updateStats();
renderTriggers();
renderHabits();
renderSites();
renderResourceLibrary();
updateResourceLibrary(false);
