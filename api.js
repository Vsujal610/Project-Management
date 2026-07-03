/**
 * Client-side localStorage Database & Service Layer (Zero Dependencies Backend-less API)
 */

// Seeder initial data datasets
const SEED_USERS = [
  {
    id: 'usr_admin',
    name: 'Sujal Verma',
    email: 'admin@pms.com',
    role: 'admin',
    department: 'Management',
    phone: '+1 (555) 0199',
    avatar: 'images/default-avatar.svg'
  },
  {
    id: 'usr_manager',
    name: 'Sarah Connor',
    email: 'manager@pms.com',
    role: 'manager',
    department: 'Engineering',
    phone: '+1 (555) 0122',
    avatar: 'images/default-avatar.svg'
  },
  {
    id: 'usr_member1',
    name: 'John Doe',
    email: 'member@pms.com',
    role: 'member',
    department: 'Engineering',
    phone: '+1 (555) 0145',
    avatar: 'images/default-avatar.svg'
  },
  {
    id: 'usr_member2',
    name: 'Alice Smith',
    email: 'alice@pms.com',
    role: 'member',
    department: 'Design',
    phone: '+1 (555) 0188',
    avatar: 'images/default-avatar.svg'
  }
];

const SEED_PROJECTS = [
  {
    id: 'proj_weather',
    name: 'Weather Forecast',
    description: 'Develop a forecasting web dashboard utilizing weather APIs mapping temperatures and wind speed metrics.',
    clientName: 'Personal Project',
    startDate: '2026-05-01',
    endDate: '2026-06-15',
    priority: 'high',
    status: 'Completed',
    budget: 5000,
    progress: 100,
    managerId: 'usr_manager',
    members: ['usr_admin', 'usr_manager', 'usr_member1'],
    tags: ['Weather API', 'Geolocation', 'CSS3'],
    attachments: []
  },
  {
    id: 'proj_datavis',
    name: 'Data Visualization',
    description: 'Create responsive analytics diagrams, charts, and metrics dashboard tables compiled with Chart.js configurations.',
    clientName: 'Personal Project',
    startDate: '2026-06-01',
    endDate: '2026-08-30',
    priority: 'medium',
    status: 'In Progress',
    budget: 12000,
    progress: 60,
    managerId: 'usr_manager',
    members: ['usr_manager', 'usr_member1', 'usr_member2'],
    tags: ['Chart.js', 'Dashboard', 'SaaS'],
    attachments: []
  }
];

const getRelativeDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const SEED_TASKS = [
  {
    id: 'task_1',
    title: 'Integrate OpenWeather API',
    description: 'Set up endpoints queries and handle response mapping for temperature, humidity, and weather description tags.',
    assigneeId: 'usr_member1',
    projectId: 'proj_weather',
    priority: 'high',
    status: 'Completed',
    dueDate: getRelativeDate(-10),
    estimatedHours: 8,
    actualHours: 9,
    progress: 100,
    comments: [
      { id: 'c_1', userId: 'usr_manager', text: 'API response parsed correctly. Great job.', timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() }
    ],
    subtasks: [
      { id: 'sub_1', title: 'Register developer key', completed: true },
      { id: 'sub_2', title: 'Parse JSON weather payload', completed: true }
    ],
    attachments: [],
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'task_2',
    title: 'Design Dynamic Weather Icons',
    description: 'Write stylesheet animations mapping SVG icons matching weather states (sunny, rainy, cloudy, snowy).',
    assigneeId: 'usr_member2',
    projectId: 'proj_weather',
    priority: 'medium',
    status: 'Completed',
    dueDate: getRelativeDate(-8),
    estimatedHours: 6,
    actualHours: 6,
    progress: 100,
    comments: [],
    subtasks: [],
    attachments: [],
    createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'task_3',
    title: 'Configure Temperature Line Charts',
    description: 'Bind daily temperature forecasts arrays to a visual Line chart with custom tooltips.',
    assigneeId: 'usr_member1',
    projectId: 'proj_weather',
    priority: 'high',
    status: 'Completed',
    dueDate: getRelativeDate(-5),
    estimatedHours: 10,
    actualHours: 10,
    progress: 100,
    comments: [],
    subtasks: [],
    attachments: [],
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'task_4',
    title: 'Initialize Chart.js Dashboard Layouts',
    description: 'Setup canvas rendering layouts mapping line, bar, pie, radar, and area charts.',
    assigneeId: 'usr_member1',
    projectId: 'proj_datavis',
    priority: 'critical',
    status: 'In Progress',
    dueDate: getRelativeDate(2),
    estimatedHours: 16,
    actualHours: 12,
    progress: 75,
    comments: [
      { id: 'c_2', userId: 'usr_admin', text: 'Please ensure chart axes styling scales dynamically on mobile sizes.', timestamp: new Date().toISOString() }
    ],
    subtasks: [
      { id: 'sub_3', title: 'Inject canvas objects', completed: true },
      { id: 'sub_4', title: 'Write dark mode theme color configs', completed: false }
    ],
    attachments: [],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'task_5',
    title: 'Format Reports Columns Exporting',
    description: 'Implement dynamic sorting columns pagination, and build CSV downloads logic.',
    assigneeId: 'usr_member2',
    projectId: 'proj_datavis',
    priority: 'high',
    status: 'Review',
    dueDate: getRelativeDate(4),
    estimatedHours: 12,
    actualHours: 9,
    progress: 85,
    comments: [],
    subtasks: [],
    attachments: [],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'task_6',
    title: 'Audit Responsive Chart Redraws',
    description: 'Implement canvas destruction code to avoid overlapping chart context bugs during resize triggers.',
    assigneeId: 'usr_member1',
    projectId: 'proj_datavis',
    priority: 'low',
    status: 'To Do',
    dueDate: getRelativeDate(7),
    estimatedHours: 5,
    actualHours: 0,
    progress: 0,
    comments: [],
    subtasks: [],
    attachments: [],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_EVENTS = [
  {
    id: 'ev_1',
    title: 'Weather App API Review',
    description: 'Review forecast data models integration.',
    date: getRelativeDate(-10),
    color: '#10b981'
  },
  {
    id: 'ev_2',
    title: 'Chart.js Setup Deadline',
    description: 'Complete base layout grid configurations.',
    date: getRelativeDate(2),
    color: '#f43f5e'
  },
  {
    id: 'ev_3',
    title: 'Data Vis Project Audit',
    description: 'Compliance checks for reports and analytics widgets.',
    date: getRelativeDate(4),
    color: '#3b82f6'
  }
];

// Helper database reader/writer wrappers
function getCollection(name) {
  return JSON.parse(localStorage.getItem(`aura_${name}`)) || [];
}

function saveCollection(name, data) {
  localStorage.setItem(`aura_${name}`, JSON.stringify(data));
}

// Auto-seed execution
(function initDatabase() {
  if (!localStorage.getItem('aura_seeded')) {
    saveCollection('users', SEED_USERS);
    saveCollection('projects', SEED_PROJECTS);
    saveCollection('tasks', SEED_TASKS);
    saveCollection('events', SEED_EVENTS);
    localStorage.setItem('aura_seeded', 'true');
    console.log('Client-side database initialized inside localStorage.');
  }
})();

// Loader spinners simulator helpers
function showLoader() {
  const spinner = document.getElementById('global-spinner');
  if (spinner) spinner.style.display = 'flex';
}

function hideLoader() {
  const spinner = document.getElementById('global-spinner');
  if (spinner) spinner.style.display = 'none';
}

// Simulated API latency promise
const delay = (ms = 150) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  // 1. AUTHENTICATIONS (AUTO-LOGIN AS SV ADMIN BYPASS)
  async checkSession() {
    await delay();
    const users = getCollection('users');
    const admin = users.find(u => u.id === 'usr_admin') || SEED_USERS[0];
    return { success: true, user: admin };
  },

  // 2. USERS CRUD
  async getUsers() {
    await delay();
    return { success: true, users: getCollection('users') };
  },

  async getUser(id) {
    await delay();
    const users = getCollection('users');
    const user = users.find(u => u.id === id);
    return { success: !!user, user };
  },

  async createUser(userData) {
    await delay();
    const users = getCollection('users');
    const newUser = {
      ...userData,
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    saveCollection('users', users);
    return { success: true, user: newUser };
  },

  async updateUser(id, formDataOrData) {
    await delay();
    const users = getCollection('users');
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) throw new Error('User not found');

    let updates = {};
    if (formDataOrData instanceof FormData) {
      formDataOrData.forEach((value, key) => {
        if (key !== 'avatar') updates[key] = value;
      });
      // Mock avatar name
      const avatarFile = formDataOrData.get('avatar');
      if (avatarFile && avatarFile.name) {
        updates.avatar = 'images/default-avatar.svg';
      }
    } else {
      updates = formDataOrData;
    }

    users[idx] = { ...users[idx], ...updates };
    saveCollection('users', users);
    return { success: true, user: users[idx] };
  },

  async deleteUser(id) {
    await delay();
    let users = getCollection('users');
    users = users.filter(u => u.id !== id);
    saveCollection('users', users);
    return { success: true };
  },

  // 3. PROJECTS CRUD
  async getProjects() {
    await delay();
    return { success: true, projects: getCollection('projects') };
  },

  async getProject(id) {
    await delay();
    const projects = getCollection('projects');
    const project = projects.find(p => p.id === id);
    return { success: !!project, project };
  },

  async createProject(projData) {
    await delay();
    const projects = getCollection('projects');
    const newProj = {
      ...projData,
      id: 'proj_' + Math.random().toString(36).substr(2, 9),
      progress: 0,
      attachments: []
    };
    projects.push(newProj);
    saveCollection('projects', projects);
    return { success: true, project: newProj };
  },

  async updateProject(id, projData) {
    await delay();
    const projects = getCollection('projects');
    const idx = projects.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Project not found');
    projects[idx] = { ...projects[idx], ...projData };
    saveCollection('projects', projects);
    return { success: true, project: projects[idx] };
  },

  async deleteProject(id) {
    await delay();
    let projects = getCollection('projects');
    projects = projects.filter(p => p.id !== id);
    saveCollection('projects', projects);
    
    // Cascading delete associated tasks
    let tasks = getCollection('tasks');
    tasks = tasks.filter(t => t.projectId !== id);
    saveCollection('tasks', tasks);

    return { success: true };
  },

  // 4. TASKS CRUD
  async getTasks() {
    await delay();
    return { success: true, tasks: getCollection('tasks') };
  },

  async getTask(id) {
    await delay();
    const tasks = getCollection('tasks');
    const task = tasks.find(t => t.id === id);
    return { success: !!task, task };
  },

  async createTask(taskData) {
    await delay();
    const tasks = getCollection('tasks');
    const newTask = {
      ...taskData,
      id: 'task_' + Math.random().toString(36).substr(2, 9),
      subtasks: [],
      comments: [],
      attachments: [],
      progress: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    tasks.push(newTask);
    saveCollection('tasks', tasks);
    
    recalculateProjectProgress(newTask.projectId);
    return { success: true, task: newTask };
  },

  async updateTask(id, formDataOrData) {
    await delay();
    const tasks = getCollection('tasks');
    const idx = tasks.findIndex(t => t.id === id);
    if (idx === -1) throw new Error('Task not found');

    let updates = {};
    if (formDataOrData instanceof FormData) {
      formDataOrData.forEach((value, key) => {
        if (key === 'tags') {
          updates[key] = value.split(',').map(s => s.trim()).filter(Boolean);
        } else if (key === 'estimatedHours' || key === 'actualHours' || key === 'progress') {
          updates[key] = parseFloat(value) || 0;
        } else if (key !== 'attachment') {
          updates[key] = value;
        }
      });
      // Mock attachment filename
      const file = formDataOrData.get('attachment');
      if (file && file.name) {
        if (!tasks[idx].attachments) tasks[idx].attachments = [];
        tasks[idx].attachments.push({
          name: file.name,
          path: '#',
          uploadedAt: new Date().toISOString()
        });
      }
    } else {
      updates = formDataOrData;
    }

    tasks[idx] = { ...tasks[idx], ...updates, updatedAt: new Date().toISOString() };
    saveCollection('tasks', tasks);
    
    recalculateProjectProgress(tasks[idx].projectId);
    return { success: true, task: tasks[idx] };
  },

  async deleteTask(id) {
    await delay();
    let tasks = getCollection('tasks');
    const task = tasks.find(t => t.id === id);
    if (!task) return { success: true };
    tasks = tasks.filter(t => t.id !== id);
    saveCollection('tasks', tasks);

    recalculateProjectProgress(task.projectId);
    return { success: true };
  },

  // Checklist Actions
  async addSubtask(taskId, title) {
    await delay();
    const tasks = getCollection('tasks');
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');
    if (!tasks[idx].subtasks) tasks[idx].subtasks = [];
    tasks[idx].subtasks.push({
      id: 'sub_' + Math.random().toString(36).substr(2, 9),
      title,
      completed: false
    });
    saveCollection('tasks', tasks);
    return { success: true, task: tasks[idx] };
  },

  async toggleSubtask(taskId, subId, completed) {
    await delay();
    const tasks = getCollection('tasks');
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');
    const subIdx = tasks[idx].subtasks.findIndex(s => s.id === subId);
    if (subIdx !== -1) {
      tasks[idx].subtasks[subIdx].completed = completed;
    }
    saveCollection('tasks', tasks);
    return { success: true, task: tasks[idx] };
  },

  async deleteSubtask(taskId, subId) {
    await delay();
    const tasks = getCollection('tasks');
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');
    tasks[idx].subtasks = tasks[idx].subtasks.filter(s => s.id !== subId);
    saveCollection('tasks', tasks);
    return { success: true, task: tasks[idx] };
  },

  // Comments Actions
  async addComment(taskId, text) {
    await delay();
    const tasks = getCollection('tasks');
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');
    if (!tasks[idx].comments) tasks[idx].comments = [];
    tasks[idx].comments.push({
      id: 'c_' + Math.random().toString(36).substr(2, 9),
      userId: 'usr_admin', // Logged in admin
      text,
      timestamp: new Date().toISOString()
    });
    saveCollection('tasks', tasks);
    return { success: true, task: tasks[idx] };
  },

  // 5. CALENDAR EVENTS CRUD
  async getEvents() {
    await delay();
    return { success: true, events: getCollection('events') };
  },

  async createEvent(eventData) {
    await delay();
    const events = getCollection('events');
    const newEv = {
      ...eventData,
      id: 'ev_' + Math.random().toString(36).substr(2, 9)
    };
    events.push(newEv);
    saveCollection('events', events);
    return { success: true, event: newEv };
  },

  async updateEvent(id, eventData) {
    await delay();
    const events = getCollection('events');
    const idx = events.findIndex(e => e.id === id);
    if (idx === -1) throw new Error('Event not found');
    events[idx] = { ...events[idx], ...eventData };
    saveCollection('events', events);
    return { success: true, event: events[idx] };
  },

  async deleteEvent(id) {
    await delay();
    let events = getCollection('events');
    events = events.filter(e => e.id !== id);
    saveCollection('events', events);
    return { success: true };
  },

  // 6. ANALYTICS (REAL-TIME COMPILER)
  async getStats() {
    await delay();
    const projects = getCollection('projects');
    const tasks = getCollection('tasks');
    const users = getCollection('users');

    const todayStr = new Date().toISOString().split('T')[0];

    const activeProjects = projects.filter(p => p.status !== 'Completed').length;
    const completedProjects = projects.filter(p => p.status === 'Completed').length;
    const pendingTasks = tasks.filter(t => t.status !== 'Completed').length;
    const overdueTasks = tasks.filter(t => t.status !== 'Completed' && t.dueDate && t.dueDate < todayStr).length;

    // Monthly completed count
    const monthlyProjectProgress = [
      { month: 'May', completed: projects.filter(p => p.status === 'Completed' && p.endDate && p.endDate.includes('-05-')).length },
      { month: 'Jun', completed: projects.filter(p => p.status === 'Completed' && p.endDate && p.endDate.includes('-06-')).length },
      { month: 'Jul', completed: projects.filter(p => p.status === 'Completed' && p.endDate && p.endDate.includes('-07-')).length }
    ];

    const tasksByStatus = {
      todo: tasks.filter(t => t.status === 'To Do').length,
      inprogress: tasks.filter(t => t.status === 'In Progress').length,
      review: tasks.filter(t => t.status === 'Review').length,
      completed: tasks.filter(t => t.status === 'Completed').length
    };

    const projectsByStatus = {
      planning: projects.filter(p => p.status === 'Planning').length,
      inprogress: projects.filter(p => p.status === 'In Progress').length,
      testing: projects.filter(p => p.status === 'Testing').length,
      completed: projects.filter(p => p.status === 'Completed').length,
      onhold: projects.filter(p => p.status === 'On Hold').length
    };

    const tasksByPriority = {
      low: tasks.filter(t => t.priority === 'low').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      high: tasks.filter(t => t.priority === 'high').length,
      critical: tasks.filter(t => t.priority === 'critical').length
    };

    // User productivity
    const userProductivity = users.map(u => {
      const uTasks = tasks.filter(t => t.assigneeId === u.id);
      return {
        name: u.name,
        completed: uTasks.filter(t => t.status === 'Completed').length,
        total: uTasks.length
      };
    });

    // Weekly trend (last 7 days completed tasks)
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyCompletedTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      weeklyCompletedTrend.push({
        day: days[d.getDay()],
        count: tasks.filter(t => t.status === 'Completed' && t.updatedAt && t.updatedAt.startsWith(dStr)).length
      });
    }

    return {
      success: true,
      stats: {
        activeProjects,
        completedProjects,
        pendingTasks,
        overdueTasks,
        monthlyProjectProgress,
        tasksByStatus,
        projectsByStatus,
        tasksByPriority,
        userProductivity,
        weeklyCompletedTrend
      }
    };
  }
};

// Project completion calculator helper
function recalculateProjectProgress(projectId) {
  const projects = getCollection('projects');
  const tasks = getCollection('tasks');
  const idx = projects.findIndex(p => p.id === projectId);
  if (idx === -1) return;

  const projTasks = tasks.filter(t => t.projectId === projectId);
  if (projTasks.length === 0) {
    projects[idx].progress = 0;
  } else {
    const completed = projTasks.filter(t => t.status === 'Completed').length;
    projects[idx].progress = Math.round((completed / projTasks.length) * 100);
  }

  // Update status based on completion
  if (projects[idx].progress === 100) {
    projects[idx].status = 'Completed';
  } else if (projects[idx].progress > 0 && projects[idx].status === 'Planning') {
    projects[idx].status = 'In Progress';
  }

  saveCollection('projects', projects);
}
