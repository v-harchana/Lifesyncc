// ================= STATE & DATA STRUCTURES =================
let accounts = JSON.parse(localStorage.getItem('lifesync_accounts')) || {};
let currentUserEmail = localStorage.getItem('lifesync_current_user') || null;
let activeView = 'home';
let expenseChart = null;

// Initial state template for new users
const createEmptyUserState = (name, email) => ({
  profile: {
    name: name,
    email: email,
    avatar: name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
    dailyWaterGoal: 2500,
    dailyStudyGoal: 4,
    weeklyWorkoutGoal: 4,
    signupDate: new Date().toISOString().split('T')[0]
  },
  tasks: [],
  studyLogs: [],
  fitnessLogs: {
    weight: [],
    workouts: [],
    waterIntake: {
      date: new Date().toISOString().split('T')[0],
      amount: 0
    }
  },
  expenses: [],
  goals: []
});

// Mock data for the guest account to make it look full and professional
const getGuestMockData = () => {
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const twoDaysAgoStr = new Date(Date.now() - 172800000).toISOString().split('T')[0];

  return {
    profile: {
      name: "John Doe",
      email: "guest@lifesync.com",
      avatar: "JD",
      dailyWaterGoal: 2500,
      dailyStudyGoal: 4,
      weeklyWorkoutGoal: 4,
      signupDate: twoDaysAgoStr
    },
    tasks: [
      { id: "t1", text: "Complete LifeSync code implementation", category: "Work", deadline: todayStr, completed: true },
      { id: "t2", text: "Design presentation slide deck", category: "Work", deadline: todayStr, completed: false },
      { id: "t3", text: "Study Machine Learning basics", category: "Study", deadline: todayStr, completed: false },
      { id: "t4", text: "Buy groceries for dinner", category: "Personal", deadline: todayStr, completed: true },
      { id: "t5", text: "Yoga session for flexibility", category: "Fitness", deadline: yesterdayStr, completed: true }
    ],
    studyLogs: [
      { id: "s1", subject: "JavaScript OOP & Web APIs", hours: 2.5, date: todayStr },
      { id: "s2", subject: "CSS Grid & Flexbox layouts", hours: 1.5, date: todayStr },
      { id: "s3", subject: "Introduction to Databases", hours: 2.0, date: yesterdayStr }
    ],
    fitnessLogs: {
      weight: [
        { id: "w1", value: 72.5, date: twoDaysAgoStr },
        { id: "w2", value: 72.2, date: yesterdayStr },
        { id: "w3", value: 71.8, date: todayStr }
      ],
      workouts: [
        { id: "wk1", type: "Morning 5K Jogging", duration: 35, date: todayStr },
        { id: "wk2", type: "Full Body Strength Training", duration: 50, date: yesterdayStr }
      ],
      waterIntake: {
        date: todayStr,
        amount: 1750
      }
    },
    expenses: [
      { id: "e1", description: "Organic vegetables & eggs", amount: 24.50, category: "Food", date: todayStr },
      { id: "e2", description: "Monthly commute metro ticket", amount: 45.00, category: "Transport", date: todayStr },
      { id: "e3", description: "Online course subscription", amount: 15.00, category: "Education", date: yesterdayStr },
      { id: "e4", description: "Cinema ticket with popcorn", amount: 18.50, category: "Entertainment", date: yesterdayStr }
    ],
    goals: [
      { id: "g1", title: "Read 12 books this year", category: "Personal", current: 4, target: 12, deadline: "2026-12-31" },
      { id: "g2", title: "Maintain study logs regularly", category: "Study", current: 15, target: 30, deadline: "2026-07-31" },
      { id: "g3", title: "Achieve body weight of 68kg", category: "Fitness", current: 72, target: 68, deadline: "2026-09-30" }
    ]
  };
};

// Initializing Default Guest Account in Storage if it doesn't exist
if (!accounts["guest@lifesync.com"]) {
  accounts["guest@lifesync.com"] = {
    password: "password123", // client-side bypass password
    data: getGuestMockData()
  };
  localStorage.setItem('lifesync_accounts', JSON.stringify(accounts));
}

// Current log-in state data reference
let state = currentUserEmail && accounts[currentUserEmail] ? accounts[currentUserEmail].data : null;

