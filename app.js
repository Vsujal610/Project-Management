import { api } from './api.js';
import { renderDashboardCharts, downloadChartAsImage } from './charts.js';

// ==========================================================================
// SYSTEM STATE & GLOBAL CONTEXT
// ==========================================================================

let currentUser = null;
let cachedUsers = [];
let cachedProjects = [];
let cachedTasks = [];
let cachedEvents = [];
let currentOpenTaskIdForDetail = null;

// Calendar timelines
let calendarCurrentDate = new Date();

// Reports spreadsheet variables
let reportCurrentPage = 1;
const reportPageSize = 8;
let reportSortField = 'dueDate';
let reportSortAsc = true;

// ==========================================================================
// CORE APP ROUTING & SESSION CHECKS
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initSessionCheck();
  initSidebarUI();
  initTopbarUI();
  initKanbanUI();
  initCalendarUI();
  initReportsUI();
  initUsersUI();
  initSettingsUI();
  initModalsGlobal();
  
  // Bind Router
  window.addEventListener('hashchange', handleRoute);
});

async function initSessionCheck() {
  try {
    const res = await api.checkSession();
    if (res.success && res.user) {
      currentUser = res.user;
      showAppLayout();
      updateUserHeaderView(currentUser);
      handleRoute();
    }
  } catch (e) {
    console.error('Session initialization failed:', e);
  }
}

