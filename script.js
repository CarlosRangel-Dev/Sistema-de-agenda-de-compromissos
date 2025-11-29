// app.js - Arquivo principal da aplicação

// Constantes
const STORAGE_KEY = "agenda_compromissos";
const THEME_KEY = "agenda_theme";

// Elementos do DOM
const elements = {
  // Sidebar e Navegação
  sidebar: document.querySelector(".sidebar"),
  mainContent: document.querySelector(".main-content"),
  menuToggle: document.querySelector(".menu-toggle"),
  menuItems: document.querySelectorAll(".sidebar-menu li"),
  views: document.querySelectorAll(".view"),
  pageTitle: document.getElementById("page-title"),

  // Tema
  themeToggle: document.getElementById("theme-toggle"),
  themeMenu: document.getElementById("theme-menu"),
  themeOptions: document.querySelectorAll(".theme-option"),

  // Formulário (removido - usar modal ao invés disso)
  // Elementos do Dashboard
  kanbanColumns: document.querySelectorAll(".kanban-column"),
  kanbanCards: document.querySelectorAll(".kanban-cards"),

  // Menu do Usuário
  userMenuTrigger: document.getElementById("user-menu-trigger"),
  userMenu: document.getElementById("user-menu"),

  // Elementos do Calendário
  calendarDays: document.getElementById("calendar-days"),
  calendarMonthYear: document.getElementById("calendar-month-year"),
  calendarPrevMonth: document.getElementById("calendar-prev-month"),
  calendarNextMonth: document.getElementById("calendar-next-month"),
  calendarDayCompromissos: document.getElementById("calendar-day-compromissos"),
};

// Estado da aplicação
const state = {
  currentView: "dashboard",
  compromissos: [],
  theme: localStorage.getItem(THEME_KEY) || "light",
  currentMonth: new Date().getMonth(),
  currentYear: new Date().getFullYear(),
  selectedDate: getLocalDateString(),
};

// Inicialização da aplicação
function init() {
  // Carrega dados do localStorage
  loadData();

  // Aplica o tema salvo
  applyTheme(state.theme);

  // Configura os eventos
  setupEventListeners();

  // Renderiza a visualização inicial
  appState.setView("dashboard");
}

// Carrega os dados do localStorage
function loadData() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    state.compromissos = JSON.parse(data);
  }
  updateCounters();
}

// Salva os dados no localStorage
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.compromissos));
  updateCounters();
}

// Atualiza os contadores do dashboard
function updateCounters() {
  const counts = {
    agendado: 0,
    andamento: 0,
    finalizado: 0,
    cancelado: 0,
  };

  state.compromissos.forEach((compromisso) => {
    if (counts.hasOwnProperty(compromisso.status)) {
      counts[compromisso.status]++;
    }
  });

  // Atualiza os contadores na interface
  document.getElementById("count-agendado").textContent = counts.agendado;
  document.getElementById("count-andamento").textContent = counts.andamento;
  document.getElementById("count-finalizado").textContent = counts.finalizado;
  document.getElementById("count-cancelado").textContent = counts.cancelado;
}