// ================= SELECTORS & DOM ELEMENTS =================
const elements = {
  authContainer: document.getElementById('auth-container'),
  appContainer: document.getElementById('app-container'),
  
  loginForm: document.getElementById('login-form'),
  signupForm: document.getElementById('signup-form'),
  loginEmail: document.getElementById('login-email'),
  loginPassword: document.getElementById('login-password'),
  signupName: document.getElementById('signup-name'),
  signupEmail: document.getElementById('signup-email'),
  signupPassword: document.getElementById('signup-password'),
  toSignup: document.getElementById('to-signup'),
  toLogin: document.getElementById('to-login'),
  guestLoginBtn: document.getElementById('guest-login-btn'),
  authSubtitle: document.getElementById('auth-subtitle'),
  
  navLinks: document.querySelectorAll('.nav-link'),
  viewPanes: document.querySelectorAll('.view-pane'),
  currentViewTitle: document.getElementById('current-view-title'),
  headerDate: document.getElementById('header-date'),
  logoutBtn: document.getElementById('logout-btn'),
  
  mobileMenuToggle: document.getElementById('mobile-menu-toggle'),
  sidebar: document.querySelector('.sidebar'),
  closeSidebarBtn: document.getElementById('close-sidebar-btn'),
  
  userDisplayName: document.getElementById('user-display-name'),
  avatarDisplay: document.getElementById('avatar-display'),
  homeGreetingName: document.getElementById('home-greeting-name'),
  
  // Home widgets
  homeStudyProgress: document.getElementById('home-study-progress'),
  homeWaterProgress: document.getElementById('home-water-progress'),
  homeTaskProgress: document.getElementById('home-task-progress'),
  statStudyHours: document.getElementById('stat-study-hours'),
  targetStudyHours: document.getElementById('target-study-hours'),
  statWaterIntake: document.getElementById('stat-water-intake'),
  targetWaterIntake: document.getElementById('target-water-intake'),
  statTaskCompletion: document.getElementById('stat-task-completion'),
  statTasksLeft: document.getElementById('stat-tasks-left'),
  statExpenseValue: document.getElementById('stat-expense-value'),
  statMonthlyExpense: document.getElementById('stat-monthly-expense'),
  homeGoalsList: document.getElementById('home-goals-list'),
  
  // Dashboard widgets
  dashTasksList: document.getElementById('dash-tasks-list'),
  studyProgressCircle: document.getElementById('study-progress-circle'),
  studyCirclePercentage: document.getElementById('study-circle-percentage'),
  dashStudyHoursLogged: document.getElementById('dash-study-hours-logged'),
  dashStudyStatus: document.getElementById('dash-study-status'),
  dashWaterText: document.getElementById('dash-water-text'),
  dashWaterBar: document.getElementById('dash-water-bar'),
  dashFitnessWeight: document.getElementById('dash-fitness-weight'),
  dashFitnessBmi: document.getElementById('dash-fitness-bmi'),
  dashFitnessWorkouts: document.getElementById('dash-fitness-workouts'),
  btnWater250: document.getElementById('btn-water-250'),
  btnWater500: document.getElementById('btn-water-500'),
  
  // Tasks page
  taskAddForm: document.getElementById('task-add-form'),
  taskListItems: document.getElementById('task-list-items'),
  taskText: document.getElementById('task-text'),
  taskCategory: document.getElementById('task-category'),
  taskDeadline: document.getElementById('task-deadline'),
  taskFilterBtns: document.querySelectorAll('.filter-btn'),
  
  // Study Tracker page
  studyLogForm: document.getElementById('study-log-form'),
  studyHistoryTable: document.getElementById('study-history-table'),
  studyHistoryDailyTotal: document.getElementById('study-history-daily-total'),
  studySubject: document.getElementById('study-subject'),
  studyDuration: document.getElementById('study-duration'),
  studyDate: document.getElementById('study-date'),
  
  // Fitness page
  workoutLogForm: document.getElementById('workout-log-form'),
  workoutHistoryTable: document.getElementById('workout-history-table'),
  workoutType: document.getElementById('workout-type'),
  workoutDuration: document.getElementById('workout-duration'),
  workoutDate: document.getElementById('workout-date'),
  bmiCalcForm: document.getElementById('bmi-calc-form'),
  bmiWeight: document.getElementById('bmi-weight'),
  bmiHeight: document.getElementById('bmi-height'),
  bmiResultPanel: document.getElementById('bmi-result-panel'),
  bmiVal: document.getElementById('bmi-val'),
  bmiStatus: document.getElementById('bmi-status'),
  bmiAdvice: document.getElementById('bmi-advice'),
  weightHistoryTable: document.getElementById('weight-history-table'),
  fitnessWaterTotal: document.getElementById('fitness-water-total'),
  waterCupFill: document.getElementById('water-cup-fill'),
  btnWaterFit100: document.getElementById('btn-water-fit-100'),
  btnWaterFit250: document.getElementById('btn-water-fit-250'),
  btnWaterFit500: document.getElementById('btn-water-fit-500'),
  btnWaterFitReset: document.getElementById('btn-water-fit-reset'),
  
  // Expenses page
  expenseLogForm: document.getElementById('expense-log-form'),
  expenseHistoryTable: document.getElementById('expense-history-table'),
  expenseTotalDisplay: document.getElementById('expense-total-display'),
  expenseDesc: document.getElementById('expense-desc'),
  expenseAmount: document.getElementById('expense-amount'),
  expenseCategory: document.getElementById('expense-category'),
  expenseDate: document.getElementById('expense-date'),
  
  // Goals page
  goalAddForm: document.getElementById('goal-add-form'),
  goalsCardItems: document.getElementById('goals-card-items'),
  goalTitle: document.getElementById('goal-title'),
  goalCategory: document.getElementById('goal-category'),
  goalCurrent: document.getElementById('goal-current'),
  goalTarget: document.getElementById('goal-target'),
  goalDeadline: document.getElementById('goal-deadline'),
  
  // Profile page
  profileSettingsForm: document.getElementById('profile-settings-form'),
  profileNameTitle: document.getElementById('profile-name-title'),
  profileEmailTitle: document.getElementById('profile-email-title'),
  profileAvatarLarge: document.getElementById('profile-avatar-large'),
  profileTotalDays: document.getElementById('profile-total-days'),
  profileName: document.getElementById('profile-name'),
  profileEmail: document.getElementById('profile-email'),
  profileWaterTarget: document.getElementById('profile-water-target'),
  profileStudyTarget: document.getElementById('profile-study-target'),
  profileWorkoutTarget: document.getElementById('profile-workout-target'),
  
  // Edit Modal
  editModal: document.getElementById('edit-modal'),
  modalCloseBtn: document.getElementById('modal-close-btn'),
  modalEditForm: document.getElementById('modal-edit-form'),
  modalFieldsContainer: document.getElementById('modal-fields-container'),
  modalTitle: document.getElementById('modal-title')
};

// Global task filters
let currentTaskFilter = 'all';

// ================= STORAGE SYNC HANDLER =================
function saveStateToStorage() {
  if (currentUserEmail && state) {
    accounts[currentUserEmail].data = state;
    localStorage.setItem('lifesync_accounts', JSON.stringify(accounts));
  }
}

// ================= DATE FORMAT UTILS =================
function getFormattedDate() {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date().toLocaleDateString('en-US', options);
}

// Set initial date in header
elements.headerDate.textContent = getFormattedDate();

// Set form default dates to today
const setFormDatesToToday = () => {
  const todayISO = new Date().toISOString().split('T')[0];
  if (elements.studyDate) elements.studyDate.value = todayISO;
  if (elements.workoutDate) elements.workoutDate.value = todayISO;
  if (elements.expenseDate) elements.expenseDate.value = todayISO;
  if (elements.goalDeadline) elements.goalDeadline.value = todayISO;
  if (elements.taskDeadline) elements.taskDeadline.value = todayISO;
};

// ================= CLIENT-SIDE AUTH SYSTEM =================
elements.toSignup.addEventListener('click', (e) => {
  e.preventDefault();
  elements.loginForm.classList.add('hidden');
  elements.signupForm.classList.remove('hidden');
  elements.authSubtitle.textContent = "Create an account to start tracking";
});

elements.toLogin.addEventListener('click', (e) => {
  e.preventDefault();
  elements.signupForm.classList.add('hidden');
  elements.loginForm.classList.remove('hidden');
  elements.authSubtitle.textContent = "Log in to view your dashboard";
});

// Login Handler
elements.loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = elements.loginEmail.value.trim().toLowerCase();
  const password = elements.loginPassword.value;
  
  if (accounts[email] && accounts[email].password === password) {
    authenticateUser(email);
  } else {
    alert("Invalid email address or password.");
  }
});

// Signup Handler
elements.signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = elements.signupName.value.trim();
  const email = elements.signupEmail.value.trim().toLowerCase();
  const password = elements.signupPassword.value;
  
  if (accounts[email]) {
    alert("An account with this email address already exists.");
    return;
  }
  
  accounts[email] = {
    password: password,
    data: createEmptyUserState(name, email)
  };
  localStorage.setItem('lifesync_accounts', JSON.stringify(accounts));
  
  alert("Account created successfully! Logging you in...");
  authenticateUser(email);
});

