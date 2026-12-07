const STORAGE_KEY = 'todo_list_tailwind_v1';

// 상태 변수
let todos = loadTodos();
let currentFilter = 'all'; // 'all' | 'active' | 'completed'

// DOM 요소 참조
const currentDateEl = document.getElementById('current-date');
const progressTextEl = document.getElementById('progress-text');
const progressFillEl = document.getElementById('progress-fill');
const progressTrackEl = document.querySelector('[role="progressbar"]');
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const todoListEl = document.getElementById('todo-list');
const emptyStateEl = document.getElementById('empty-state');

// 앱 초기화
function init() {
  renderDate();
  bindEvents();
  render();
}

// 오늘 날짜 표시
function renderDate() {
  const now = new Date();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const date = now.getDate();
  const day = days[now.getDay()];
  currentDateEl.textContent = `${year}년 ${month}월 ${date}일 (${day})`;
}

// localStorage에서 데이터 불러오기
function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

// localStorage에 데이터 저장하기
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// 이벤트 바인딩
function bindEvents() {
  // 할 일 추가 ('추가' 버튼 클릭 및 Enter 키 동시 처리)
  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTodo(todoInput.value);
  });

  // 필터 탭 전환
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  // 완료 항목 일괄 삭제
  clearCompletedBtn.addEventListener('click', () => {
    todos = todos.filter((todo) => !todo.completed);
    saveTodos();
    render();
  });
}

// 할 일 추가 (빈 칸·공백 예외 처리 포함)
function addTodo(rawText) {
  const trimmedText = rawText.trim();

  if (!trimmedText) {
    todoInput.value = '';
    todoInput.focus();
    return;
  }

  const newTodo = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text: trimmedText,
    completed: false,
    createdAt: Date.now(),
  };

  todos.unshift(newTodo);
  saveTodos();

  todoInput.value = '';
  todoInput.focus();
  render();
}

// 완료 상태 토글
function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  render();
}

// 개별 항목 삭제
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}

// 진행률 텍스트 및 프로그레스 바 갱신
function updateProgress() {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressTextEl.textContent = `완료 ${completed}개 / 전체 ${total}개 (${percent}%)`;
  progressFillEl.style.width = `${percent}%`;
  progressTrackEl.setAttribute('aria-valuenow', String(percent));
}

// 필터 탭 활성/비활성 스타일 갱신
function updateFilterTabs() {
  const baseClass =
    'filter-btn min-h-[36px] px-3 py-1.5 text-xs sm:text-sm rounded-lg border transition cursor-pointer';
  const activeClass = 'bg-blue-50 text-blue-600 border-blue-200 font-semibold';
  const inactiveClass =
    'text-slate-500 border-transparent font-medium hover:bg-slate-100 hover:text-slate-800';

  filterBtns.forEach((btn) => {
    const isActive = btn.dataset.filter === currentFilter;
    btn.className = `${baseClass} ${isActive ? activeClass : inactiveClass}`;
    btn.setAttribute('aria-selected', String(isActive));
  });
}

// 현재 필터 조건에 맞는 목록 반환
function getFilteredTodos() {
  if (currentFilter === 'active') {
    return todos.filter((todo) => !todo.completed);
  }
  if (currentFilter === 'completed') {
    return todos.filter((todo) => todo.completed);
  }
  return todos;
}

// 전체 UI 렌더링
function render() {
  updateProgress();
  updateFilterTabs();

  const filteredTodos = getFilteredTodos();
  todoListEl.innerHTML = '';

  // 빈 상태 분기 처리
  if (todos.length === 0) {
    emptyStateEl.hidden = false;
    emptyStateEl.textContent = '등록된 할 일이 없습니다. 위 입력창에서 첫 할 일을 추가해 보세요!';
    return;
  }

  if (filteredTodos.length === 0) {
    emptyStateEl.hidden = false;
    emptyStateEl.textContent = '해당 상태의 할 일이 없습니다.';
    return;
  }

  emptyStateEl.hidden = true;

  // 목록 렌더링 (XSS 방지를 위해 textContent 사용)
  filteredTodos.forEach((todo) => {
    const li = document.createElement('li');
    li.className =
      'todo-item-enter flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl transition';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.className = 'w-5 h-5 accent-blue-600 shrink-0 cursor-pointer';
    checkbox.setAttribute('aria-label', `${todo.text} 완료 체크`);
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    const span = document.createElement('span');
    span.className = todo.completed
      ? 'flex-1 min-w-0 text-sm sm:text-base line-through text-slate-400 wrap-anywhere'
      : 'flex-1 min-w-0 text-sm sm:text-base text-slate-800 wrap-anywhere';
    span.textContent = todo.text; // HTML 태그가 실행되지 않고 문자열 그대로 출력됨

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.textContent = '삭제';
    deleteBtn.className =
      'shrink-0 min-h-[36px] px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-100 rounded-lg transition cursor-pointer';
    deleteBtn.setAttribute('aria-label', `${todo.text} 삭제`);
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.append(checkbox, span, deleteBtn);
    todoListEl.appendChild(li);
  });
}

init();