// Configura os eventos da aplicação
function setupEventListeners() {
  // Menu toggle para mobile
  elements.menuToggle.addEventListener("click", () => {
    elements.sidebar.classList.toggle("collapsed");
    elements.mainContent.classList.toggle("expanded");
  });

  // Navegação do menu
  elements.menuItems.forEach((item) => {
    item.addEventListener("click", () => {
      const view = item.getAttribute("data-view");
      if (view) {
        appState.setView(view);
        // Fecha o menu em dispositivos móveis
        if (window.innerWidth < 992) {
          elements.sidebar.classList.add("collapsed");
          elements.mainContent.classList.remove("expanded");
        }
      }
    });
  });

  // Botão de novo compromisso (no dashboard)
  if (elements.btnNovo) {
    elements.btnNovo.addEventListener("click", () => {
      showCompromissoModal();
    });
  }

  // Calendário
  if (elements.calendarPrevMonth) {
    elements.calendarPrevMonth.addEventListener("click", () => {
      state.currentMonth--;
      if (state.currentMonth < 0) {
        state.currentMonth = 11;
        state.currentYear--;
      }
      renderCalendar();
    });
  }

  if (elements.calendarNextMonth) {
    elements.calendarNextMonth.addEventListener("click", () => {
      state.currentMonth++;
      if (state.currentMonth > 11) {
        state.currentMonth = 0;
        state.currentYear++;
      }
      renderCalendar();
    });
  }

  // Tema
  if (elements.themeToggle) {
    elements.themeToggle.addEventListener("click", toggleThemeMenu);
  }

  // Opções de tema
  elements.themeOptions.forEach((option) => {
    option.addEventListener("click", () => {
      const theme = option.getAttribute("data-theme");
      applyTheme(theme);
      // Fecha o menu de temas
      elements.themeMenu.classList.remove("show");
    });
  });

  // Menu do usuário
  if (elements.userMenuTrigger) {
    elements.userMenuTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      elements.userMenu.classList.toggle("show");
    });
  }

  // Fecha o menu do usuário ao clicar fora
  document.addEventListener("click", (e) => {
    if (
      !elements.userMenu.contains(e.target) &&
      !elements.userMenuTrigger.contains(e.target)
    ) {
      elements.userMenu.classList.remove("show");
    }
  });

  // Fecha o menu de temas ao clicar fora
  document.addEventListener("click", (e) => {
    if (
      !elements.themeMenu.contains(e.target) &&
      e.target !== elements.themeToggle
    ) {
      elements.themeMenu.classList.remove("show");
    }
  });
}

// Função para exibir modal de novo/editar compromisso
function showCompromissoModal(compromisso = null) {
  const titulo = compromisso ? "Editar Compromisso" : "Novo Compromisso";
  const buttonText = compromisso ? "Atualizar" : "Criar";
  const dataDefault = compromisso 
    ? compromisso.data 
    : (state.selectedDate || getLocalDateString());

  Swal.fire({
    title: titulo,
    html: `
      <div style="text-align: left;">
        <div style="margin-bottom: 1rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Título *</label>
          <input type="text" id="modal-titulo" class="swal2-input" placeholder="Digite o título" value="${
            compromisso ? compromisso.titulo : ""
          }" style="width: 100%;">
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
          <div>
            <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Data *</label>
            <input type="date" id="modal-data" class="swal2-input" value="${dataDefault}" style="width: 100%;">
          </div>
          <div>
            <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Hora *</label>
            <input type="time" id="modal-hora" class="swal2-input" value="${
              compromisso ? compromisso.hora : ""
            }" style="width: 100%;">
          </div>
        </div>
        <div style="margin-bottom: 1rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Descrição (opcional)</label>
          <textarea id="modal-descricao" class="swal2-textarea" placeholder="Adicione detalhes" style="width: 100%; min-height: 80px;">${
            compromisso ? compromisso.descricao || "" : ""
          }</textarea>
        </div>
      </div>
    `,
    icon: "info",
    showCancelButton: true,
    confirmButtonText: buttonText,
    cancelButtonText: "Cancelar",
    focusConfirm: false,
    preConfirm: () => {
      const titulo = document.getElementById("modal-titulo").value.trim();
      const data = document.getElementById("modal-data").value;
      const hora = document.getElementById("modal-hora").value;
      const descricao = document.getElementById("modal-descricao").value.trim();

      if (!titulo || !data || !hora) {
        Swal.showValidationMessage("Por favor, preencha os campos obrigatórios!");
        return false;
      }

      return { titulo, data, hora, descricao };
    },
  }).then((result) => {
    if (result.isConfirmed) {
      const { titulo, data, hora, descricao } = result.value;
      const id = compromisso ? compromisso.id : Date.now().toString();

      const novoCompromisso = {
        id,
        titulo,
        data,
        hora,
        descricao,
        status: compromisso ? compromisso.status : "agendado",
        dataCriacao: compromisso ? compromisso.dataCriacao : new Date().toISOString(),
        dataAtualizacao: new Date().toISOString(),
      };

      if (compromisso) {
        const index = state.compromissos.findIndex((c) => c.id === id);
        if (index !== -1) {
          state.compromissos[index] = novoCompromisso;
          showAlert("Compromisso atualizado com sucesso!", "success");
        }
      } else {
        state.compromissos.push(novoCompromisso);
        showAlert("Compromisso adicionado com sucesso!", "success");
      }

      saveData();
      renderCompromissos();
      renderCalendar();
    }
  });
}