// Guest Login Handler
elements.guestLoginBtn.addEventListener('click', () => {
  authenticateUser("guest@lifesync.com");
});

function authenticateUser(email) {
  currentUserEmail = email;
  localStorage.setItem('lifesync_current_user', email);
  state = accounts[email].data;
  
  // Verify water intake date, reset if it's a new day
  checkAndResetDailyWater();
  
  elements.authContainer.classList.add('hidden');
  elements.appContainer.classList.remove('hidden');
  
  // Clear forms
  elements.loginEmail.value = '';
  elements.loginPassword.value = '';
  elements.signupName.value = '';
  elements.signupEmail.value = '';
  elements.signupPassword.value = '';
  
  initApp();
}

// Check if water needs to be reset for today
function checkAndResetDailyWater() {
  if (!state) return;
  const today = new Date().toISOString().split('T')[0];
  if (!state.fitnessLogs.waterIntake || state.fitnessLogs.waterIntake.date !== today) {
    state.fitnessLogs.waterIntake = {
      date: today,
      amount: 0
    };
    saveStateToStorage();
  }
}

// Logout handler
elements.logoutBtn.addEventListener('click', () => {
  if (confirm("Are you sure you want to log out?")) {
    currentUserEmail = null;
    state = null;
    localStorage.removeItem('lifesync_current_user');
    
    // Destroy chart
    if (expenseChart) {
      expenseChart.destroy();
      expenseChart = null;
    }
    
    elements.appContainer.classList.add('hidden');
    elements.authContainer.classList.remove('hidden');
    elements.loginForm.classList.remove('hidden');
    elements.signupForm.classList.add('hidden');
    elements.authSubtitle.textContent = "Log in to view your dashboard";
  }
});


// ================= SPA VIEWS ROTATOR =================
elements.navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.getAttribute('data-target');
    switchView(target);
    
    // Close sidebar on mobile
    elements.sidebar.classList.remove('open');
  });
});

// Clickable internal links
document.addEventListener('click', (e) => {
  const link = e.target.closest('.view-link');
  if (link) {
    e.preventDefault();
    const target = link.getAttribute('data-link');
    switchView(target);
  }
});

