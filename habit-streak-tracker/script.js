const STORAGE_KEY = 'habitTrackerData';

let habits = loadHabits();

const habitInput = document.getElementById('habitInput');
const addHabitBtn = document.getElementById('addHabitBtn');
const habitList = document.getElementById('habitList');

function loadHabits() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
}

function saveHabits() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function todayStr() {
    return new Date().toISOString().split('T')[0];
}

function dateStrDaysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().split('T')[0];
}

addHabitBtn.addEventListener('click', addHabit);
habitInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addHabit();
});

function addHabit() {
    const name = habitInput.value.trim();
    if (!name) return;
    habits.push({
        id: Date.now().toString(),
        name: name,
        completedDates: []
    });
    habitInput.value = '';
    saveHabits();
    render();
}

function toggleToday(habitId) {
    const habit = habits.find(h => h.id === habitId);
    const today = todayStr();
    const idx = habit.completedDates.indexOf(today);
    if (idx === -1) {
        habit.completedDates.push(today);
    } else {
        habit.completedDates.splice(idx, 1);
    }
    saveHabits();
    render();
}

function deleteHabit(habitId) {
    habits = habits.filter(h => h.id !== habitId);
    saveHabits();
    render();
}

function calculateStreak(habit) {
    let streak = 0;
    let dayOffset = 0;

    if (!habit.completedDates.includes(todayStr())) {
        dayOffset = 1;
    }

    while (habit.completedDates.includes(dateStrDaysAgo(dayOffset))) {
        streak++;
        dayOffset++;
    }
    return streak;
}

function buildCalendar(habit) {
    const cells = [];
    for (let i = 29; i >= 0; i--) {
        const dateStr = dateStrDaysAgo(i);
        const dayNum = new Date(dateStr).getDate();
        const isDone = habit.completedDates.includes(dateStr);
        const isToday = dateStr === todayStr();
        cells.push(
            `<div class="day-cell ${isDone ? 'done' : ''} ${isToday ? 'today' : ''}" title="${dateStr}">${dayNum}</div>`
        );
    }
    return cells.join('');
}

function render() {
    if (habits.length === 0) {
        habitList.innerHTML = '<div class="placeholder">No habits yet. Add one above to get started.</div>';
        return;
    }

    habitList.innerHTML = habits.map(habit => {
        const streak = calculateStreak(habit);
        const doneToday = habit.completedDates.includes(todayStr());
        return `
      <div class="habit-card">
        <div class="habit-header">
          <div>
            <div class="habit-name">${escapeHtml(habit.name)}</div>
            <div class="habit-streak">🔥 ${streak} day streak</div>
          </div>
          <div class="habit-actions">
            <button class="mark-today-btn ${doneToday ? 'done' : ''}" onclick="toggleToday('${habit.id}')">
              ${doneToday ? '✓ Done Today' : 'Mark Today'}
            </button>
            <button class="delete-btn" onclick="deleteHabit('${habit.id}')">Delete</button>
          </div>
        </div>
        <div class="calendar-grid">
          ${buildCalendar(habit)}
        </div>
      </div>
    `;
    }).join('');
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

render();