// Renderiza os compromissos no Kanban
function renderCompromissos() {
  // Renderiza o kanban (dashboard)
  const kanbanCards = document.querySelectorAll(".kanban-cards");
  kanbanCards.forEach((column) => {
    column.innerHTML = "";
  });

  // Ordena por data e hora
  const compromissosOrdenados = [...state.compromissos].sort((a, b) => {
    const dataA = new Date(`${a.data}T${a.hora}`);
    const dataB = new Date(`${b.data}T${b.hora}`);
    return dataA - dataB;
  });

  // Adiciona os cards nas colunas do kanban
  compromissosOrdenados.forEach((compromisso) => {
    createCard(compromisso);
  });

  // Atualiza a lista de compromissos (se a view estiver visível)
  const compromissosList = document.querySelector(".compromissos-list");
  if (compromissosList) {
    compromissosList.innerHTML =
      compromissosOrdenados
        .map(
          (compromisso) => `
      <div class="compromisso-item">
        <div class="compromisso-header">
          <h3>${compromisso.titulo}</h3>
          <span class="status-badge status-${compromisso.status}">
            ${
              compromisso.status.charAt(0).toUpperCase() +
              compromisso.status.slice(1)
            }
          </span>
        </div>
        <div class="compromisso-meta">
          <span><i class="far fa-calendar"></i> ${formatarData(
            compromisso.data
          )}</span>
          <span><i class="far fa-clock"></i> ${formatarHora(
            compromisso.hora
          )}</span>
        </div>
        ${compromisso.descricao ? `<p>${compromisso.descricao}</p>` : ""}
      </div>
    `
        )
        .join("") || "<p>Nenhum compromisso encontrado.</p>";
  }

  // Atualiza os contadores
  updateCounters();
}

// Cria um card de compromisso
function createCard(compromisso) {
  const card = document.createElement("div");
  card.className = "kanban-card fade-in";
  card.draggable = true;
  card.setAttribute("data-id", compromisso.id);

  const statusClass = `status-${compromisso.status}`;
  const statusText =
    compromisso.status.charAt(0).toUpperCase() + compromisso.status.slice(1);

  const dataFormatada = formatarData(compromisso.data);
  const horaFormatada = formatarHora(compromisso.hora);

  card.innerHTML = `
    <div class="kanban-card-header">
      <h3 class="kanban-card-title">${compromisso.titulo}</h3>
      <div class="kanban-card-actions">
        <button class="btn-icon btn-edit" data-id="${
          compromisso.id
        }" aria-label="Editar">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn-icon btn-delete" data-id="${
          compromisso.id
        }" aria-label="Excluir">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    </div>
    <div class="kanban-card-date">
      <i class="far fa-calendar"></i> ${dataFormatada}
    </div>
    <div class="kanban-card-time">
      <i class="far fa-clock"></i> ${horaFormatada}
    </div>
    ${
      compromisso.descricao
        ? `
    <div class="kanban-card-desc">
      ${compromisso.descricao}
    </div>
    `
        : ""
    }
    <div class="kanban-card-footer">
      <span class="status-badge ${statusClass}">${statusText}</span>
      <div class="kanban-card-dates">
        <small>Criado em: ${formatarDataHora(compromisso.dataCriacao)}</small>
      </div>
    </div>
  `;

  // Adiciona o card à coluna correspondente
  const column = document.getElementById(compromisso.status);
  if (column) {
    column.appendChild(card);
  }

  // Adiciona os eventos aos botões
  const btnEdit = card.querySelector(".btn-edit");
  const btnDelete = card.querySelector(".btn-delete");

  if (btnEdit) {
    btnEdit.addEventListener("click", () => editarCompromisso(compromisso.id));
  }

  if (btnDelete) {
    btnDelete.addEventListener("click", () =>
      excluirCompromisso(compromisso.id)
    );
  }

  // Configura o arrastar e soltar
  setupDragAndDrop(card, compromisso.id);
}

// Edita um compromisso
function editarCompromisso(id) {
  const compromisso = state.compromissos.find((c) => c.id === id);
  if (!compromisso) return;
  showCompromissoModal(compromisso);
}