function switchView(viewName) {
  activeView = viewName;
  
  // Update sidebar active link state
  elements.navLinks.forEach(link => {
    if (link.getAttribute('data-target') === viewName) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
  
  // Show active view section, hide others
  elements.viewPanes.forEach(pane => {
    if (pane.id === `view-${viewName}`) {
      pane.classList.add('active');
    } else {
      pane.classList.remove('active');
    }
  });
  
  // Update header title
  const titles = {
    'home': 'Home Dashboard',
    'dashboard': 'Central Life Hub',
    'tasks': 'Task Management',
    'study': 'Study Log Tracker',
    'fitness': 'Fitness & Health Metrics',
    'expenses': 'Financial Ledger',
    'goals': 'Long Term Objectives',
    'profile': 'Account Profiles & Settings'
  };
  elements.currentViewTitle.textContent = titles[viewName] || 'LifeSync';
  
  // Render updates specific to this view
  renderView(viewName);
  
  // Trigger Lucide to render icons
  lucide.createIcons();
}

// Mobile sidebar controls
elements.mobileMenuToggle.addEventListener('click', () => {
  elements.sidebar.classList.add('open');
});

elements.closeSidebarBtn.addEventListener('click', () => {
  elements.sidebar.classList.remove('open');
});


// ================= MAIN INITIALIZATION =================
function initApp() {
  if (!state) return;
  
  // Load UI details
  elements.userDisplayName.textContent = state.profile.name;
  elements.avatarDisplay.textContent = state.profile.avatar;
  elements.homeGreetingName.textContent = state.profile.name;
  
  setFormDatesToToday();
  switchView('home');
}

// Check auto logon
if (currentUserEmail && accounts[currentUserEmail]) {
  state = accounts[currentUserEmail].data;
  checkAndResetDailyWater();
  elements.authContainer.classList.add('hidden');
  elements.appContainer.classList.remove('hidden');
  initApp();
} else {
  elements.authContainer.classList.remove('hidden');
  elements.appContainer.classList.add('hidden');
  lucide.createIcons();
}


// ================= RENDER ENGINE FOR ALL VIEWS =================
function renderView(viewName) {
  if (!state) return;
  
  // Always update dates/resets on access
  checkAndResetDailyWater();
  
  switch(viewName) {
    case 'home':
      renderHomePage();
      break;
    case 'dashboard':
      renderDashboardPage();
      break;
    case 'tasks':
      renderTasksPage();
      break;
    case 'study':
      renderStudyPage();
      break;
    case 'fitness':
      renderFitnessPage();
      break;
    case 'expenses':
      renderExpensesPage();
      break;
    case 'goals':
      renderGoalsPage();
      break;
    case 'profile':
      renderProfilePage();
      break;
  }
}

// ================= VIEW RENDERING LOGIC =================

// --- 1. HOME VIEW ---
function renderHomePage() {
  // Greeting name
  elements.homeGreetingName.textContent = state.profile.name;

  // Study total today
  const today = new Date().toISOString().split('T')[0];
  const todayStudyHours = state.studyLogs
    .filter(log => log.date === today)
    .reduce((sum, log) => sum + parseFloat(log.hours), 0);
  
  elements.homeStudyProgress.textContent = `${todayStudyHours.toFixed(1)} hrs`;
  elements.statStudyHours.textContent = `${todayStudyHours.toFixed(1)} hrs`;
  elements.targetStudyHours.textContent = state.profile.dailyStudyGoal;

  // Water today
  const todayWater = state.fitnessLogs.waterIntake.amount;
  elements.homeWaterProgress.textContent = `${todayWater} ml`;
  elements.statWaterIntake.textContent = `${todayWater} ml`;
  elements.targetWaterIntake.textContent = state.profile.dailyWaterGoal;

  // Tasks completion
  const todayTasks = state.tasks.filter(t => t.deadline === today || !t.deadline);
  const completedTodayTasks = todayTasks.filter(t => t.completed);
  const totalTasksCount = state.tasks.length;
  const completedTasksCount = state.tasks.filter(t => t.completed).length;
  const pendingTasksCount = totalTasksCount - completedTasksCount;
  
  elements.homeTaskProgress.textContent = `${completedTasksCount}/${totalTasksCount}`;
  elements.statTasksLeft.textContent = pendingTasksCount;
  
  const completionPercentage = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;
  elements.statTaskCompletion.textContent = `${completionPercentage}%`;

  // Expense statistics
  const todayExpenses = state.expenses
    .filter(e => e.date === today)
    .reduce((sum, e) => sum + parseFloat(e.amount), 0);
  elements.statExpenseValue.textContent = `$${todayExpenses.toFixed(2)}`;

  // Monthly expenses
  const currentMonthStr = today.substring(0, 7); // YYYY-MM
  const monthlyExpenses = state.expenses
    .filter(e => e.date.startsWith(currentMonthStr))
    .reduce((sum, e) => sum + parseFloat(e.amount), 0);
  elements.statMonthlyExpense.textContent = `$${monthlyExpenses.toFixed(2)}`;

  // Active Goals display
  const activeGoals = state.goals.slice(0, 3); // top 3 goals
  if (activeGoals.length === 0) {
    elements.homeGoalsList.innerHTML = `<p class="placeholder-text">No active goals yet. Go to Goals to set one!</p>`;
  } else {
    elements.homeGoalsList.innerHTML = activeGoals.map(goal => {
      const percentage = Math.min(100, Math.round((goal.current / goal.target) * 100));
      return `
        <div class="goal-item-mini mt-15">
          <div class="goal-item-mini-header" style="display:flex; justify-content:space-between; font-size:12px; font-weight:500; margin-bottom:4px;">
            <span>${goal.title}</span>
            <span>${goal.current}/${goal.target} (${percentage}%)</span>
          </div>
          <div class="progress-bar-container" style="margin-bottom:0;">
            <div class="progress-bar" style="width: ${percentage}%; background: linear-gradient(to right, var(--accent-purple), var(--accent-blue));"></div>
          </div>
        </div>
      `;
    }).join('');
  }
}

// --- 2. DASHBOARD VIEW ---
function renderDashboardPage() {
  // Render Today's Tasks
  const today = new Date().toISOString().split('T')[0];
  const todayTasks = state.tasks.filter(t => t.deadline === today || !t.deadline).slice(0, 4); // Limit to 4
  
  if (todayTasks.length === 0) {
    elements.dashTasksList.innerHTML = `<p class="placeholder-text">No tasks due today!</p>`;
  } else {
    elements.dashTasksList.innerHTML = todayTasks.map(task => `
      <div class="widget-task-item">
        <div class="widget-task-left">
          <div class="checkbox-custom ${task.completed ? 'checked' : ''}" onclick="toggleTaskState('${task.id}')">
            ${task.completed ? '<i data-lucide="check"></i>' : ''}
          </div>
          <span class="${task.completed ? 'completed' : ''}">${task.text}</span>
        </div>
        <span class="widget-task-category category-tag ${task.category.toLowerCase()}">${task.category}</span>
      </div>
    `).join('');
  }

  // Study Radial Circle Progress
  const todayStudyHours = state.studyLogs
    .filter(log => log.date === today)
    .reduce((sum, log) => sum + parseFloat(log.hours), 0);
  
  elements.dashStudyHoursLogged.textContent = `${todayStudyHours.toFixed(1)} hrs`;
  
  const studyGoal = state.profile.dailyStudyGoal;
  const studyPercentage = Math.min(100, Math.round((todayStudyHours / studyGoal) * 100));
  
  // Set Conic Gradient CSS
  elements.studyProgressCircle.style.background = `conic-gradient(var(--accent-blue) ${studyPercentage}%, rgba(255, 255, 255, 0.05) ${studyPercentage}%)`;
  elements.studyCirclePercentage.textContent = `${studyPercentage}%`;

  let studyStatus = "Not started yet";
  if (studyPercentage >= 100) studyStatus = "Target completed! 🎉";
  else if (studyPercentage >= 50) studyStatus = "Over halfway there!";
  else if (studyPercentage > 0) studyStatus = "Logging progress...";
  elements.dashStudyStatus.textContent = studyStatus;

  // Water widget
  const waterAmt = state.fitnessLogs.waterIntake.amount;
  const waterGoal = state.profile.dailyWaterGoal;
  const waterPercent = Math.min(100, Math.round((waterAmt / waterGoal) * 100));
  elements.dashWaterText.textContent = `${waterAmt} / ${waterGoal} ml`;
  elements.dashWaterBar.style.width = `${waterPercent}%`;

  // Fitness widgets
  const weights = state.fitnessLogs.weight;
  if (weights.length > 0) {
    const latestWeight = weights[weights.length - 1].value;
    elements.dashFitnessWeight.textContent = `${latestWeight} kg`;
    
    // Compute BMI if height is in profile
    // Standard mock user height is 175cm if not specified
    const height = 175; // Average default
    const heightInMeters = height / 100;
    const bmiVal = (latestWeight / (heightInMeters * heightInMeters)).toFixed(1);
    elements.dashFitnessBmi.textContent = getBmiCategoryLabel(parseFloat(bmiVal));
  } else {
    elements.dashFitnessWeight.textContent = '-- kg';
    elements.dashFitnessBmi.textContent = '--';
  }

  // Workouts logged in the last 7 days
  const sevenDaysAgo = Date.now() - (7 * 86400000);
  const recentWorkouts = state.fitnessLogs.workouts.filter(w => new Date(w.date).getTime() >= sevenDaysAgo);
  elements.dashFitnessWorkouts.textContent = recentWorkouts.length;

  // Expense distribution chart (Chart.js)
  renderExpenseDistributionChart();
}

// Chart.js renderer
function renderExpenseDistributionChart() {
  const currentMonthStr = new Date().toISOString().split('T')[0].substring(0, 7);
  const monthlyExpenses = state.expenses.filter(e => e.date.startsWith(currentMonthStr));
  
  // Aggregate by category
  const categories = ['Food', 'Transport', 'Entertainment', 'Rent/Bills', 'Education', 'Others'];
  const dataMap = {};
  categories.forEach(c => dataMap[c] = 0);
  
  monthlyExpenses.forEach(e => {
    if (dataMap[e.category] !== undefined) {
      dataMap[e.category] += parseFloat(e.amount);
    } else {
      dataMap['Others'] += parseFloat(e.amount);
    }
  });

  const chartData = categories.map(c => dataMap[c]);
  const hasData = chartData.some(val => val > 0);

  // If there's chart data, render chart, otherwise put a placeholder
  const ctx = document.getElementById('expenseSummaryChart');
  if (!ctx) return;

  if (expenseChart) {
    expenseChart.destroy();
  }

  if (!hasData) {
    // Draw placeholder on canvas or let Chart.js draw empty
    expenseChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['No Data Logged This Month'],
        datasets: [{
          data: [1],
          backgroundColor: ['rgba(255, 255, 255, 0.05)'],
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.08)'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: '#94a3b8', font: { family: 'Poppins', size: 10 } } }
        }
      }
    });
  } else {
    expenseChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: categories,
        datasets: [{
          data: chartData,
          backgroundColor: [
            '#ef4444', // Food
            '#fb923c', // Transport
            '#c084fc', // Entertainment
            '#38bdf8', // Rent
            '#a7f3d0', // Education
            '#94a3b8'  // Others
          ],
          borderWidth: 1,
          borderColor: 'rgba(9, 11, 17, 0.5)'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#94a3b8',
              font: { family: 'Poppins', size: 10 }
            }
          }
        }
      }
    });
  }
}