function handleRoute() {
  const hash = window.location.hash || '#dashboard';
  const page = hash.substring(1);

  if (!currentUser) return;


  // Admin access guard
  if (page === 'users' && currentUser.role !== 'admin') {
    showToast('Admin role clearance required for Directory.', 'error');
    window.location.hash = '#dashboard';
    return;
  }

  // Sidebar highlights
  document.querySelectorAll('.nav-item').forEach(item => {
    if (item.getAttribute('data-page') === page) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Pages show
  document.querySelectorAll('.app-page').forEach(sec => {
    if (sec.id === `${page}-page`) {
      sec.classList.add('active');
    } else {
      sec.classList.remove('active');
    }
  });

  // Close sidebar on mobile
  document.getElementById('app-sidebar').classList.remove('active');

  // Trigger page specific renders
  renderPage(page);
}

function showAppLayout() {
  document.getElementById('app-layout').style.display = 'grid';
}


function updateUserHeaderView(user) {
  if (!user) return;
  const avatar = document.getElementById('sidebar-avatar');
  const nameLabel = document.getElementById('sidebar-username');
  const roleLabel = document.getElementById('sidebar-userrole');
  const topAvatar = document.getElementById('topbar-avatar');

  const initials = getInitials(user.name);
  const color = getUserColor(user.name);

  if (avatar) {
    avatar.textContent = initials;
    avatar.style.backgroundColor = color;
  }
  if (topAvatar) {
    topAvatar.textContent = initials;
    topAvatar.style.backgroundColor = color;
  }
  if (nameLabel) nameLabel.textContent = user.name;
  if (roleLabel) {
    roleLabel.className = `badge badge-${user.role}`;
    roleLabel.textContent = user.role;
  }

  // Show/Hide user directory menu
  const usersMenu = document.getElementById('nav-item-users');
  if (usersMenu) usersMenu.style.display = user.role === 'admin' ? 'flex' : 'none';

  const adminActions = document.getElementById('admin-user-actions');
  if (adminActions) adminActions.style.display = user.role === 'admin' ? 'block' : 'none';
}

// Fetch cached models data helper
async function refreshAppData() {
  try {
    const [usersRes, projRes, taskRes, evRes] = await Promise.all([
      api.getUsers(),
      api.getProjects(),
      api.getTasks(),
      api.getEvents()
    ]);

    cachedUsers = usersRes.users || [];
    cachedProjects = projRes.projects || [];
    cachedTasks = taskRes.tasks || [];
    cachedEvents = evRes.events || [];
  } catch (e) {
    console.error('Error refreshing app data:', e);
  }
}

async function renderPage(page) {
  await refreshAppData();
  populateCommonDropdowns();

  if (page === 'dashboard') {
    renderDashboard();
  } else if (page === 'tasks') {
    renderKanban();
  } else if (page === 'calendar') {
    renderCalendar();
  } else if (page === 'reports') {
    renderReports();
  } else if (page === 'users') {
    renderUsers();
  } else if (page === 'settings') {
    renderSettings();
  }

  // Update dynamic alerts
  computeNotifications();
}

// ==========================================================================
// UTILITY HELPERS
// ==========================================================================

function getInitials(name) {
  if (!name) return '??';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
}

function getUserColor(name) {
  if (!name) return '#6366f1';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#0ea5e9', '#ec4899'];
  return colors[Math.abs(hash) % colors.length];
}

function formatDate(dateStr) {
  if (!dateStr) return 'No Date';
  return new Date(dateStr).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  let icon = '<i class="fa-solid fa-circle-info color-primary"></i>';
  if (type === 'success') icon = '<i class="fa-solid fa-circle-check color-success"></i>';
  else if (type === 'error') icon = '<i class="fa-solid fa-circle-exclamation color-danger"></i>';

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close"><i class="fa-solid fa-xmark"></i></button>
  `;
  container.appendChild(toast);

  const timeout = setTimeout(() => {
    toast.style.animation = 'fade-out 0.3s forwards';
    setTimeout(() => toast.remove(), 300);
  }, 4000);

  toast.querySelector('.toast-close').addEventListener('click', () => {
    clearTimeout(timeout);
    toast.remove();
  });
}

// Populate Project and Assignee dropdown lists
function populateCommonDropdowns() {
  const filterProj = document.getElementById('filter-project');
  const taskProj = document.getElementById('task-project');
  const reportProj = document.getElementById('report-filter-project');
  
  const filterAss = document.getElementById('filter-assignee');
  const taskAss = document.getElementById('task-assignee');

  // Cache options
  const prevFilterProj = filterProj.value;
  const prevFilterAss = filterAss.value;
  const prevReportProj = reportProj.value;

  filterProj.innerHTML = '<option value="">All Projects</option>';
  reportProj.innerHTML = '<option value="">Filter Project</option>';
  taskProj.innerHTML = '';

  cachedProjects.forEach(p => {
    filterProj.innerHTML += `<option value="${p.id}">${p.name}</option>`;
    reportProj.innerHTML += `<option value="${p.id}">${p.name}</option>`;
    taskProj.innerHTML += `<option value="${p.id}">${p.name}</option>`;
  });

  filterAss.innerHTML = '<option value="">All Assignees</option>';
  taskAss.innerHTML = '';
  
  cachedUsers.forEach(u => {
    filterAss.innerHTML += `<option value="${u.id}">${u.name}</option>`;
    taskAss.innerHTML += `<option value="${u.id}">${u.name}</option>`;
  });

  filterProj.value = prevFilterProj;
  filterAss.value = prevFilterAss;
  reportProj.value = prevReportProj;
}

function initSidebarUI() {
  const openBtn = document.getElementById('sidebar-open-btn');
  const closeBtn = document.getElementById('sidebar-close-btn');
  const sidebar = document.getElementById('app-sidebar');
  const sidebarProfileCard = document.getElementById('sidebar-profile-card');

  if (openBtn) openBtn.addEventListener('click', () => sidebar.classList.add('active'));
  if (closeBtn) closeBtn.addEventListener('click', () => sidebar.classList.remove('active'));

  if (sidebarProfileCard) {
    sidebarProfileCard.addEventListener('click', () => {
      window.location.hash = '#settings';
    });
  }
}


// ==========================================================================
// TOPBAR & ALERTS LOGICS
// ==========================================================================

function initTopbarUI() {
  const notifBell = document.getElementById('notification-bell');
  const notifDropdown = document.getElementById('notification-dropdown');
  const markRead = document.getElementById('mark-all-read');
  const searchInput = document.getElementById('global-search');
  const searchDropdown = document.getElementById('search-dropdown');

  notifBell.addEventListener('click', () => notifDropdown.classList.toggle('active'));
  
  markRead.addEventListener('click', () => {
    document.getElementById('notification-badge').style.display = 'none';
    document.getElementById('notification-list').innerHTML = '<div class="notification-empty">No alerts</div>';
    showToast('Cleared notifications.', 'info');
  });

  // Global search suggest
  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    if (!q) {
      searchDropdown.classList.remove('active');
      return;
    }

    searchDropdown.innerHTML = '';
    searchDropdown.classList.add('active');

    const mProjects = cachedProjects.filter(p => p.name.toLowerCase().includes(q));
    const mTasks = cachedTasks.filter(t => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));

    let matchesCount = 0;

    if (mProjects.length > 0) {
      const g = document.createElement('div');
      g.className = 'search-dropdown-group';
      g.innerHTML = '<div class="search-dropdown-group-title">Projects</div>';
      mProjects.slice(0, 3).forEach(p => {
        const item = document.createElement('div');
        item.className = 'search-dropdown-item';
        item.innerHTML = `<i class="fa-solid fa-folder color-primary"></i> <span>${p.name}</span>`;
        item.addEventListener('click', () => {
          window.location.hash = '#tasks';
          document.getElementById('filter-project').value = p.id;
          document.getElementById('filter-project').dispatchEvent(new Event('change'));
          searchDropdown.classList.remove('active');
          searchInput.value = '';
        });
        g.appendChild(item);
        matchesCount++;
      });
      searchDropdown.appendChild(g);
    }

    if (mTasks.length > 0) {
      const g = document.createElement('div');
      g.className = 'search-dropdown-group';
      g.innerHTML = '<div class="search-dropdown-group-title">Tasks</div>';
      mTasks.slice(0, 5).forEach(t => {
        const item = document.createElement('div');
        item.className = 'search-dropdown-item';
        item.innerHTML = `<i class="fa-solid fa-list-check"></i> <span>${t.title}</span>`;
        item.addEventListener('click', () => {
          openTaskDetailModal(t.id);
          searchDropdown.classList.remove('active');
          searchInput.value = '';
        });
        g.appendChild(item);
        matchesCount++;
      });
      searchDropdown.appendChild(g);
    }

    if (matchesCount === 0) {
      searchDropdown.innerHTML = `<div class="search-dropdown-empty">No results matching "${q}"</div>`;
    }
  });

  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !searchDropdown.contains(e.target)) {
      searchDropdown.classList.remove('active');
    }
    if (!notifBell.contains(e.target) && !notifDropdown.contains(e.target)) {
      notifDropdown.classList.remove('active');
    }
  });
}

function computeNotifications() {
  if (!currentUser) return;
  const myTasks = cachedTasks.filter(t => t.assigneeId === currentUser.id && t.status !== 'Completed');
  const todayStr = new Date().toISOString().split('T')[0];

  const alerts = [];
  myTasks.forEach(t => {
    if (t.dueDate === todayStr) {
      alerts.push({ id: t.id, text: `Task "${t.title}" is due today!` });
    } else if (new Date(t.dueDate) < new Date() && t.dueDate) {
      alerts.push({ id: t.id, text: `Task "${t.title}" is OVERDUE!` });
    }
  });

  const badge = document.getElementById('notification-badge');
  const list = document.getElementById('notification-list');

  if (alerts.length > 0) {
    badge.textContent = alerts.length;
    badge.style.display = 'flex';

    list.innerHTML = '';
    alerts.forEach(a => {
      const item = document.createElement('div');
      item.className = 'notification-item';
      item.innerHTML = `<div class="notification-item-text"><i class="fa-solid fa-circle-exclamation color-danger"></i> ${a.text}</div>`;
      item.addEventListener('click', () => {
        openTaskDetailModal(a.id);
        document.getElementById('notification-dropdown').classList.remove('active');
      });
      list.appendChild(item);
    });
  } else {
    badge.style.display = 'none';
    list.innerHTML = '<div class="notification-empty">No new alerts</div>';
  }
}

// ==========================================================================
// DASHBOARD ANALYTICS RENDER
// ==========================================================================

async function renderDashboard() {
  try {
    const res = await api.getStats();
    if (!res.success || !res.stats) return;
    const stats = res.stats;

    // Fill KPI counters
    document.getElementById('kpi-active-projects').textContent = stats.activeProjects;
    document.getElementById('kpi-completed-projects').textContent = stats.completedProjects;
    document.getElementById('kpi-pending-tasks').textContent = stats.pendingTasks;
    document.getElementById('kpi-overdue-tasks').textContent = stats.overdueTasks;

    // Render Canvas graphics using Chart.js CDN helper
    renderDashboardCharts(stats);

    // Render Project progress items
    const progressList = document.getElementById('dash-projects-progress-list');
    if (progressList) {
      if (cachedProjects.length === 0) {
        progressList.innerHTML = '<div class="empty-state">No projects found</div>';
      } else {
        progressList.innerHTML = '';
        cachedProjects.slice(0, 4).forEach(p => {
          const row = document.createElement('div');
          row.className = 'proj-progress-row';
          row.innerHTML = `
            <div class="proj-progress-meta">
              <span class="proj-name-dot"><span class="proj-dot" style="background-color:#6366f1;"></span> ${p.name}</span>
              <span>${p.progress}%</span>
            </div>
            <div class="progress-bar-container">
              <div class="progress-bar-fill" style="width: ${p.progress}%;"></div>
            </div>
          `;
          progressList.appendChild(row);
        });
      }
    }
  } catch (e) {
    showToast('Failed to load analytics.', 'error');
  }
}

// Quick Task Click event in Dashboard
document.getElementById('dash-quick-task-btn').addEventListener('click', () => {
  openTaskCreateModal();
});

// ==========================================================================
// KANBAN SPRIINTS BOARD
// ==========================================================================

function initKanbanUI() {
  document.getElementById('filter-project').addEventListener('change', filterAndRenderKanban);
  document.getElementById('filter-priority').addEventListener('change', filterAndRenderKanban);
  document.getElementById('filter-assignee').addEventListener('change', filterAndRenderKanban);
  document.getElementById('filter-search').addEventListener('input', filterAndRenderKanban);
  
  document.getElementById('reset-filters').addEventListener('click', () => {
    document.getElementById('filter-project').value = '';
    document.getElementById('filter-priority').value = '';
    document.getElementById('filter-assignee').value = '';
    document.getElementById('filter-search').value = '';
    filterAndRenderKanban();
  });

  // Bind drag-drop actions on columns
  document.querySelectorAll('.column-cards-container').forEach(col => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.classList.add('drag-over');
    });

    col.addEventListener('dragleave', () => col.classList.remove('drag-over'));

    col.addEventListener('drop', async (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');

      const taskId = e.dataTransfer.getData('text/plain');
      const targetStatus = col.getAttribute('data-status');

      if (taskId && targetStatus) {
        const task = cachedTasks.find(t => t.id === taskId);
        if (task && task.status !== targetStatus) {
          try {
            await api.updateTask(taskId, { status: targetStatus });
            showToast('Task sprint stage updated.', 'success');
            // Re-fetch
            const res = await api.getTasks();
            cachedTasks = res.tasks || [];
            filterAndRenderKanban();
          } catch(err) {
            showToast('Drag drop update failed.', 'error');
          }
        }
      }
    });
  });
}

function renderKanban() {
  filterAndRenderKanban();
}

function filterAndRenderKanban() {
  const projVal = document.getElementById('filter-project').value;
  const prioVal = document.getElementById('filter-priority').value;
  const assVal = document.getElementById('filter-assignee').value;
  const searchVal = document.getElementById('filter-search').value.toLowerCase().trim();

  const filtered = cachedTasks.filter(t => {
    if (projVal && t.projectId !== projVal) return false;
    if (prioVal && t.priority !== prioVal) return false;
    if (assVal && t.assigneeId !== assVal) return false;
    if (searchVal && !t.title.toLowerCase().includes(searchVal) && !t.description.toLowerCase().includes(searchVal)) return false;
    return true;
  });

  const columns = {
    'To Do': document.getElementById('col-todo'),
    'In Progress': document.getElementById('col-inprogress'),
    'Review': document.getElementById('col-review'),
    'Completed': document.getElementById('col-done')
  };

  Object.values(columns).forEach(c => c.innerHTML = '');
  const counts = { 'To Do': 0, 'In Progress': 0, 'Review': 0, 'Completed': 0 };

  filtered.forEach(task => {
    counts[task.status]++;
    const assignee = cachedUsers.find(u => u.id === task.assigneeId);
    const assName = assignee ? assignee.name : 'Unassigned';

    const project = cachedProjects.find(p => p.id === task.projectId);
    const projName = project ? project.name : 'Unknown';
    const projColor = project ? project.color : '#6366f1';

    const card = document.createElement('div');
    card.className = 'task-card';
    card.setAttribute('draggable', 'true');
    card.innerHTML = `
      <div class="task-card-header">
        <span class="badge task-proj-badge" style="background-color: ${projColor}1A; color: ${projColor}">${projName}</span>
        <span class="badge badge-${task.priority}">${task.priority}</span>
      </div>
      <h4>${task.title}</h4>
      <p class="task-card-desc">${task.description || 'No details.'}</p>
      
      <div class="tags-row">
        ${(task.tags || []).map(t => `<span class="tag-badge">${t}</span>`).join('')}
      </div>

      <div class="task-card-footer">
        <div class="task-meta-icons">
          ${task.subtasks?.length ? `<span class="task-meta-item"><i class="fa-regular fa-square-check"></i> ${task.subtasks.filter(s=>s.completed).length}/${task.subtasks.length}</span>` : ''}
          ${task.comments?.length ? `<span class="task-meta-item"><i class="fa-regular fa-comment"></i> ${task.comments.length}</span>` : ''}
          ${task.dueDate ? `<span class="task-meta-item"><i class="fa-regular fa-calendar"></i> ${formatDate(task.dueDate)}</span>` : ''}
        </div>
        <div class="user-avatar avatar-xs" style="background-color: ${getUserColor(assName)};" title="Assignee: ${assName}">
          ${getInitials(assName)}
        </div>
      </div>
    `;

    // Drag binds
    card.addEventListener('dragstart', (e) => {
      card.classList.add('dragging');
      e.dataTransfer.setData('text/plain', task.id);
    });

    card.addEventListener('dragend', () => card.classList.remove('dragging'));

    // Modal click trigger
    card.addEventListener('click', () => {
      if (!card.classList.contains('dragging')) {
        openTaskDetailModal(task.id);
      }
    });

    if (columns[task.status]) {
      columns[task.status].appendChild(card);
    }
  });

  // Set count label numbers
  document.getElementById('count-todo').textContent = counts['To Do'];
  document.getElementById('count-inprogress').textContent = counts['In Progress'];
  document.getElementById('count-review').textContent = counts['Review'];
  document.getElementById('count-done').textContent = counts['Completed'];
}

// ==========================================================================
// CALENDAR SCHEDULER VIEW
// ==========================================================================

function initCalendarUI() {
  document.getElementById('cal-prev-btn').addEventListener('click', () => {
    calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() - 1);
    renderCalendar();
  });

  document.getElementById('cal-next-btn').addEventListener('click', () => {
    calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() + 1);
    renderCalendar();
  });

  document.getElementById('cal-today-btn').addEventListener('click', () => {
    calendarCurrentDate = new Date();
    renderCalendar();
  });

  document.getElementById('agenda-quick-add').addEventListener('click', () => {
    const selDate = document.getElementById('agenda-date-title').getAttribute('data-date');
    openEventModal(null, selDate);
  });
}

function renderCalendar() {
  const daysGrid = document.getElementById('calendar-days');
  daysGrid.innerHTML = '';

  const year = calendarCurrentDate.getFullYear();
  const month = calendarCurrentDate.getMonth();

  document.getElementById('calendar-month-year').textContent = calendarCurrentDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const prevLastDate = new Date(year, month, 0).getDate();

  const todayStr = new Date().toISOString().split('T')[0];

  // Prev month padding
  for (let i = firstDay; i > 0; i--) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell other-month';
    cell.innerHTML = `<span class="day-num">${prevLastDate - i + 1}</span>`;
    daysGrid.appendChild(cell);
  }

  // Active month days
  for (let d = 1; d <= lastDate; d++) {
    const cellDate = new Date(year, month, d);
    const offset = cellDate.getTimezoneOffset();
    const localDate = new Date(cellDate.getTime() - (offset * 60 * 1000));
    const cellDateStr = localDate.toISOString().split('T')[0];

    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell';
    if (cellDateStr === todayStr) cell.classList.add('today');

    cell.innerHTML = `<span class="day-num">${d}</span><div class="day-tasks-container"></div>`;

    // Filter events and tasks due
    const cellEvents = cachedEvents.filter(e => e.date === cellDateStr);
    const cellTasks = cachedTasks.filter(t => t.dueDate === cellDateStr);

    const container = cell.querySelector('.day-tasks-container');

    cellEvents.forEach(ev => {
      const bar = document.createElement('div');
      bar.className = 'calendar-task-bar';
      bar.style.backgroundColor = ev.color || '#3b82f6';
      bar.textContent = ev.title;
      bar.addEventListener('click', (e) => {
        e.stopPropagation();
        openEventModal(ev);
      });
      container.appendChild(bar);
    });

    cellTasks.forEach(t => {
      const bar = document.createElement('div');
      bar.className = 'calendar-task-bar';
      bar.style.backgroundColor = '#10b981'; // Green for tasks
      bar.textContent = `Task: ${t.title}`;
      bar.addEventListener('click', (e) => {
        e.stopPropagation();
        openTaskDetailModal(t.id);
      });
      container.appendChild(bar);
    });

    cell.addEventListener('click', () => {
      renderAgendaPanel(cellDateStr, cellEvents, cellTasks);
    });

    daysGrid.appendChild(cell);
  }

  // Suffix days padding
  const totalSlots = firstDay + lastDate;
  const suffix = 42 - totalSlots;
  for (let j = 1; j <= suffix; j++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell other-month';
    cell.innerHTML = `<span class="day-num">${j}</span>`;
    daysGrid.appendChild(cell);
  }

  // Load agenda for today by default
  const todayTasks = cachedTasks.filter(t => t.dueDate === todayStr);
  const todayEvents = cachedEvents.filter(e => e.date === todayStr);
  renderAgendaPanel(todayStr, todayEvents, todayTasks);
}

function renderAgendaPanel(dateStr, dayEvents, dayTasks) {
  const panel = document.getElementById('calendar-agenda');
  const title = document.getElementById('agenda-date-title');
  const list = document.getElementById('agenda-items-list');

  panel.style.display = 'block';
  title.textContent = `Agenda for: ${formatDate(dateStr)}`;
  title.setAttribute('data-date', dateStr);

  list.innerHTML = '';
  
  if (dayEvents.length === 0 && dayTasks.length === 0) {
    list.innerHTML = '<div class="empty-state">No timeline events scheduled.</div>';
    return;
  }

  dayEvents.forEach(e => {
    const item = document.createElement('div');
    item.className = 'agenda-task-item';
    item.innerHTML = `
      <div class="agenda-task-title-col">
        <span class="column-dot" style="background-color: ${e.color || '#3b82f6'};"></span>
        <strong>${e.title}</strong>
      </div>
      <span class="badge badge-inprogress">Meeting</span>
    `;
    item.addEventListener('click', () => openEventModal(e));
    list.appendChild(item);
  });

  dayTasks.forEach(t => {
    const item = document.createElement('div');
    item.className = 'agenda-task-item';
    item.innerHTML = `
      <div class="agenda-task-title-col">
        <span class="column-dot" style="background-color: #10b981;"></span>
        <strong>${t.title}</strong>
      </div>
      <span class="badge badge-completed">${t.status}</span>
    `;
    item.addEventListener('click', () => openTaskDetailModal(t.id));
    list.appendChild(item);
  });
}

// ==========================================================================
// REPORTS SPREADSHEETS & EXPORTS BINDINGS
// ==========================================================================

function initReportsUI() {
  document.getElementById('report-filter-project').addEventListener('change', renderReports);
  document.getElementById('report-filter-priority').addEventListener('change', renderReports);
  document.getElementById('report-filter-status').addEventListener('change', renderReports);
  document.getElementById('report-search').addEventListener('input', renderReports);

  // Sorting triggers
  document.querySelectorAll('.reports-table th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const field = th.getAttribute('data-sort');
      if (reportSortField === field) {
        reportSortAsc = !reportSortAsc;
      } else {
        reportSortField = field;
        reportSortAsc = true;
      }
      renderReports();
    });
  });

  // Pagination buttons
  document.getElementById('btn-page-prev').addEventListener('click', () => {
    if (reportCurrentPage > 1) {
      reportCurrentPage--;
      renderReports();
    }
  });

  document.getElementById('btn-page-next').addEventListener('click', () => {
    reportCurrentPage++;
    renderReports();
  });

  // Export handlers
  document.getElementById('export-csv-btn').addEventListener('click', exportCSV);
  document.getElementById('export-json-btn').addEventListener('click', exportJSON);
  document.getElementById('export-pdf-btn').addEventListener('click', triggerPrint);
  document.getElementById('print-report-btn').addEventListener('click', triggerPrint);
}

function renderReports() {
  const projFilter = document.getElementById('report-filter-project').value;
  const prioFilter = document.getElementById('report-filter-priority').value;
  const statusFilter = document.getElementById('report-filter-status').value;
  const searchVal = document.getElementById('report-search').value.toLowerCase().trim();

  // Apply filters
  let filtered = cachedTasks.filter(t => {
    if (projFilter && t.projectId !== projFilter) return false;
    if (prioFilter && t.priority !== prioFilter) return false;
    if (statusFilter && t.status !== statusFilter) return false;
    if (searchVal && !t.title.toLowerCase().includes(searchVal) && !t.description.toLowerCase().includes(searchVal)) return false;
    return true;
  });

  // Apply sorting
  filtered.sort((a, b) => {
    let valA = a[reportSortField] || '';
    let valB = b[reportSortField] || '';

    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return reportSortAsc ? -1 : 1;
    if (valA > valB) return reportSortAsc ? 1 : -1;
    return 0;
  });

  // Paginate
  const totalEntries = filtered.length;
  const startIdx = (reportCurrentPage - 1) * reportPageSize;
  const paginated = filtered.slice(startIdx, startIdx + reportPageSize);

  // Pagination bounds checks
  document.getElementById('btn-page-prev').disabled = reportCurrentPage === 1;
  document.getElementById('btn-page-next').disabled = startIdx + reportPageSize >= totalEntries;

  const endIdx = Math.min(startIdx + reportPageSize, totalEntries);
  document.getElementById('report-pagination-info').textContent = totalEntries > 0 
    ? `Showing ${startIdx + 1}-${endIdx} of ${totalEntries} entries` 
    : 'No entries to display';

  // Render rows
  const tbody = document.getElementById('report-table-body');
  tbody.innerHTML = '';

  if (paginated.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;" class="text-muted">No data records matching criteria.</td></tr>';
    return;
  }

  paginated.forEach(t => {
    const project = cachedProjects.find(p => p.id === t.projectId);
    const projName = project ? project.name : 'Unknown';
    const assignee = cachedUsers.find(u => u.id === t.assigneeId);
    const assName = assignee ? assignee.name : 'Unassigned';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${projName}</strong></td>
      <td>${t.title}</td>
      <td>${assName}</td>
      <td><span class="badge badge-${t.status.replace(' ', '').toLowerCase()}">${t.status}</span></td>
      <td><span class="badge badge-${t.priority}">${t.priority}</span></td>
      <td>${formatDate(t.dueDate)}</td>
      <td>${t.progress || 0}%</td>
      <td>${t.estimatedHours || 0}h</td>
      <td>${t.actualHours || 0}h</td>
    `;
    tbody.appendChild(row);
  });
}