// Exclui um compromisso
function excluirCompromisso(id) {
  Swal.fire({
    title: "Tem certeza?",
    text: "Esta ação não pode ser desfeita!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Sim, excluir!",
    cancelButtonText: "Cancelar",
  }).then((result) => {
    if (result.isConfirmed) {
      const index = state.compromissos.findIndex((c) => c.id === id);
      if (index !== -1) {
        state.compromissos.splice(index, 1);
        saveData();
        renderCompromissos();
        showAlert("Compromisso excluído com sucesso!", "success");
      }
    }
  });
}

// Configura o arrastar e soltar
function setupDragAndDrop(card, id) {
  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", id);
    setTimeout(() => {
      card.classList.add("dragging");
    }, 0);
  });

  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
  });
}

// Configura os alvos de soltar
function setupDropTargets() {
  elements.kanbanColumns.forEach((column) => {
    const kanbanCards = column.querySelector(".kanban-cards");
    
    // Adiciona visual feedback ao passar sobre o alvo
    kanbanCards.addEventListener("dragover", (e) => {
      e.preventDefault();
      kanbanCards.classList.add("drag-over");
    });

    kanbanCards.addEventListener("dragleave", (e) => {
      if (e.target === kanbanCards) {
        kanbanCards.classList.remove("drag-over");
      }
    });

    kanbanCards.addEventListener("drop", (e) => {
      e.preventDefault();
      kanbanCards.classList.remove("drag-over");
      
      const id = e.dataTransfer.getData("text/plain");
      const newStatus = column.getAttribute("data-status");

      // Apenas atualiza o status, o renderCompromissos() vai cuidar do resto
      updateCompromissoStatus(id, newStatus);
    });
  });
}

// Atualiza o status de um compromisso
function updateCompromissoStatus(id, newStatus) {
  const compromisso = state.compromissos.find((c) => c.id === id);
  if (compromisso && compromisso.status !== newStatus) {
    // Atualiza apenas o status
    compromisso.status = newStatus;
    compromisso.dataAtualizacao = new Date().toISOString();

    // Salva e renderiza
    saveData();
    renderCompromissos();
    showAlert("Status atualizado com sucesso!", "success");
  }
}

// Atualiza o status de um compromisso
function updateCompromissoStatus(id, newStatus) {
  const compromisso = state.compromissos.find((c) => c.id === id);
  if (compromisso && compromisso.status !== newStatus) {
    // Atualiza apenas o status
    compromisso.status = newStatus;
    compromisso.dataAtualizacao = new Date().toISOString();

    // Salva e renderiza
    saveData();
    renderCompromissos();
    showAlert("Status atualizado com sucesso!", "success");
  }
}

// Função auxiliar para pegar a data local no formato YYYY-MM-DD
function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Função para formatar data no formato local correto
function formatarData(data) {
  // Se for uma string de data (YYYY-MM-DD), converte sem problema de timezone
  if (typeof data === 'string') {
    const [ano, mes, dia] = data.split('-');
    return new Date(ano, mes - 1, dia).toLocaleDateString("pt-BR");
  }
  // Se for um objeto Date, formata normalmente
  return new Date(data).toLocaleDateString("pt-BR");
}

function formatarHora(hora) {
  return hora.substring(0, 5);
}

function formatarDataHora(dataHora) {
  const data = new Date(dataHora);
  return `${data.toLocaleDateString("pt-BR")} às ${data.toLocaleTimeString(
    "pt-BR",
    { hour: "2-digit", minute: "2-digit" }
  )}`;
}

// Gerenciamento de tema
function toggleThemeMenu() {
  elements.themeMenu.classList.toggle("show");
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  state.theme = theme;
  localStorage.setItem(THEME_KEY, theme);

  // Atualiza o ícone do tema
  if (elements.themeToggle) {
    elements.themeToggle.innerHTML =
      theme === "dark"
        ? '<i class="fas fa-sun"></i>'
        : '<i class="fas fa-moon"></i>';
  }

  // Atualiza a opção ativa no menu de temas
  elements.themeOptions.forEach((option) => {
    if (option.getAttribute("data-theme") === theme) {
      option.classList.add("active");
    } else {
      option.classList.remove("active");
    }
  });
}