// Quick add water buttons
elements.btnWater250.onclick = () => quickAddWater(250);
elements.btnWater500.onclick = () => quickAddWater(500);

function quickAddWater(amount) {
  state.fitnessLogs.waterIntake.amount += amount;
  saveStateToStorage();
  
  // Re-render whichever view is active
  renderView(activeView);
}

function resetWaterIntake() {
  state.fitnessLogs.waterIntake.amount = 0;
  saveStateToStorage();
  renderView(activeView);
}


// --- 3. TASKS VIEW ---
function renderTasksPage() {
  let filteredTasks = [...state.tasks];
  if (currentTaskFilter === 'active') {
    filteredTasks = filteredTasks.filter(t => !t.completed);
  } else if (currentTaskFilter === 'completed') {
    filteredTasks = filteredTasks.filter(t => t.completed);
  }
  
  // Sort tasks: uncompleted first, then by deadline
  filteredTasks.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;
    return new Date(a.deadline) - new Date(b.deadline);
  });

  if (filteredTasks.length === 0) {
    elements.taskListItems.innerHTML = `<p class="placeholder-text">No tasks found matching filter.</p>`;
  } else {
    elements.taskListItems.innerHTML = filteredTasks.map(task => {
      let isOverdue = false;
      const today = new Date().toISOString().split('T')[0];
      if (task.deadline && task.deadline < today && !task.completed) {
        isOverdue = true;
      }
      
      return `
        <li class="task-item">
          <div class="task-left">
            <div class="checkbox-custom ${task.completed ? 'checked' : ''}" onclick="toggleTaskState('${task.id}')">
              ${task.completed ? '<i data-lucide="check"></i>' : ''}
            </div>
            <span class="task-text-span ${task.completed ? 'completed' : ''}">${task.text}</span>
          </div>
          <div class="task-meta-pills">
            <span class="category-tag ${task.category.toLowerCase()}">${task.category}</span>
            ${task.deadline ? `<span class="deadline-tag ${isOverdue ? 'overdue' : ''}"><i data-lucide="calendar"></i> ${task.deadline}</span>` : ''}
            <span class="btn-action-edit" onclick="openEditModal('task', '${task.id}')">Edit</span>
            <span class="btn-action-delete" onclick="deleteEntry('task', '${task.id}')">Delete</span>
          </div>
        </li>
      `;
    }).join('');
  }
}

// Add task form submission
elements.taskAddForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const newTask = {
    id: 't_' + Date.now(),
    text: elements.taskText.value.trim(),
    category: elements.taskCategory.value,
    deadline: elements.taskDeadline.value || null,
    completed: false
  };
  
  state.tasks.push(newTask);
  saveStateToStorage();
  
  // reset inputs
  elements.taskText.value = '';
  setFormDatesToToday();
  
  renderTasksPage();
  lucide.createIcons();
});

// Toggle task status
window.toggleTaskState = function(taskId) {
  const index = state.tasks.findIndex(t => t.id === taskId);
  if (index !== -1) {
    state.tasks[index].completed = !state.tasks[index].completed;
    saveStateToStorage();
    renderView(activeView);
  }
};

// Task filter tabs
elements.taskFilterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    elements.taskFilterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentTaskFilter = btn.getAttribute('data-filter');
    renderTasksPage();
    lucide.createIcons();
  });
});


// --- 4. STUDY TRACKER VIEW ---
function renderStudyPage() {
  const today = new Date().toISOString().split('T')[0];
  const todayStudyHours = state.studyLogs
    .filter(log => log.date === today)
    .reduce((sum, log) => sum + parseFloat(log.hours), 0);
  
  elements.studyHistoryDailyTotal.textContent = `${todayStudyHours.toFixed(1)} hrs`;

  // Sort logs by date descending
  const sortedLogs = [...state.studyLogs].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (sortedLogs.length === 0) {
    elements.studyHistoryTable.innerHTML = `<tr><td colspan="4" class="text-center" style="color:var(--text-muted); padding: 20px 0;">No study sessions logged yet. Log your first session!</td></tr>`;
  } else {
    elements.studyHistoryTable.innerHTML = sortedLogs.map(log => `
      <tr>
        <td><strong>${log.subject}</strong></td>
        <td>${log.hours} hrs</td>
        <td>${log.date}</td>
        <td>
          <span class="btn-action-edit" onclick="openEditModal('study', '${log.id}')">Edit</span>
          <span class="btn-action-delete" onclick="deleteEntry('study', '${log.id}')">Delete</span>
        </td>
      </tr>
    `).join('');
  }
}

// Add study session log
elements.studyLogForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const newLog = {
    id: 's_' + Date.now(),
    subject: elements.studySubject.value.trim(),
    hours: parseFloat(elements.studyDuration.value),
    date: elements.studyDate.value
  };

  state.studyLogs.push(newLog);
  saveStateToStorage();

  // reset inputs
  elements.studySubject.value = '';
  elements.studyDuration.value = '';
  setFormDatesToToday();

  renderStudyPage();
});


// --- 5. FITNESS TRACKER VIEW ---
function renderFitnessPage() {
  // 5.1 Workout history list
  const sortedWorkouts = [...state.fitnessLogs.workouts].sort((a, b) => new Date(b.date) - new Date(a.date));
  if (sortedWorkouts.length === 0) {
    elements.workoutHistoryTable.innerHTML = `<tr><td colspan="4" class="text-center" style="color:var(--text-muted); padding: 15px 0;">No workouts logged yet.</td></tr>`;
  } else {
    elements.workoutHistoryTable.innerHTML = sortedWorkouts.map(w => `
      <tr>
        <td><strong>${w.type}</strong></td>
        <td>${w.duration} mins</td>
        <td>${w.date}</td>
        <td>
          <span class="btn-action-edit" onclick="openEditModal('workout', '${w.id}')">Edit</span>
          <span class="btn-action-delete" onclick="deleteEntry('workout', '${w.id}')">Delete</span>
        </td>
      </tr>
    `).join('');
  }

  // 5.2 Weight log history list
  const sortedWeights = [...state.fitnessLogs.weight].sort((a, b) => new Date(b.date) - new Date(a.date));
  if (sortedWeights.length === 0) {
    elements.weightHistoryTable.innerHTML = `<tr><td colspan="3" class="text-center" style="color:var(--text-muted); padding: 15px 0;">No weight logs found.</td></tr>`;
  } else {
    elements.weightHistoryTable.innerHTML = sortedWeights.map(wt => `
      <tr>
        <td><strong>${wt.value} kg</strong></td>
        <td>${wt.date}</td>
        <td>
          <span class="btn-action-edit" onclick="openEditModal('weight', '${wt.id}')">Edit</span>
          <span class="btn-action-delete" onclick="deleteEntry('weight', '${wt.id}')">Delete</span>
        </td>
      </tr>
    `).join('');
  }

  // 5.3 BMI display updates
  if (state.fitnessLogs.weight.length > 0) {
    const latestWeight = state.fitnessLogs.weight[state.fitnessLogs.weight.length - 1].value;
    elements.bmiWeight.value = latestWeight;
    // Set default height input value
    if (!elements.bmiHeight.value) {
      elements.bmiHeight.value = 175; // standard average default
    }
    calculateBmiAndUpdatePanel(latestWeight, parseFloat(elements.bmiHeight.value));
  } else {
    elements.bmiResultPanel.classList.add('hidden');
  }

  // 5.4 Water progress visual updates
  const waterAmt = state.fitnessLogs.waterIntake.amount;
  const waterGoal = state.profile.dailyWaterGoal;
  const waterPercent = Math.min(100, Math.round((waterAmt / waterGoal) * 100));
  elements.fitnessWaterTotal.textContent = `${waterAmt} / ${waterGoal} ml`;
  elements.waterCupFill.style.height = `${waterPercent}%`;
}

