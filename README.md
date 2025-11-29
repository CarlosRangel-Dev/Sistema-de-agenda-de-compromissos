# Agenda de Compromissos

Aplicação web simples para gerenciamento de compromissos (tarefas/meetings). Interface leve, responsiva e sem backend — os dados são armazenados no `localStorage` do navegador.

## 🚀 Funcionalidades

- **Menu Lateral** — Navegação entre as seções principais: Dashboard, Calendário e Configurações.
- **Dashboard (Kanban)** — Visualização dos compromissos em colunas por status (Agendado, Em Andamento, Finalizado, Cancelado). Crie um compromisso clicando no botão "Novo Compromisso" no Dashboard (abre modal).
- **Arrastar e Soltar** — Mova cartões entre colunas para atualizar o status (drag & drop).
- **Calendário** — Visualize compromissos por data; clique em um dia para ver os compromissos do dia e adicionar/editar/excluir via modal.
- **Persistência local** — Todos os compromissos são salvos no `localStorage` do navegador.
- **Responsivo** — Funciona em desktop, tablet e mobile.

## 🛠️ Tecnologias Utilizadas

- HTML5
- CSS3 (Grid / Flexbox, variáveis CSS)
- JavaScript (ES6+)
- SweetAlert2 para modais
- Font Awesome para ícones
- `localStorage` para persistência

## 🎨 Design

- Interface limpa e moderna
- Cores por status para identificação rápida
- Transições suaves e foco em legibilidade
- Tema escuro suportado

## 🚀 Como Usar

1. Abra `index.html` em um navegador moderno (Chrome, Edge, Firefox).
2. No **Dashboard**, clique em **Novo Compromisso** para abrir o modal de criação.
3. No **Dashboard** arraste os cartões entre colunas para alterar o status.
4. Acesse **Calendário** para ver compromissos por data; clique no dia para ver o painel lateral com os compromissos do dia.
5. Edite ou exclua compromissos a partir do modal ou do painel do calendário.

## 📱 Responsividade

- **Desktop**: Menu lateral fixo
- **Tablet**: Menu lateral recolhível
- **Mobile**: Menu lateral em modal

## 📅 Próximas Atualizações (possíveis)

- [ ] Suporte a múltiplos usuários / autenticação
- [ ] Notificações locais (reminders)
- [ ] Categorias/tags personalizadas
- [ ] Exportar/importar (JSON / CSV)
- [ ] Integração com calendários externos (Google Calendar)

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

Desenvolvido com ❤️ por **Carlos Rangel**
