
"use strict";

// ==========================================
// HABITFLOW - JAVASCRIPT
// ==========================================

const STORAGE_KEY = "habitflow_data_v1";
const $ = id => document.getElementById(id);

function today() {
    const d = new Date();
    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0")
    ].join("-");
}

function dateKey(date) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

const defaultHabits = [
    { id: "1", name: "Practise C Programming", category: "Learning", target: "20 minutes", icon: "💻", completions: [] },
    { id: "2", name: "Solve One Coding Problem", category: "Learning", target: "1 problem", icon: "🎯", completions: [] },
    { id: "3", name: "Revise College Lessons", category: "Learning", target: "30 minutes", icon: "📚", completions: [] },
    { id: "4", name: "Learn Five English Words", category: "Learning", target: "5 words", icon: "🗣️", completions: [] },
    { id: "5", name: "Complete One Important Task", category: "Productivity", target: "1 task", icon: "⭐", completions: [] },
    { id: "6", name: "Daily Reflection", category: "Wellbeing", target: "1 reflection", icon: "🌱", completions: [] }
];

// ==========================================
// DATA STORAGE
// ==========================================

function loadData() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (saved && Array.isArray(saved.habits)) {
            return {
                habits: saved.habits,
                reflections: saved.reflections || {}
            };
        }
    } catch (error) {
        console.error("Storage error:", error);
    }

    return {
        habits: defaultHabits.map(h => ({ ...h, completions: [] })),
        reflections: {}
    };
}

let data = loadData();
let currentFilter = "all";
let calendarDate = new Date();

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error("Unable to save:", error);
        showToast("Unable to save data in this browser.");
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// ==========================================
// QUOTES
// ==========================================

const quotes = [
    "Small steps every day create big results.",
    "Consistency is the key to success.",
    "Believe in yourself and keep moving forward.",
    "Progress is better than perfection.",
    "Your future starts with today's actions.",
    "Never stop learning and growing.",
    "Dream big. Start small. Act now.",
    "Every day is a new opportunity to improve.",
    "Stay focused. Your efforts will pay off.",
    "Success begins with a single step."
];

function showQuote() {
    const element = $("dailyQuote");
    if (!element) return;

    element.textContent =
        quotes[Math.floor(Math.random() * quotes.length)];
}

// ==========================================
// TOAST
// ==========================================