// Workout Log Form
elements.workoutLogForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const newWorkout = {
    id: 'wk_' + Date.now(),
    type: elements.workoutType.value.trim(),
    duration: parseInt(elements.workoutDuration.value),
    date: elements.workoutDate.value
  };

  state.fitnessLogs.workouts.push(newWorkout);
  saveStateToStorage();

  // reset inputs
  elements.workoutType.value = '';
  elements.workoutDuration.value = '';
  setFormDatesToToday();

  renderFitnessPage();
});

// BMI / Weight Calculator form
elements.bmiCalcForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const weightVal = parseFloat(elements.bmiWeight.value);
  const heightVal = parseFloat(elements.bmiHeight.value);
  const today = new Date().toISOString().split('T')[0];
  
  // Log weight to weights history array
  const newWeightLog = {
    id: 'w_' + Date.now(),
    value: weightVal,
    date: today
  };
  
  state.fitnessLogs.weight.push(newWeightLog);
  saveStateToStorage();
  
  calculateBmiAndUpdatePanel(weightVal, heightVal);
  renderFitnessPage();
});

// Water quick actions (fitness tracker tab)
elements.btnWaterFit100.onclick = () => quickAddWater(100);
elements.btnWaterFit250.onclick = () => quickAddWater(250);
elements.btnWaterFit500.onclick = () => quickAddWater(500);
elements.btnWaterFitReset.onclick = () => resetWaterIntake();

function calculateBmiAndUpdatePanel(weight, heightCm) {
  const heightM = heightCm / 100;
  const bmi = weight / (heightM * heightM);
  const bmiFixed = bmi.toFixed(1);
  
  elements.bmiVal.textContent = bmiFixed;
  elements.bmiStatus.textContent = getBmiCategoryLabel(bmi);
  elements.bmiAdvice.textContent = getBmiAdviceText(bmi);
  
  elements.bmiResultPanel.classList.remove('hidden');
}

function getBmiCategoryLabel(bmi) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25.0) return "Normal Weight";
  if (bmi < 30.0) return "Overweight";
  return "Obese";
}

function getBmiAdviceText(bmi) {
  if (bmi < 18.5) return "You are underweight. Consider speaking to a healthcare provider about dietary advice.";
  if (bmi < 25.0) return "Great job! Your body mass index is in the healthy/normal weight range.";
  if (bmi < 30.0) return "You are slightly overweight. Regular exercises and a balanced calorie diet can help.";
  return "You are in the obese range. We recommend speaking to a medical practitioner to design a safe health plan.";
}


// --- 6. EXPENSE TRACKER VIEW ---
function renderExpensesPage() {
  const sortedExpenses = [...state.expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
  const totalExpense = state.expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
  elements.expenseTotalDisplay.textContent = `$${totalExpense.toFixed(2)}`;

  if (sortedExpenses.length === 0) {
    elements.expenseHistoryTable.innerHTML = `<tr><td colspan="5" class="text-center" style="color:var(--text-muted); padding: 20px 0;">No expense records logged yet.</td></tr>`;
  } else {
    elements.expenseHistoryTable.innerHTML = sortedExpenses.map(e => `
      <tr>
        <td><strong>${e.description}</strong></td>
        <td>$${parseFloat(e.amount).toFixed(2)}</td>
        <td><span class="category-tag ${e.category.toLowerCase()}">${e.category}</span></td>
        <td>${e.date}</td>
        <td>
          <span class="btn-action-edit" onclick="openEditModal('expense', '${e.id}')">Edit</span>
          <span class="btn-action-delete" onclick="deleteEntry('expense', '${e.id}')">Delete</span>
        </td>
      </tr>
    `).join('');
  }
}

elements.expenseLogForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const newExpense = {
    id: 'e_' + Date.now(),
    description: elements.expenseDesc.value.trim(),
    amount: parseFloat(elements.expenseAmount.value),
    category: elements.expenseCategory.value,
    date: elements.expenseDate.value
  };

  state.expenses.push(newExpense);
  saveStateToStorage();

  // reset inputs
  elements.expenseDesc.value = '';
  elements.expenseAmount.value = '';
  setFormDatesToToday();

  renderExpensesPage();
});


// --- 7. GOALS VIEW ---
function renderGoalsPage() {
  if (state.goals.length === 0) {
    elements.goalsCardItems.innerHTML = `<p class="placeholder-text">No active goals yet. Add your first goal using the panel!</p>`;
  } else {
    elements.goalsCardItems.innerHTML = state.goals.map(goal => {
      const percentage = Math.min(100, Math.round((goal.current / goal.target) * 100));
      return `
        <div class="goal-card">
          <div class="goal-card-header">
            <h4>${goal.title}</h4>
            <span class="category-tag ${goal.category.toLowerCase()}">${goal.category}</span>
          </div>
          <div class="goal-card-meta">
            <span>Progress: ${goal.current} / ${goal.target}</span>
            <span>Target Date: ${goal.deadline}</span>
          </div>
          <div class="progress-bar-container mt-15">
            <div class="progress-bar" style="width: ${percentage}%; background: linear-gradient(to right, var(--accent-purple), var(--accent-blue));"></div>
          </div>
          <div class="goal-card-actions">
            <button class="btn btn-sm btn-cyan" onclick="incrementGoalProgress('${goal.id}')">+1 Progress</button>
            <button class="btn btn-sm btn-secondary" onclick="openEditModal('goal', '${goal.id}')">Edit</button>
            <button class="btn btn-sm btn-warning" onclick="deleteEntry('goal', '${goal.id}')">Delete</button>
          </div>
        </div>
      `;
    }).join('');
  }
}

