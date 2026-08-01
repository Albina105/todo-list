/**
 * Todo List — основной скрипт приложения
 * Функции: добавление, удаление, выполнение задач, Local Storage
 */

// ============================================
// Константы и DOM-элементы
// ============================================

const STORAGE_KEY = 'todoList_tasks';

const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const counter = document.getElementById('counter');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');
const totalCountEl = document.getElementById('totalCount');
const activeCountEl = document.getElementById('activeCount');
const completedCountEl = document.getElementById('completedCount');

// Состояние приложения
let todos = loadTodos();
let currentFilter = 'all';

// ============================================
// Работа с Local Storage
// ============================================

/** Загружает задачи из Local Storage */
function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Ошибка загрузки задач:', error);
    return [];
  }
}

/** Сохраняет задачи в Local Storage */
function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('Ошибка сохранения задач:', error);
  }
}

// ============================================
// Операции с задачами
// ============================================

/** Добавляет новую задачу */
function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return false;

  todos.unshift({
    id: Date.now(),
    text: trimmed,
    completed: false,
    createdAt: new Date().toISOString(),
  });

  saveTodos();
  render();
  return true;
}

/** Переключает статус выполнения задачи */
function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  render();
}

/** Удаляет задачу с анимацией */
function deleteTodo(id) {
  const item = todoList.querySelector(`[data-id="${id}"]`);
  if (!item) {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodos();
    render();
    return;
  }

  item.classList.add('removing');

  setTimeout(() => {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodos();
    render();
  }, 250);
}

/** Удаляет все выполненные задачи */
function clearCompleted() {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
}

/** Возвращает задачи согласно активному фильтру */
function getFilteredTodos() {
  switch (currentFilter) {
    case 'active':
      return todos.filter((todo) => !todo.completed);
    case 'completed':
      return todos.filter((todo) => todo.completed);
    default:
      return todos;
  }
}

// ============================================
// Вспомогательные функции
// ============================================

/** Защита от XSS при выводе текста */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/** Склонение слова «задача» для русского языка */
function getTaskWord(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod100 >= 11 && mod100 <= 19) return 'задач';
  if (mod10 === 1) return 'задача';
  if (mod10 >= 2 && mod10 <= 4) return 'задачи';
  return 'задач';
}

// ============================================
// Отрисовка интерфейса
// ============================================

/** Обновляет весь интерфейс */
function render() {
  const filtered = getFilteredTodos();
  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - activeCount;

  // Статистика
  totalCountEl.textContent = todos.length;
  activeCountEl.textContent = activeCount;
  completedCountEl.textContent = completedCount;
  counter.textContent = `${activeCount} ${getTaskWord(activeCount)} осталось`;

  // Кнопка очистки
  clearCompletedBtn.hidden = completedCount === 0;

  // Пустой список
  if (filtered.length === 0) {
    const messages = {
      all: 'Нет задач. Добавьте первую!',
      active: 'Нет активных задач',
      completed: 'Нет выполненных задач',
    };

    todoList.innerHTML = `
      <li class="empty-state">${messages[currentFilter]}</li>
    `;
    return;
  }

  // Список задач
  todoList.innerHTML = filtered
    .map(
      (todo) => `
        <li
          class="todo-item ${todo.completed ? 'completed' : ''}"
          data-id="${todo.id}"
        >
          <input
            type="checkbox"
            class="todo-checkbox"
            ${todo.completed ? 'checked' : ''}
            aria-label="Отметить задачу выполненной"
          >
          <span class="todo-text">${escapeHtml(todo.text)}</span>
          <button
            type="button"
            class="btn-delete"
            aria-label="Удалить задачу"
          >&times;</button>
        </li>
      `
    )
    .join('');
}

// ============================================
// Обработчики событий
// ============================================

/** Отправка формы — добавление задачи */
todoForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const added = addTodo(todoInput.value);
  if (added) {
    todoInput.value = '';
  }

  todoInput.focus();
});

/** Клики по списку — выполнение / удаление */
todoList.addEventListener('click', (event) => {
  const item = event.target.closest('.todo-item');
  if (!item) return;

  const id = Number(item.dataset.id);

  if (event.target.classList.contains('todo-checkbox')) {
    toggleTodo(id);
  }

  if (event.target.classList.contains('btn-delete')) {
    deleteTodo(id);
  }
});

/** Очистка выполненных задач */
clearCompletedBtn.addEventListener('click', clearCompleted);

/** Переключение фильтров */
filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((button) => button.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

// ============================================
// Запуск приложения
// ============================================

render();