function exportCSV() {
  let csv = 'Project,Task Title,Assignee,Status,Priority,Due Date,Progress,Est. Hours,Act. Hours\n';
  
  cachedTasks.forEach(t => {
    const p = cachedProjects.find(pr => pr.id === t.projectId)?.name || 'Unknown';
    const u = cachedUsers.find(us => us.id === t.assigneeId)?.name || 'Unassigned';
    csv += `"${p}","${t.title}","${u}","${t.status}","${t.priority}","${t.dueDate || ''}",${t.progress || 0},${t.estimatedHours || 0},${t.actualHours || 0}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', 'aura-workspace-report.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('Reports CSV downloaded.', 'success');
}

function exportJSON() {
  const jsonStr = JSON.stringify(cachedTasks, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', 'aura-tasks-report.json');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('JSON file exported.', 'success');
}

function triggerPrint() {
  window.print();
}

// ==========================================================================
// TEAM DIRECTORY LOGICS
// ==========================================================================

function initUsersUI() {
  document.getElementById('user-search').addEventListener('input', renderUsers);
}

function renderUsers() {
  const searchQ = document.getElementById('user-search').value.toLowerCase().trim();
  const grid = document.getElementById('users-grid');
  grid.innerHTML = '';

  const filtered = cachedUsers.filter(u => {
    return u.name.toLowerCase().includes(searchQ) || 
           u.email.toLowerCase().includes(searchQ) || 
           u.department.toLowerCase().includes(searchQ);
  });

  filtered.forEach(u => {
    const activeTasks = cachedTasks.filter(t => t.assigneeId === u.id && t.status !== 'Completed').length;
    const completedTasks = cachedTasks.filter(t => t.assigneeId === u.id && t.status === 'Completed').length;
    const initials = getInitials(u.name);

    const isCurrent = currentUser.id === u.id;
    let cardActions = '';

    if (currentUser.role === 'admin') {
      cardActions = `
        <div class="user-card-actions">
          <button class="btn-icon btn-secondary btn-edit-user" title="Edit Member"><i class="fa-regular fa-pen-to-square"></i></button>
          ${!isCurrent ? `<button class="btn-icon btn-danger btn-delete-user" title="Remove Member"><i class="fa-regular fa-trash-can"></i></button>` : ''}
        </div>
      `;
    }

    const card = document.createElement('div');
    card.className = 'user-card';
    card.innerHTML = `
      ${cardActions}
      <div class="user-avatar user-card-avatar" style="background-color: ${getUserColor(u.name)};">
        ${initials}
      </div>
      <h3>${u.name}</h3>
      <span class="user-card-email">${u.email}</span>
      <span class="badge badge-${u.role}" style="margin-bottom: 0.8rem;">${u.role}</span>
      
      <div class="user-card-meta">
        <span>
          <span class="user-meta-num">${activeTasks}</span>
          Sprints Active
        </span>
        <span>
          <span class="user-meta-num">${completedTasks}</span>
          Done
        </span>
      </div>
    `;

    // Event binders
    if (currentUser.role === 'admin') {
      card.querySelector('.btn-edit-user').addEventListener('click', () => openUserModal(u));
      if (!isCurrent) {
        card.querySelector('.btn-delete-user').addEventListener('click', async () => {
          if (confirm(`Remove "${u.name}" from workspace directory?`)) {
            try {
              await api.deleteUser(u.id);
              showToast('Member removed.', 'info');
              renderPage('users');
            } catch(e) {
              showToast('Error removing user.', 'error');
            }
          }
        });
      }
    }

    grid.appendChild(card);
  });
}

// ==========================================================================
// WORKSPACE SETTINGS LOGICS
// ==========================================================================

function initSettingsUI() {
  const form = document.getElementById('profile-settings-form');
  const themeToggle = document.getElementById('settings-theme-toggle');

  const activeTheme = document.documentElement.getAttribute('data-theme');
  themeToggle.checked = activeTheme === 'dark';

  themeToggle.addEventListener('change', (e) => {
    const val = e.target.checked ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', val);
    localStorage.setItem('aura_theme', val);
    showToast(`Visual theme set to ${val}.`, 'info');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('settings-name').value.trim();
    const email = document.getElementById('settings-email').value.trim();
    const phone = document.getElementById('settings-phone').value.trim();
    const password = document.getElementById('settings-password').value;
    const avatarInput = document.getElementById('settings-avatar');

    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('phone', phone);
    if (password) formData.append('password', password);
    if (avatarInput.files.length > 0) {
      formData.append('avatar', avatarInput.files[0]);
    }

    try {
      const res = await api.updateUser(currentUser.id, formData);
      if (res.success && res.user) {
        currentUser = res.user;
        showToast('Settings profiles updated.', 'success');
        updateUserHeaderView(currentUser);
        form.reset();
        renderSettings();
      }
    } catch(err) {
      showToast(err.message || 'Error updating settings.', 'error');
    }
  });
}

function renderSettings() {
  document.getElementById('settings-name').value = currentUser.name || '';
  document.getElementById('settings-email').value = currentUser.email || '';
  document.getElementById('settings-phone').value = currentUser.phone || '';
  document.getElementById('settings-password').value = '';
}

// ==========================================================================
// Unified Dialog Modals & CRUDS
// ==========================================================================

function initModalsGlobal() {
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      closeModal(btn.getAttribute('data-close-modal'));
    });
  });

  // Close overlays
  document.querySelectorAll('.modal-overlay').forEach(over => {
    over.addEventListener('click', (e) => {
      if (e.target === over) closeModal(over.id);
    });
  });

  // Event Forms
  document.getElementById('task-modal-form').addEventListener('submit', handleTaskSave);
  document.getElementById('project-modal-form').addEventListener('submit', handleProjectSave);
  document.getElementById('user-modal-form').addEventListener('submit', handleUserSave);
  document.getElementById('event-modal-form').addEventListener('submit', handleEventSave);

  // Subtasks & Comments details panels
  document.getElementById('add-subtask-form').addEventListener('submit', handleSubtaskAdd);
  document.getElementById('add-comment-form').addEventListener('submit', handleCommentAdd);
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.style.display = 'flex';
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.style.display = 'none';
}

// 1. ADD / EDIT TASK MODAL
function openTaskCreateModal(task = null) {
  const form = document.getElementById('task-modal-form');
  const title = document.getElementById('task-modal-title');
  form.reset();

  const todayStr = new Date().toISOString().split('T')[0];
  document.getElementById('task-duedate').value = todayStr;

  if (task) {
    title.textContent = 'Edit Task Details';
    document.getElementById('task-id').value = task.id;
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-desc').value = task.description || '';
    document.getElementById('task-project').value = task.projectId;
    document.getElementById('task-assignee').value = task.assigneeId;
    document.getElementById('task-status').value = task.status;
    document.getElementById('task-priority').value = task.priority;
    document.getElementById('task-duedate').value = task.dueDate;
    document.getElementById('task-est').value = task.estimatedHours || 0;
    document.getElementById('task-spent').value = task.actualHours || 0;
    document.getElementById('task-progress').value = task.progress || 0;
    document.getElementById('task-tags').value = (task.tags || []).join(', ');
  } else {
    title.textContent = 'Create Sprint Task';
    document.getElementById('task-id').value = '';
  }

  openModal('task-modal');
}

async function handleTaskSave(e) {
  e.preventDefault();
  const id = document.getElementById('task-id').value;
  const title = document.getElementById('task-title').value.trim();
  const description = document.getElementById('task-desc').value.trim();
  const projectId = document.getElementById('task-project').value;
  const assigneeId = document.getElementById('task-assignee').value;
  const status = document.getElementById('task-status').value;
  const priority = document.getElementById('task-priority').value;
  const dueDate = document.getElementById('task-duedate').value;
  const estimatedHours = parseFloat(document.getElementById('task-est').value) || 0;
  const actualHours = parseFloat(document.getElementById('task-spent').value) || 0;
  const progress = parseInt(document.getElementById('task-progress').value) || 0;
  
  const tagsStr = document.getElementById('task-tags').value;
  const tags = tagsStr.split(',').map(t => t.trim()).filter(t => t !== '');

  const fileInput = document.getElementById('task-attachment');

  const formData = new FormData();
  formData.append('title', title);
  formData.append('description', description);
  formData.append('projectId', projectId);
  formData.append('assigneeId', assigneeId);
  formData.append('status', status);
  formData.append('priority', priority);
  formData.append('dueDate', dueDate);
  formData.append('estimatedHours', estimatedHours);
  formData.append('actualHours', actualHours);
  formData.append('progress', progress);
  formData.append('tags', tags.join(','));

  if (fileInput.files.length > 0) {
    formData.append('attachment', fileInput.files[0]);
  }

  try {
    if (id) {
      await api.updateTask(id, formData);
      showToast('Task details saved.', 'success');
    } else {
      // Create tasks endpoints can support plain body since it has no attachments initially
      const plainData = { title, description, projectId, assigneeId, status, priority, dueDate, estimatedHours, actualHours, tags };
      await api.createTask(plainData);
      showToast('Sprint task created.', 'success');
    }

    closeModal('task-modal');
    renderPage(window.location.hash.substring(1) || 'dashboard');
  } catch (err) {
    showToast(err.message || 'Error saving task.', 'error');
  }
}

// 2. TASK DETAILS DIALOGS
async function openTaskDetailModal(taskId) {
  currentOpenTaskIdForDetail = taskId;
  try {
    const res = await api.getTask(taskId);
    if (!res.success || !res.task) return;
    const task = res.task;

    const project = cachedProjects.find(p => p.id === task.projectId);
    const projName = project ? project.name : 'Unknown';
    const projColor = project ? project.color : '#6366f1';
    const assignee = cachedUsers.find(u => u.id === task.assigneeId);
    const assName = assignee ? assignee.name : 'Unassigned';

    // Details Badges
    const projBadge = document.getElementById('detail-project-badge');
    projBadge.textContent = projName;
    projBadge.style.backgroundColor = `${projColor}1A`;
    projBadge.style.color = projColor;

    const prioBadge = document.getElementById('detail-priority-badge');
    prioBadge.textContent = `${task.priority} priority`;
    prioBadge.className = `badge badge-${task.priority}`;

    // Texts
    document.getElementById('detail-title').textContent = task.title;
    document.getElementById('detail-assignee-name').textContent = assName;
    
    const avatar = document.getElementById('detail-assignee-avatar');
    avatar.textContent = getInitials(assName);
    avatar.style.backgroundColor = getUserColor(assName);

    document.getElementById('detail-duedate').textContent = formatDate(task.dueDate);
    
    const statusBadge = document.getElementById('detail-status');
    statusBadge.textContent = task.status;
    statusBadge.className = `badge badge-${task.status.replace(' ', '').toLowerCase()}`;

    document.getElementById('detail-description').textContent = task.description || 'No description guidelines.';

    // Tags
    const tagsRow = document.getElementById('detail-tags-list');
    tagsRow.innerHTML = '';
    if (task.tags?.length) {
      task.tags.forEach(t => {
        tagsRow.innerHTML += `<span class="tag-badge">${t}</span>`;
      });
    } else {
      tagsRow.innerHTML = '<span class="text-muted" style="font-size:0.75rem;">No tags</span>';
    }

    // Attachments
    const attList = document.getElementById('detail-attachments-list');
    attList.innerHTML = '';
    if (task.attachments?.length) {
      task.attachments.forEach(att => {
        attList.innerHTML += `
          <div class="attachment-item">
            <a href="${att.path}" target="_blank" class="attachment-link"><i class="fa-solid fa-paperclip"></i> ${att.name}</a>
            <span class="attachment-date">${formatDate(att.uploadedAt)}</span>
          </div>
        `;
      });
    } else {
      attList.innerHTML = '<span class="text-muted" style="font-size:0.75rem;">No files uploaded</span>';
    }

    // Bind Modals actions
    const editBtn = document.getElementById('detail-edit-btn');
    const deleteBtn = document.getElementById('detail-delete-btn');

    const cleanEdit = editBtn.cloneNode(true);
    const cleanDelete = deleteBtn.cloneNode(true);
    editBtn.parentNode.replaceChild(cleanEdit, editBtn);
    deleteBtn.parentNode.replaceChild(cleanDelete, deleteBtn);

    cleanEdit.addEventListener('click', () => {
      closeModal('task-detail-modal');
      openTaskCreateModal(task);
    });

    cleanDelete.addEventListener('click', async () => {
      if (confirm(`Delete task "${task.title}"?`)) {
        try {
          await api.deleteTask(task.id);
          showToast('Task removed.', 'info');
          closeModal('task-detail-modal');
          renderPage(window.location.hash.substring(1) || 'dashboard');
        } catch(e) {
          showToast('Error deleting task.', 'error');
        }
      }
    });

    // Populate comments avatar initials
    const commAvatar = document.getElementById('comment-current-avatar');
    commAvatar.textContent = getInitials(currentUser.name);
    commAvatar.style.backgroundColor = getUserColor(currentUser.name);

    renderSubtaskPanel(task);
    renderCommentsPanel(task);
    renderTimeTrackingPanel(task);

    openModal('task-detail-modal');
  } catch (err) {
    showToast('Failed to load task details.', 'error');
  }
}

function renderSubtaskPanel(task) {
  const container = document.getElementById('detail-subtask-list');
  const label = document.getElementById('subtask-progress-label');
  const bar = document.getElementById('subtask-progress-bar');
  
  container.innerHTML = '';
  const subs = task.subtasks || [];

  if (subs.length === 0) {
    container.innerHTML = '<span class="text-muted" style="font-size:0.75rem;">No checklists items</span>';
    label.textContent = '0/0';
    bar.style.width = '0%';
    return;
  }

  const completed = subs.filter(s => s.completed).length;
  const pct = Math.round((completed / subs.length) * 100);

  label.textContent = `${completed}/${subs.length} (${pct}%)`;
  bar.style.width = `${pct}%`;

  subs.forEach(s => {
    const item = document.createElement('div');
    item.className = `subtask-item ${s.completed ? 'completed' : ''}`;
    item.innerHTML = `
      <label class="subtask-item-left">
        <input type="checkbox" ${s.completed ? 'checked' : ''}>
        <span>${s.title}</span>
      </label>
      <button class="btn-delete-subtask"><i class="fa-regular fa-trash-can"></i></button>
    `;

    // Toggle subtask status
    item.querySelector('input[type="checkbox"]').addEventListener('change', async (e) => {
      try {
        const val = e.target.checked;
        const res = await api.toggleSubtask(task.id, s.id, val);
        renderSubtaskPanel(res.task);
      } catch(err) {
        showToast('Toggle failed.', 'error');
      }
    });

    // Delete subtask status
    item.querySelector('.btn-delete-subtask').addEventListener('click', async () => {
      try {
        const res = await api.deleteSubtask(task.id, s.id);
        renderSubtaskPanel(res.task);
      } catch(err) {
        showToast('Deletion failed.', 'error');
      }
    });

    container.appendChild(item);
  });
}

async function handleSubtaskAdd(e) {
  e.preventDefault();
  const input = document.getElementById('new-subtask-title');
  const title = input.value.trim();
  if (!title || !currentOpenTaskIdForDetail) return;

  try {
    const res = await api.addSubtask(currentOpenTaskIdForDetail, title);
    renderSubtaskPanel(res.task);
    input.value = '';
  } catch (err) {
    showToast('Failed to add checklist item.', 'error');
  }
}

function renderCommentsPanel(task) {
  const container = document.getElementById('detail-comments-thread');
  container.innerHTML = '';

  const comments = task.comments || [];
  if (comments.length === 0) {
    container.innerHTML = '<span class="text-muted" style="font-size:0.75rem; text-align:center; display:block;">No discussions logged.</span>';
    return;
  }

  // Sort desc by timestamp
  const sorted = [...comments].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  sorted.forEach(c => {
    const author = cachedUsers.find(u => u.id === c.userId);
    const authorName = author ? author.name : 'System Member';
    const init = getInitials(authorName);

    const card = document.createElement('div');
    card.className = 'comment-card';
    card.innerHTML = `
      <div class="user-avatar avatar-sm" style="background-color: ${getUserColor(authorName)};">${init}</div>
      <div class="comment-content-box">
        <div class="comment-header-meta">
          <span class="comment-author-name">${authorName}</span>
          <span class="comment-time">${formatDate(c.timestamp)}</span>
        </div>
        <p class="comment-text-content">${c.text}</p>
      </div>
    `;
    container.appendChild(card);
  });
}

async function handleCommentAdd(e) {
  e.preventDefault();
  const input = document.getElementById('new-comment-text');
  const text = input.value.trim();
  if (!text || !currentOpenTaskIdForDetail) return;

  try {
    const res = await api.addComment(currentOpenTaskIdForDetail, text);
    renderCommentsPanel(res.task);
    input.value = '';
  } catch (err) {
    showToast('Failed to post comment.', 'error');
  }
}

function renderTimeTrackingPanel(task) {
  const estVal = document.getElementById('time-estimate-val');
  const spentVal = document.getElementById('time-spent-val');
  const bar = document.getElementById('time-ratio-bar');
  const text = document.getElementById('time-ratio-text');

  const est = task.estimatedHours || 0;
  const spent = task.actualHours || 0;

  estVal.textContent = `${est}h`;
  spentVal.textContent = `${spent}h`;

  if (est === 0) {
    bar.style.width = '0%';
    text.textContent = 'No estimates hours budget.';
    return;
  }

  const pct = Math.round((spent / est) * 100);
  bar.style.width = `${Math.min(pct, 100)}%`;
  text.textContent = `${pct}% time budget spent`;
  bar.style.backgroundColor = pct > 100 ? 'var(--danger)' : 'var(--primary)';
}

// 3. PROJECT MODAL ACTIONS
function openProjectModal() {
  const checklist = document.getElementById('project-members-checklist');
  checklist.innerHTML = '';
  
  cachedUsers.forEach(u => {
    checklist.innerHTML += `
      <label class="checkbox-member-label">
        <input type="checkbox" name="proj-member" value="${u.id}">
        <span>${u.name} (${u.role})</span>
      </label>
    `;
  });

  openModal('project-modal');
}

async function handleProjectSave(e) {
  e.preventDefault();
  const name = document.getElementById('project-name').value.trim();
  const description = document.getElementById('project-desc').value.trim();
  const clientName = document.getElementById('project-client').value.trim();
  const budget = parseFloat(document.getElementById('project-budget').value) || 0;
  const startDate = document.getElementById('project-start').value;
  const endDate = document.getElementById('project-end').value;
  const priority = document.getElementById('project-priority').value;
  const status = document.getElementById('project-status').value;
  const tagsStr = document.getElementById('project-tags').value;
  const tags = tagsStr.split(',').map(t => t.trim()).filter(t => t !== '');

  const memberCbs = document.querySelectorAll('input[name="proj-member"]:checked');
  const members = Array.from(memberCbs).map(cb => cb.value);

  const payload = { name, description, clientName, budget, startDate, endDate, priority, status, tags, members };

  try {
    await api.createProject(payload);
    showToast('Project created.', 'success');
    closeModal('project-modal');
    document.getElementById('project-modal-form').reset();
    renderPage('tasks');
  } catch (err) {
    showToast(err.message || 'Error creating project.', 'error');
  }
}

// 4. USER MODAL ACTIONS (ADMIN ONLY)
function openUserModal(user = null) {
  const form = document.getElementById('user-modal-form');
  const title = document.getElementById('user-modal-title');
  const saveBtn = document.getElementById('user-save-btn');
  const passInput = document.getElementById('user-password');
  const passLabel = document.getElementById('user-password-label');

  form.reset();

  if (user) {
    title.textContent = `Edit Member: ${user.name}`;
    saveBtn.textContent = 'Save Changes';
    document.getElementById('user-id').value = user.id;
    document.getElementById('user-name').value = user.name;
    document.getElementById('user-email').value = user.email;
    document.getElementById('user-role').value = user.role;
    document.getElementById('user-dept').value = user.department || 'Engineering';
    document.getElementById('user-phone').value = user.phone || '';
    document.getElementById('user-status').value = user.status || 'active';
    
    passInput.removeAttribute('required');
    passLabel.textContent = 'Password (optional)';
  } else {
    title.textContent = 'Create Account';
    saveBtn.textContent = 'Create User';
    document.getElementById('user-id').value = '';
    
    passInput.setAttribute('required', 'required');
    passLabel.textContent = 'Password *';
  }

  openModal('user-modal');
}

async function handleUserSave(e) {
  e.preventDefault();
  const id = document.getElementById('user-id').value;
  const name = document.getElementById('user-name').value.trim();
  const email = document.getElementById('user-email').value.trim();
  const password = document.getElementById('user-password').value;
  const role = document.getElementById('user-role').value;
  const department = document.getElementById('user-dept').value;
  const phone = document.getElementById('user-phone').value.trim();
  const status = document.getElementById('user-status').value;

  const payload = { name, email, role, department, phone, status };
  if (password) payload.password = password;

  try {
    if (id) {
      // We can package updates in FormData for UserController, or plain JSON if no files
      const fd = new FormData();
      Object.keys(payload).forEach(k => fd.append(k, payload[k]));
      await api.updateUser(id, fd);
      showToast('User profile updated.', 'success');
    } else {
      await api.createUser(payload);
      showToast('Team member registered.', 'success');
    }

    closeModal('user-modal');
    renderPage('users');
  } catch (err) {
    showToast(err.message || 'Error saving user.', 'error');
  }
}

// 5. CALENDAR TIMELINE EVENT MODAL
function openEventModal(event = null, prefilledDate = null) {
  const form = document.getElementById('event-modal-form');
  const titleLabel = document.getElementById('event-modal-title');
  const delBtn = document.getElementById('event-delete-btn');

  form.reset();

  if (event) {
    titleLabel.textContent = 'Modify Timeline Event';
    delBtn.style.display = 'block';
    document.getElementById('event-id').value = event.id;
    document.getElementById('event-title').value = event.title;
    document.getElementById('event-desc').value = event.description || '';
    document.getElementById('event-date').value = event.date;
    document.getElementById('event-color').value = event.color || '#3b82f6';

    const cleanDel = delBtn.cloneNode(true);
    delBtn.parentNode.replaceChild(cleanDel, delBtn);
    cleanDel.addEventListener('click', async () => {
      if (confirm(`Delete event "${event.title}"?`)) {
        try {
          await api.deleteEvent(event.id);
          showToast('Event removed.', 'info');
          closeModal('event-modal');
          renderPage('calendar');
        } catch(e) {
          showToast('Failed to delete event.', 'error');
        }
      }
    });
  } else {
    titleLabel.textContent = 'Schedule Calendar Event';
    delBtn.style.display = 'none';
    document.getElementById('event-id').value = '';
    document.getElementById('event-date').value = prefilledDate || new Date().toISOString().split('T')[0];
  }

  openModal('event-modal');
}

async function handleEventSave(e) {
  e.preventDefault();
  const id = document.getElementById('event-id').value;
  const title = document.getElementById('event-title').value.trim();
  const description = document.getElementById('event-desc').value.trim();
  const date = document.getElementById('event-date').value;
  const color = document.getElementById('event-color').value;

  const payload = { title, description, date, color };

  try {
    if (id) {
      await api.updateEvent(id, payload);
      showToast('Event updated.', 'success');
    } else {
      await api.createEvent(payload);
      showToast('Timeline event scheduled.', 'success');
    }

    closeModal('event-modal');
    renderPage('calendar');
  } catch(err) {
    showToast(err.message || 'Error saving event.', 'error');
  }
}