elements.goalAddForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const newGoal = {
    id: 'g_' + Date.now(),
    title: elements.goalTitle.value.trim(),
    category: elements.goalCategory.value,
    current: parseInt(elements.goalCurrent.value),
    target: parseInt(elements.goalTarget.value),
    deadline: elements.goalDeadline.value
  };

  state.goals.push(newGoal);
  saveStateToStorage();

  // reset inputs
  elements.goalTitle.value = '';
  elements.goalCurrent.value = 0;
  elements.goalTarget.value = 10;
  setFormDatesToToday();

  renderGoalsPage();
});

window.incrementGoalProgress = function(goalId) {
  const idx = state.goals.findIndex(g => g.id === goalId);
  if (idx !== -1) {
    if (state.goals[idx].current < state.goals[idx].target) {
      state.goals[idx].current++;
      saveStateToStorage();
      renderGoalsPage();
    }
  }
};


// --- 8. PROFILE VIEW ---
function renderProfilePage() {
  elements.profileNameTitle.textContent = state.profile.name;
  elements.profileEmailTitle.textContent = state.profile.email;
  elements.profileAvatarLarge.textContent = state.profile.avatar;
  
  const formattedSignup = new Date(state.profile.signupDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  elements.profileTotalDays.textContent = `Member since ${formattedSignup}`;

  // Fill profile form fields
  elements.profileName.value = state.profile.name;
  elements.profileEmail.value = state.profile.email;
  elements.profileWaterTarget.value = state.profile.dailyWaterGoal;
  elements.profileStudyTarget.value = state.profile.dailyStudyGoal;
  elements.profileWorkoutTarget.value = state.profile.weeklyWorkoutGoal;
}

elements.profileSettingsForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const newName = elements.profileName.value.trim();
  state.profile.name = newName;
  state.profile.avatar = newName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  state.profile.dailyWaterGoal = parseInt(elements.profileWaterTarget.value);
  state.profile.dailyStudyGoal = parseFloat(elements.profileStudyTarget.value);
  state.profile.weeklyWorkoutGoal = parseInt(elements.profileWorkoutTarget.value);

  saveStateToStorage();
  
  // Re-sync basic header details
  elements.userDisplayName.textContent = state.profile.name;
  elements.avatarDisplay.textContent = state.profile.avatar;
  
  alert("Profile settings saved successfully!");
  renderProfilePage();
});


// ================= GENERIC DELETE HANDLER =================
window.deleteEntry = function(type, id) {
  if (!confirm(`Are you sure you want to delete this ${type}?`)) return;

  switch(type) {
    case 'task':
      state.tasks = state.tasks.filter(t => t.id !== id);
      break;
    case 'study':
      state.studyLogs = state.studyLogs.filter(s => s.id !== id);
      break;
    case 'workout':
      state.fitnessLogs.workouts = state.fitnessLogs.workouts.filter(w => w.id !== id);
      break;
    case 'weight':
      state.fitnessLogs.weight = state.fitnessLogs.weight.filter(wt => wt.id !== id);
      break;
    case 'expense':
      state.expenses = state.expenses.filter(e => e.id !== id);
      break;
    case 'goal':
      state.goals = state.goals.filter(g => g.id !== id);
      break;
  }

  saveStateToStorage();
  renderView(activeView);
};


// ================= REUSABLE DYNAMIC EDIT FORM MODAL =================
let editingItemType = null;
let editingItemId = null;