// Mostra uma mensagem de alerta
function showAlert(message, type = "info") {
  const alert = document.createElement("div");
  alert.className = `notification notification-${type} show`;
  alert.innerHTML = `
    <i class="fas fa-${getAlertIcon(type)}"></i>
    <div class="notification-content">
      <p>${message}</p>
    </div>
    <button class="notification-close" aria-label="Fechar">&times;</button>
  `;

  document.body.appendChild(alert);

  // Remove a notificação após 5 segundos
  setTimeout(() => {
    alert.classList.remove("show");
    setTimeout(() => {
      alert.remove();
    }, 300);
  }, 5000);

  // Fecha ao clicar no botão
  const closeBtn = alert.querySelector(".notification-close");
  closeBtn.addEventListener("click", () => {
    alert.classList.remove("show");
    setTimeout(() => {
      alert.remove();
    }, 300);
  });
}

function getAlertIcon(type) {
  const icons = {
    success: "check-circle",
    error: "exclamation-circle",
    warning: "exclamation-triangle",
    info: "info-circle",
  };
  return icons[type] || "info-circle";
}

// Gerenciamento de estado da aplicação
const appState = {
  setView: (viewName) => {
    if (state.currentView === viewName) return;

    // Esconde todas as views
    elements.views.forEach((view) => {
      view.style.display = "none";
    });

    // Atualiza o menu ativo
    elements.menuItems.forEach((item) => {
      if (item.getAttribute("data-view") === viewName) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Mostra a view selecionada
    const viewToShow = document.getElementById(`view-${viewName}`);
    if (viewToShow) {
      viewToShow.style.display = "block";
      state.currentView = viewName;
      document.title = `Agenda - ${
        viewName.charAt(0).toUpperCase() + viewName.slice(1)
      }`;
      elements.pageTitle.textContent = getViewTitle(viewName);

      // Rola para o topo
      window.scrollTo({ top: 0, behavior: "smooth" });

      // Se for a view de dashboard, renderiza os compromissos
      if (viewName === "dashboard") {
        renderCompromissos();
      }

      // Se for a view de calendário, renderiza o calendário
      if (viewName === "calendario") {
        // Se há compromissos, seleciona o primeiro encontrado, senão usa hoje
        if (state.compromissos.length > 0) {
          const dataOrdenada = [...state.compromissos].sort(
            (a, b) => new Date(a.data) - new Date(b.data)
          )[0];
          const dataCompromisso = new Date(dataOrdenada.data);
          state.currentMonth = dataCompromisso.getMonth();
          state.currentYear = dataCompromisso.getFullYear();
          state.selectedDate = dataOrdenada.data;
        }
        renderCalendar();
      }
    }
  },
};

// Retorna o título da view
function getViewTitle(viewName) {
  const titles = {
    dashboard: "Dashboard",
    calendario: "Calendário",
    configuracoes: "Configurações",
  };
  return titles[viewName] || viewName;
}

// ===== FUNÇÕES DO CALENDÁRIO =====

// Renderiza o calendário
function renderCalendar() {
  const firstDay = new Date(state.currentYear, state.currentMonth, 1);
  const lastDay = new Date(state.currentYear, state.currentMonth + 1, 0);
  const prevLastDay = new Date(state.currentYear, state.currentMonth, 0);
  const nextDays = 7 - lastDay.getDay();

  const monthNames = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

  // Se não há uma data selecionada válida, tenta selecionar a primeira com compromisso
  if (!state.selectedDate) {
    state.selectedDate = new Date().toISOString().split("T")[0];
  }

  // Atualiza o título do mês e ano
  elements.calendarMonthYear.textContent = `${monthNames[state.currentMonth]} ${state.currentYear}`;

  // Limpa os dias anteriores
  elements.calendarDays.innerHTML = "";

  // Adiciona dias do mês anterior
  for (let x = firstDay.getDay(); x > 0; x--) {
    const dayDiv = createDayElement(prevLastDay.getDate() - x + 1, "inactive");
    elements.calendarDays.appendChild(dayDiv);
  }

  // Adiciona dias do mês atual
  for (let day = 1; day <= lastDay.getDate(); day++) {
    const dateStr = `${state.currentYear}-${String(state.currentMonth + 1).padStart(
      2,
      "0"
    )}-${String(day).padStart(2, "0")}`;
    const isToday =
      dateStr ===
      getLocalDateString();
    const isSelected = dateStr === state.selectedDate;
    const hasCompromissos = state.compromissos.some(
      (c) => c.data === dateStr
    );

    const dayDiv = createDayElement(day, "active", dateStr, isToday, hasCompromissos);
    if (isSelected) {
      dayDiv.classList.add("selected");
    }
    elements.calendarDays.appendChild(dayDiv);
  }

  // Adiciona dias do próximo mês
  for (let day = 1; day <= nextDays; day++) {
    const dayDiv = createDayElement(day, "inactive");
    elements.calendarDays.appendChild(dayDiv);
  }

  // Renderiza os compromissos do dia selecionado
  renderCompromissosDodia();
}

// Cria um elemento de dia
function createDayElement(day, className, dateStr = null, isToday = false, hasCompromissos = false) {
  const dayDiv = document.createElement("div");
  dayDiv.className = `calendar-day ${className}`;
  if (isToday) dayDiv.classList.add("today");
  if (hasCompromissos) dayDiv.classList.add("has-compromissos");

  const daySpan = document.createElement("span");
  daySpan.textContent = day;
  dayDiv.appendChild(daySpan);

  if (dateStr) {
    dayDiv.addEventListener("click", () => {
      // Remove a seleção anterior
      document
        .querySelectorAll(".calendar-day.selected")
        .forEach((d) => d.classList.remove("selected"));

      // Adiciona seleção ao novo dia
      dayDiv.classList.add("selected");
      state.selectedDate = dateStr;

      // Renderiza os compromissos do dia
      renderCompromissosDodia();
    });
  }

  return dayDiv;
}

// Renderiza os compromissos do dia selecionado
function renderCompromissosDodia() {
  const compromissosDodia = state.compromissos
    .filter((c) => c.data === state.selectedDate)
    .sort((a, b) => a.hora.localeCompare(b.hora));

  if (elements.calendarDayCompromissos) {
    elements.calendarDayCompromissos.innerHTML = "";

    if (compromissosDodia.length === 0) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "empty-state";
      emptyDiv.innerHTML = `
        <p>Nenhum compromisso para este dia</p>
      `;
      
      const btn = document.createElement("button");
      btn.className = "btn btn-sm btn-primary";
      btn.innerHTML = '<i class="fas fa-plus"></i> Adicionar Compromisso';
      btn.addEventListener("click", () => showCompromissoModal());
      
      emptyDiv.appendChild(btn);
      elements.calendarDayCompromissos.appendChild(emptyDiv);
    } else {
      compromissosDodia.forEach((compromisso) => {
        const div = document.createElement("div");
        div.className = "compromisso-item calendar-compromisso";
        
        const headerDiv = document.createElement("div");
        headerDiv.className = "compromisso-header";
        headerDiv.innerHTML = `
          <div>
            <h4>${compromisso.titulo}</h4>
            <span class="compromisso-time">
              <i class="far fa-clock"></i> ${formatarHora(compromisso.hora)}
            </span>
          </div>
          <span class="status-badge status-${compromisso.status}">
            ${compromisso.status.charAt(0).toUpperCase() + compromisso.status.slice(1)}
          </span>
        `;
        div.appendChild(headerDiv);

        if (compromisso.descricao) {
          const descDiv = document.createElement("p");
          descDiv.className = "compromisso-descricao";
          descDiv.textContent = compromisso.descricao;
          div.appendChild(descDiv);
        }

        const actionsDiv = document.createElement("div");
        actionsDiv.className = "compromisso-actions";
        
        const editBtn = document.createElement("button");
        editBtn.className = "btn btn-sm";
        editBtn.innerHTML = '<i class="fas fa-edit"></i> Editar';
        editBtn.addEventListener("click", () => editarCompromisso(compromisso.id));
        
        const delBtn = document.createElement("button");
        delBtn.className = "btn btn-sm btn-danger";
        delBtn.innerHTML = '<i class="fas fa-trash"></i> Excluir';
        delBtn.addEventListener("click", () => excluirCompromisso(compromisso.id));
        
        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(delBtn);
        div.appendChild(actionsDiv);
        
        elements.calendarDayCompromissos.appendChild(div);
      });
    }
  }
}

// ===== FIM FUNÇÕES DO CALENDÁRIO =====
// Inicializa a aplicação quando o DOM estiver carregado
document.addEventListener("DOMContentLoaded", () => {
  init();
  // Configura os alvos de soltar após o carregamento completo
  setTimeout(setupDropTargets, 500);
});