function showToast(message) {
    const toast = $("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// ==========================================
// HABIT HELPERS
// ==========================================

function isCompleted(habit, date = today()) {
    return habit.completions.includes(date);
}

function completedToday() {
    return data.habits.filter(h => isCompleted(h));
}

function completionRate() {
    if (!data.habits.length) return 0;

    return Math.round(
        completedToday().length / data.habits.length * 100
    );
}

// ==========================================
// DAILY FEEDBACK
// ==========================================

function updateFeedback() {
    const percent = completionRate();

    if ($("feedbackScore")) {
        $("feedbackScore").textContent = percent + "%";
    }

    let icon = "🌱";
    let title = "A fresh start!";
    let message = "Start with one small habit. You can do it!";

    if (percent === 100 && data.habits.length > 0) {
        icon = "🏆";
        title = "Amazing work!";
        message = "You completed every habit today. Keep building your consistency!";
    } else if (percent >= 60) {
        icon = "🌟";
        title = "You're doing great!";
        message = "Most of your habits are complete. Keep going!";
    } else if (percent > 0) {
        icon = "💪";
        title = "Good start!";
        message = "Every completed habit is progress. Continue one step at a time.";
    }

    if ($("feedbackIcon")) $("feedbackIcon").textContent = icon;
    if ($("feedbackTitle")) $("feedbackTitle").textContent = title;
    if ($("feedbackMessage")) $("feedbackMessage").textContent = message;
}

// ==========================================
// TOGGLE HABIT
// ==========================================

function toggleHabit(id) {
    const habit = data.habits.find(h => h.id === id);
    if (!habit) return;

    const key = today();
    const index = habit.completions.indexOf(key);

    if (index >= 0) {
        habit.completions.splice(index, 1);
        showToast("Habit unchecked");
    } else {
        habit.completions.push(key);
        showToast("Great work! Habit completed.");
    }

    saveData();
    renderApp();
}

// ==========================================
// TODAY'S HABITS
// ==========================================

function renderToday() {
    const container = $("todayHabitList");
    if (!container) return;

    if (!data.habits.length) {
        container.innerHTML = "<p>No habits yet. Add your first habit!</p>";
        return;
    }

    container.innerHTML = data.habits.map(habit => {
        const done = isCompleted(habit);

        return `
            <div class="habit-card ${done ? "completed" : ""}">
                <div class="habit-icon">${escapeHTML(habit.icon)}</div>

                <div class="habit-info">
                    <h3>${escapeHTML(habit.name)}</h3>
                    <p>${escapeHTML(habit.category)} · ${escapeHTML(habit.target)}</p>
                </div>

                <button class="check-button ${done ? "checked" : ""}"
                    data-id="${escapeHTML(habit.id)}">
                    ${done ? "✓" : "○"}
                </button>
            </div>
        `;
    }).join("");
}

// ==========================================
// ALL HABITS
// ==========================================

function renderAllHabits() {
    const container = $("allHabitList");
    if (!container) return;

    let habits = [...data.habits];

    if (currentFilter === "active") {
        habits = habits.filter(h => !isCompleted(h));
    }

    if (currentFilter === "completed") {
        habits = habits.filter(h => isCompleted(h));
    }

    if (!habits.length) {
        container.innerHTML = "<p>No habits found.</p>";
        return;
    }

    container.innerHTML = habits.map(habit => {
        const done = isCompleted(habit);

        return `
            <div class="habit-card ${done ? "completed" : ""}">
                <div class="habit-icon">${escapeHTML(habit.icon)}</div>

                <div class="habit-info">
                    <h3>${escapeHTML(habit.name)}</h3>
                    <p>${escapeHTML(habit.category)} · ${escapeHTML(habit.target)}</p>
                </div>

                <div class="habit-actions">
                    <button class="check-button ${done ? "checked" : ""}"
                        data-id="${escapeHTML(habit.id)}">
                        ${done ? "✓" : "○"}
                    </button>
                    <button class="edit-habit"
                        data-id="${escapeHTML(habit.id)}">✏️</button>
                    <button class="delete-habit"
                        data-id="${escapeHTML(habit.id)}">🗑️</button>
                </div>
            </div>
        `;
    }).join("");
}

// ==========================================
// ADD / EDIT HABIT
// ==========================================

function openHabitModal(habit = null) {
    const modal = $("habitModal");
    const form = $("habitForm");

    if (!modal || !form) {
        showToast("Habit form not found.");
        return;
    }

    form.reset();

    $("habitId").value = habit ? habit.id : "";
    $("habitName").value = habit ? habit.name : "";
    $("habitCategory").value = habit ? habit.category : "Learning";
    $("habitTarget").value = habit ? habit.target : "";
    $("habitIcon").value = habit ? habit.icon : "🌱";

    $("habitModalTitle").textContent =
        habit ? "Edit Habit" : "Add New Habit";

    modal.classList.add("open");
}

function closeHabitModal() {
    $("habitModal")?.classList.remove("open");
}

function saveHabit(event) {
    event.preventDefault();

    const id = $("habitId").value;
    const name = $("habitName").value.trim();

    if (!name) {
        showToast("Please enter a habit name.");
        return;
    }

    const category = $("habitCategory").value;
    const target = $("habitTarget").value.trim() || "Daily";
    const icon = $("habitIcon").value;

    if (id) {
        const habit = data.habits.find(h => h.id === id);

        if (habit) {
            habit.name = name;
            habit.category = category;
            habit.target = target;
            habit.icon = icon;
        }

        showToast("Habit updated!");
    } else {
        data.habits.push({
            id: Date.now().toString(),
            name,
            category,
            target,
            icon,
            completions: []
        });

        showToast("Habit added successfully!");
    }

    saveData();
    closeHabitModal();
    renderApp();
}

// ==========================================
// DELETE HABIT
// ==========================================

function deleteHabit(id) {
    const habit = data.habits.find(h => h.id === id);
    if (!habit) return;

    if (!confirm(`Delete "${habit.name}"?`)) return;

    data.habits = data.habits.filter(h => h.id !== id);

    saveData();
    renderApp();
    showToast("Habit deleted.");
}

// ==========================================
// STREAKS
// ==========================================

function getStreaks() {
    const dates = new Set(
        data.habits.flatMap(h => h.completions)
    );

    let check = new Date();
    let current = 0;

    if (!dates.has(today())) {
        check.setDate(check.getDate() - 1);
    }

    while (dates.has(dateKey(check))) {
        current++;
        check.setDate(check.getDate() - 1);
    }

    const sorted = [...dates].sort();
    let best = 0;
    let streak = 0;
    let previous = null;

    sorted.forEach(key => {
        const date = new Date(key + "T00:00:00");

        if (previous &&
            date.getTime() - previous.getTime() === 86400000) {
            streak++;
        } else {
            streak = 1;
        }

        best = Math.max(best, streak);
        previous = date;
    });

    return { current, best };
}

// ==========================================
// DASHBOARD STATS
// ==========================================

function updateStats() {
    const percent = completionRate();
    const completed = completedToday().length;
    const streaks = getStreaks();

    if ($("todayPercent")) {
        $("todayPercent").textContent = percent + "%";
    }

    if ($("todayProgressBar")) {
        $("todayProgressBar").style.width = percent + "%";
    }

    if ($("completedCount")) {
        $("completedCount").textContent =
            `${completed}/${data.habits.length}`;
    }

    if ($("currentStreak")) {
        $("currentStreak").textContent = streaks.current;
    }

    if ($("bestStreak")) {
        $("bestStreak").textContent = streaks.best;
    }

    if ($("todayLabel")) {
        $("todayLabel").textContent =
            new Date().toLocaleDateString("en", {
                weekday: "long",
                month: "long",
                day: "numeric"
            });
    }

    if ($("datePill")) {
        $("datePill").textContent =
            new Date().toLocaleDateString("en", {
                month: "short",
                day: "numeric"
            });
    }
}

// ==========================================
// WEEKLY CHART
// ==========================================

function renderWeeklyChart() {
    const chart = $("weekChart");
    if (!chart) return;

    const days = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const key = dateKey(date);

        const completed = data.habits.filter(
            h => h.completions.includes(key)
        ).length;

        const percent = data.habits.length
            ? Math.round(completed / data.habits.length * 100)
            : 0;

        days.push({
            label: date.toLocaleDateString("en", { weekday: "short" }),
            percent
        });
    }

    chart.innerHTML = days.map(day => `
        <div class="chart-column">
            <div class="chart-value">${day.percent}%</div>
            <div class="chart-bar-wrapper">
                <div class="chart-bar"
                    style="height:${Math.max(day.percent, 3)}%">
                </div>
            </div>
            <div class="chart-label">${day.label}</div>
        </div>
    `).join("");
}

// ==========================================
// CALENDAR
// ==========================================

function renderCalendar() {
    const grid = $("calendarGrid");
    if (!grid) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    if ($("monthLabel")) {
        $("monthLabel").textContent =
            calendarDate.toLocaleDateString("en", {
                month: "long",
                year: "numeric"
            });
    }

    let html = "";

    ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
        .forEach(day => {
            html += `<div class="calendar-weekday">${day}</div>`;
        });

    for (let i = 0; i < firstDay; i++) {
        html += `<div class="calendar-day empty"></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const key = dateKey(new Date(year, month, day));

        const completed = data.habits.filter(
            h => h.completions.includes(key)
        ).length;

        const total = data.habits.length;

        let classes = "calendar-day";

        if (key === today()) classes += " today";
        if (total > 0 && completed === total) classes += " done";
        else if (completed > 0) classes += " some";

        html += `
            <div class="${classes}">
                <span>${day}</span>
                ${completed ? `<small>${completed}/${total}</small>` : ""}
            </div>
        `;
    }

    grid.innerHTML = html;
}

// ==========================================
// DAILY REFLECTION
// ==========================================

function loadReflection() {
    const input = $("reflectionInput");
    if (!input) return;

    input.value = data.reflections[today()] || "";
}

function saveReflection() {
    const input = $("reflectionInput");
    if (!input) return;

    data.reflections[today()] = input.value.trim();

    saveData();

    if ($("reflectionStatus")) {
        $("reflectionStatus").textContent = "Reflection saved successfully!";
    }

    showToast("Reflection saved!");
}

// ==========================================
// INSIGHTS
// ==========================================

function renderInsights() {
    const dates = new Set(
        data.habits.flatMap(h => h.completions)
    );

    const totalChecks = data.habits.reduce(
        (sum, h) => sum + new Set(h.completions).size,
        0
    );

    if ($("totalChecks")) {
        $("totalChecks").textContent = totalChecks;
    }

    if ($("activeHabits")) {
        $("activeHabits").textContent = data.habits.length;
    }

    if ($("trackedDays")) {
        $("trackedDays").textContent = dates.size;
    }

    if ($("overallRate")) {
        const possible = data.habits.length * Math.max(1, dates.size);

        $("overallRate").textContent =
            Math.round(totalChecks / Math.max(1, possible) * 100) + "%";
    }

    const breakdown = $("habitBreakdown");
    if (!breakdown) return;

    if (!data.habits.length) {
        breakdown.innerHTML = "<p>Add habits to see your progress.</p>";
        return;
    }

    breakdown.innerHTML = data.habits.map(habit => {
        const count = new Set(habit.completions).size;
        const percent = Math.min(
            100,
            Math.round(count / Math.max(1, dates.size) * 100)
        );

        return `
            <div class="breakdown-item">
                <div class="breakdown-heading">
                    <span>${escapeHTML(habit.icon)} ${escapeHTML(habit.name)}</span>
                    <span>${count} days</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${percent}%"></div>
                </div>
            </div>
        `;
    }).join("");
}

// ==========================================
// NAVIGATION
// ==========================================

const pageTitles = {
    today: "Today's Overview",
    habits: "My Habits",
    calendar: "Habit Calendar",
    insights: "Your Insights"
};

function showView(view) {
    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.view === view);
    });

    document.querySelectorAll(".view").forEach(section => {
        section.classList.toggle(
            "active",
            section.id === "view-" + view
        );
    });

    if ($("pageTitle")) {
        $("pageTitle").textContent = pageTitles[view] || "HabitFlow";
    }
}

// ==========================================
// RENDER EVERYTHING
// ==========================================

function renderApp() {
    updateStats();
    updateFeedback();
    renderToday();
    renderAllHabits();
    renderWeeklyChart();
    renderCalendar();
    renderInsights();
    loadReflection();
}

// ==========================================
// EVENT LISTENERS
// ==========================================

document.addEventListener("click", event => {

    const check = event.target.closest(".check-button");

    if (check) {
        toggleHabit(check.dataset.id);
        return;
    }

    const edit = event.target.closest(".edit-habit");

    if (edit) {
        const habit = data.habits.find(h => h.id === edit.dataset.id);
        if (habit) openHabitModal(habit);
        return;
    }

    const remove = event.target.closest(".delete-habit");

    if (remove) {
        deleteHabit(remove.dataset.id);
        return;
    }

    const nav = event.target.closest(".nav-link");

    if (nav) {
        showView(nav.dataset.view);
        return;
    }

    const go = event.target.closest("[data-go]");

    if (go) {
        showView(go.dataset.go);
        return;
    }

    const filter = event.target.closest(".filter-chip");

    if (filter) {
        currentFilter = filter.dataset.filter;

        document.querySelectorAll(".filter-chip").forEach(button => {
            button.classList.toggle("active", button === filter);
        });

        renderAllHabits();
        return;
    }

    if (event.target.closest(".close-modal")) {
        closeHabitModal();
    }
});

// Add habit buttons
$("addHabitTop")?.addEventListener("click", () => openHabitModal());
$("addHabitPage")?.addEventListener("click", () => openHabitModal());

// Habit form
$("habitForm")?.addEventListener("submit", saveHabit);

// Reflection
$("saveReflection")?.addEventListener("click", saveReflection);

// Calendar navigation
$("prevMonth")?.addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

$("nextMonth")?.addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

// Close modal when clicking outside
$("habitModal")?.addEventListener("click", event => {
    if (event.target === $("habitModal")) {
        closeHabitModal();
    }
});

// ==========================================
// START APPLICATION
// ==========================================

function startHabitFlow() {
    showQuote();
    renderApp();
    console.log("HabitFlow JavaScript loaded successfully!");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startHabitFlow, {
        once: true
    });
} else {
    startHabitFlow();
}