window.openEditModal = function(type, id) {
  editingItemType = type;
  editingItemId = id;
  
  let item = null;
  let formHTML = '';

  switch(type) {
    case 'task':
      item = state.tasks.find(t => t.id === id);
      elements.modalTitle.textContent = "Edit Task";
      formHTML = `
        <div class="form-group">
          <label for="edit-task-text">Task Description</label>
          <input type="text" id="edit-task-text" required value="${escapeHtml(item.text)}">
        </div>
        <div class="form-group mt-15">
          <label for="edit-task-category">Category</label>
          <select id="edit-task-category">
            <option value="Personal" ${item.category === 'Personal' ? 'selected' : ''}>Personal</option>
            <option value="Work" ${item.category === 'Work' ? 'selected' : ''}>Work</option>
            <option value="Study" ${item.category === 'Study' ? 'selected' : ''}>Study</option>
            <option value="Fitness" ${item.category === 'Fitness' ? 'selected' : ''}>Fitness</option>
            <option value="Finance" ${item.category === 'Finance' ? 'selected' : ''}>Finance</option>
          </select>
        </div>
        <div class="form-group mt-15">
          <label for="edit-task-deadline">Due Date</label>
          <input type="date" id="edit-task-deadline" value="${item.deadline || ''}">
        </div>
      `;
      break;
      
    case 'study':
      item = state.studyLogs.find(s => s.id === id);
      elements.modalTitle.textContent = "Edit Study Session";
      formHTML = `
        <div class="form-group">
          <label for="edit-study-subject">Subject/Topic Name</label>
          <input type="text" id="edit-study-subject" required value="${escapeHtml(item.subject)}">
        </div>
        <div class="form-group mt-15">
          <label for="edit-study-duration">Hours Studied</label>
          <input type="number" step="0.1" min="0.1" max="24" id="edit-study-duration" required value="${item.hours}">
        </div>
        <div class="form-group mt-15">
          <label for="edit-study-date">Session Date</label>
          <input type="date" id="edit-study-date" required value="${item.date}">
        </div>
      `;
      break;

    case 'workout':
      item = state.fitnessLogs.workouts.find(w => w.id === id);
      elements.modalTitle.textContent = "Edit Workout Session";
      formHTML = `
        <div class="form-group">
          <label for="edit-workout-type">Activity / Workout Type</label>
          <input type="text" id="edit-workout-type" required value="${escapeHtml(item.type)}">
        </div>
        <div class="form-group mt-15">
          <label for="edit-workout-duration">Duration (Minutes)</label>
          <input type="number" min="1" id="edit-workout-duration" required value="${item.duration}">
        </div>
        <div class="form-group mt-15">
          <label for="edit-workout-date">Date</label>
          <input type="date" id="edit-workout-date" required value="${item.date}">
        </div>
      `;
      break;

    case 'weight':
      item = state.fitnessLogs.weight.find(wt => wt.id === id);
      elements.modalTitle.textContent = "Edit Weight Log";
      formHTML = `
        <div class="form-group">
          <label for="edit-weight-value">Weight (kg)</label>
          <input type="number" step="0.1" min="10" id="edit-weight-value" required value="${item.value}">
        </div>
        <div class="form-group mt-15">
          <label for="edit-weight-date">Date</label>
          <input type="date" id="edit-weight-date" required value="${item.date}">
        </div>
      `;
      break;

    case 'expense':
      item = state.expenses.find(e => e.id === id);
      elements.modalTitle.textContent = "Edit Expense Entry";
      formHTML = `
        <div class="form-group">
          <label for="edit-expense-desc">Description</label>
          <input type="text" id="edit-expense-desc" required value="${escapeHtml(item.description)}">
        </div>
        <div class="form-group mt-15">
          <label for="edit-expense-amount">Amount ($)</label>
          <input type="number" step="0.01" min="0.01" id="edit-expense-amount" required value="${item.amount}">
        </div>
        <div class="form-group mt-15">
          <label for="edit-expense-category">Category</label>
          <select id="edit-expense-category" required>
            <option value="Food" ${item.category === 'Food' ? 'selected' : ''}>Food</option>
            <option value="Transport" ${item.category === 'Transport' ? 'selected' : ''}>Transport</option>
            <option value="Entertainment" ${item.category === 'Entertainment' ? 'selected' : ''}>Entertainment</option>
            <option value="Rent/Bills" ${item.category === 'Rent/Bills' ? 'selected' : ''}>Rent & Bills</option>
            <option value="Education" ${item.category === 'Education' ? 'selected' : ''}>Education</option>
            <option value="Others" ${item.category === 'Others' ? 'selected' : ''}>Others</option>
          </select>
        </div>
        <div class="form-group mt-15">
          <label for="edit-expense-date">Expense Date</label>
          <input type="date" id="edit-expense-date" required value="${item.date}">
        </div>
      `;
      break;

    case 'goal':
      item = state.goals.find(g => g.id === id);
      elements.modalTitle.textContent = "Edit Goal Objective";
      formHTML = `
        <div class="form-group">
          <label for="edit-goal-title">Goal Description</label>
          <input type="text" id="edit-goal-title" required value="${escapeHtml(item.title)}">
        </div>
        <div class="form-group mt-15">
          <label for="edit-goal-category">Category</label>
          <select id="edit-goal-category">
            <option value="Personal" ${item.category === 'Personal' ? 'selected' : ''}>Personal Development</option>
            <option value="Study" ${item.category === 'Study' ? 'selected' : ''}>Study / Career</option>
            <option value="Fitness" ${item.category === 'Fitness' ? 'selected' : ''}>Fitness / Health</option>
            <option value="Finance" ${item.category === 'Finance' ? 'selected' : ''}>Financial Goal</option>
          </select>
        </div>
        <div class="form-group-row mt-15">
          <div class="form-group">
            <label for="edit-goal-current">Current Progress</label>
            <input type="number" min="0" id="edit-goal-current" required value="${item.current}">
          </div>
          <div class="form-group">
            <label for="edit-goal-target">Target Value</label>
            <input type="number" min="1" id="edit-goal-target" required value="${item.target}">
          </div>
        </div>
        <div class="form-group mt-15">
          <label for="edit-goal-deadline">Target Date</label>
          <input type="date" id="edit-goal-deadline" required value="${item.deadline}">
        </div>
      `;
      break;
  }

  if (item) {
    elements.modalFieldsContainer.innerHTML = formHTML;
    elements.editModal.classList.add('open');
  }
};

// Close edit modal
function closeEditModal() {
  elements.editModal.classList.remove('open');
  elements.modalFieldsContainer.innerHTML = '';
  editingItemType = null;
  editingItemId = null;
}

elements.modalCloseBtn.onclick = closeEditModal;

// Edit form submit intercept
elements.modalEditForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!editingItemType || !editingItemId) return;
  
  const id = editingItemId;

  switch(editingItemType) {
    case 'task':
      const taskIdx = state.tasks.findIndex(t => t.id === id);
      if (taskIdx !== -1) {
        state.tasks[taskIdx].text = document.getElementById('edit-task-text').value.trim();
        state.tasks[taskIdx].category = document.getElementById('edit-task-category').value;
        state.tasks[taskIdx].deadline = document.getElementById('edit-task-deadline').value || null;
      }
      break;

    case 'study':
      const studyIdx = state.studyLogs.findIndex(s => s.id === id);
      if (studyIdx !== -1) {
        state.studyLogs[studyIdx].subject = document.getElementById('edit-study-subject').value.trim();
        state.studyLogs[studyIdx].hours = parseFloat(document.getElementById('edit-study-duration').value);
        state.studyLogs[studyIdx].date = document.getElementById('edit-study-date').value;
      }
      break;

    case 'workout':
      const workoutIdx = state.fitnessLogs.workouts.findIndex(w => w.id === id);
      if (workoutIdx !== -1) {
        state.fitnessLogs.workouts[workoutIdx].type = document.getElementById('edit-workout-type').value.trim();
        state.fitnessLogs.workouts[workoutIdx].duration = parseInt(document.getElementById('edit-workout-duration').value);
        state.fitnessLogs.workouts[workoutIdx].date = document.getElementById('edit-workout-date').value;
      }
      break;

    case 'weight':
      const weightIdx = state.fitnessLogs.weight.findIndex(wt => wt.id === id);
      if (weightIdx !== -1) {
        state.fitnessLogs.weight[weightIdx].value = parseFloat(document.getElementById('edit-weight-value').value);
        state.fitnessLogs.weight[weightIdx].date = document.getElementById('edit-weight-date').value;
      }
      break;

    case 'expense':
      const expIdx = state.expenses.findIndex(ex => ex.id === id);
      if (expIdx !== -1) {
        state.expenses[expIdx].description = document.getElementById('edit-expense-desc').value.trim();
        state.expenses[expIdx].amount = parseFloat(document.getElementById('edit-expense-amount').value);
        state.expenses[expIdx].category = document.getElementById('edit-expense-category').value;
        state.expenses[expIdx].date = document.getElementById('edit-expense-date').value;
      }
      break;

    case 'goal':
      const goalIdx = state.goals.findIndex(g => g.id === id);
      if (goalIdx !== -1) {
        state.goals[goalIdx].title = document.getElementById('edit-goal-title').value.trim();
        state.goals[goalIdx].category = document.getElementById('edit-goal-category').value;
        state.goals[goalIdx].current = parseInt(document.getElementById('edit-goal-current').value);
        state.goals[goalIdx].target = parseInt(document.getElementById('edit-goal-target').value);
        state.goals[goalIdx].deadline = document.getElementById('edit-goal-deadline').value;
      }
      break;
  }

  saveStateToStorage();
  closeEditModal();
  renderView(activeView);
});

// HTML escaping helper
function escapeHtml(text) {
  if (typeof text !== 'string') return text;
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
