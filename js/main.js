'use strict';

// Перевірка підключення: повідомлення з’являється в консолі браузера (F12 → Console)
console.log('Pallas’ Gambit: main.js підключено, сторінка:', document.title);

// Знаходимо всі елементи з класом .cards і змінюємо їм стиль
function highlightCards() {
  const blocks = document.querySelectorAll('.cards');
  blocks.forEach((block) => {
    block.style.backgroundColor = 'rgba(201, 162, 39, 0.12)'; // легкий золотий фон
    block.style.padding = '1rem';
    block.style.borderRadius = '6px';
  });
  console.log('Знайдено блоків .cards:', blocks.length);
}

// Додаємо новий абзац у кінець <main>
function addPageNote() {
  const main = document.querySelector('main');
  if (!main) return;

  const note = document.createElement('p');
  note.textContent = `Сторінку «${document.title}» завантажено о ${new Date().toLocaleTimeString('uk-UA')}.`;
  Object.assign(note.style, { fontSize: '.9rem', opacity: '.75', fontStyle: 'italic' });
  main.append(note);
}

// Показуємо поточну дату у футері
function showCurrentDate() {
  const footerText = document.querySelector('footer small');
  if (!footerText) return;

  const now = new Date();
  const isoDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const time = document.createElement('time');
  time.dateTime = isoDate;
  time.textContent = now.toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  footerText.append(' Сьогодні: ', time);
}

// Акордеон: кнопка «Показати більше» розкриває прихований блок
function initAccordions() {
  const buttons = document.querySelectorAll('[data-accordion]');
  buttons.forEach((button) => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;

    button.addEventListener('click', () => {
      const isOpen = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!isOpen));
      button.textContent = isOpen ? 'Показати більше' : 'Показати менше';
      panel.hidden = isOpen;
    });
  });
}

const THEME_KEY = 'pg-theme';

function initThemeToggle() {
  const list = document.querySelector('header nav ul');
  if (!list) return;

  // Відновлюємо збережену тему (з localStorage), якщо вона була
  let isDark = false;
  try {
    isDark = localStorage.getItem(THEME_KEY) === 'dark';
  } catch (error) {
    // localStorage може бути недоступним — тоді просто світла тема
  }
  document.body.classList.toggle('dark-theme', isDark);

  // Створюємо кнопку «Змінити тему» в меню
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'theme-toggle';
  button.textContent = 'Змінити тему';
  button.setAttribute('aria-pressed', String(isDark));
  item.append(button);
  list.append(item);

  // Обробник кліку: перемикаємо клас dark-theme на <body>
  button.addEventListener('click', () => {
    isDark = !document.body.classList.contains('dark-theme');
    document.body.classList.toggle('dark-theme', isDark);
    button.setAttribute('aria-pressed', String(isDark));
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch (error) {
      // збереження не вдалося — тема діє лише на цій сторінці
    }
  });
}

// Підсвічування пунктів меню при наведенні миші (клас nav-hover додає JS)
function initNavHover() {
  const links = document.querySelectorAll('header nav a');
  links.forEach((link) => {
    link.addEventListener('mouseenter', () => link.classList.add('nav-hover'));
    link.addEventListener('mouseleave', () => link.classList.remove('nav-hover'));
    // те саме для навігації з клавіатури (Tab)
    link.addEventListener('focus', () => link.classList.add('nav-hover'));
    link.addEventListener('blur', () => link.classList.remove('nav-hover'));
  });
}

// Зміна розміру шрифту клавішами ArrowUp / ArrowDown
const FONT_KEY = 'pg-font-size';
const FONT_MIN = 70;
const FONT_MAX = 160;
const FONT_STEP = 10;
let fontPercent = 100;

function applyFontSize(percent) {
  fontPercent = percent;
  document.documentElement.style.fontSize = `${percent}%`;
}

// Невеличка підказка внизу екрана з поточним розміром шрифту
function showFontHint(percent) {
  let hint = document.getElementById('font-hint');
  if (!hint) {
    hint = document.createElement('div');
    hint.id = 'font-hint';
    hint.setAttribute('role', 'status');
    Object.assign(hint.style, {
      position: 'fixed', left: '1rem', bottom: '1rem', zIndex: '50',
      padding: '.5rem .9rem', borderRadius: '6px', fontSize: '.9rem',
      background: '#1C1C21', color: '#C9A227', border: '1px solid #C9A227',
      pointerEvents: 'none', transition: 'opacity .3s',
    });
    document.body.append(hint);
  }
  hint.textContent = `Розмір шрифту: ${percent}%`;
  hint.style.opacity = '1';
  clearTimeout(hint.hideTimer);
  hint.hideTimer = setTimeout(() => { hint.style.opacity = '0'; }, 1500);
}

function initFontSizeKeys() {
  // відновлюємо збережений розмір
  try {
    const saved = Number(localStorage.getItem(FONT_KEY));
    if (saved >= FONT_MIN && saved <= FONT_MAX) applyFontSize(saved);
  } catch (error) {
    // localStorage недоступний — працюємо без збереження
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    // не заважаємо роботі полів форм (стрілки змінюють значення списків і перемикачів)
    if (event.target instanceof Element && event.target.closest('input, select, textarea, [contenteditable="true"]')) return;

    const delta = event.key === 'ArrowUp' ? FONT_STEP : -FONT_STEP;
    const next = Math.min(FONT_MAX, Math.max(FONT_MIN, fontPercent + delta));
    applyFontSize(next);
    showFontHint(next);
    try {
      localStorage.setItem(FONT_KEY, String(next));
    } catch (error) {
      // збереження не вдалося — розмір діє лише на цій сторінці
    }
  });
}

// Зчитуємо значення всіх полів форми
function readFormData(form) {
  const data = {};
  Array.from(form.elements).forEach((field) => {
    if (!field.name || field.disabled) return;
    if (['submit', 'reset', 'button'].includes(field.type)) return;

    if (field.type === 'radio') {
      if (field.checked) data[field.name] = field.value;      // лише вибраний варіант
    } else if (field.type === 'checkbox') {
      data[field.name] = field.checked;                       // true / false
    } else {
      data[field.name] = field.value.trim();
    }
  });
  return data;
}

// Виводимо дані у блок повідомлень під формою
function showFormResult(form, data) {
  let box = form.nextElementSibling;
  if (!box || !box.classList.contains('form-result')) {
    box = document.createElement('div');
    box.className = 'form-result';
    box.setAttribute('role', 'status');
    form.after(box);
  }
  box.replaceChildren();

  const title = document.createElement('h3');
  title.textContent = 'Форма успішно надіслана!';
  const list = document.createElement('ul');

  Object.entries(data).forEach(([name, value]) => {
    const item = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = `${name}: `;
    const text = typeof value === 'boolean' ? (value ? 'так' : 'ні') : (value || '—');
    item.append(label, text);   // textContent/append — безпечно, без innerHTML
    list.append(item);
  });

  box.append(title, list);
}

// Правила перевірки: ключ — атрибут name поля; функція повертає текст помилки або ''
const VALIDATION_RULES = {
  // Ім’я гравця (форма створення партії): необов’язкове, але якщо заповнене — мінімум 3 символи
  nick: (value) => {
    if (value === '') return '';
    if (value.length < 3) return 'Ім’я має містити щонайменше 3 символи.';
    if (value.length > 20) return 'Ім’я має містити не більше 20 символів.';
    if (!/^[A-Za-zА-Яа-яІіЇїЄєҐґ0-9_\- ]+$/.test(value)) return 'Дозволені лише літери, цифри, пробіл, «_» та «-».';
    return '';
  },
  // Хід у шаховій нотації (форми гри та навчального рівня)
  move: (value) => {
    if (value === '') return 'Введіть хід.';
    if (!/^(O-O(-O)?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?)[+#]?$/.test(value)) {
      return 'Невірний формат ходу. Приклади: e4, Nf3, Bxe5, O-O.';
    }
    return '';
  },
  // Поля контактної форми
  name: (value) => (value.length < 3 ? 'Ім’я має містити щонайменше 3 символи.' : ''),
  email: (value) => {
    if (value === '') return 'Введіть адресу електронної пошти.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Email має містити «@» і домен, наприклад name@example.com.';
    return '';
  },
  message: (value) => (value.length < 10 ? 'Повідомлення має містити щонайменше 10 символів.' : ''),
};

// Показуємо помилку під полем і підсвічуємо поле
function setFieldError(field, message) {
  let error = field.parentElement.querySelector('.field-error');
  if (!error) {
    error = document.createElement('span');
    error.className = 'field-error';
    field.insertAdjacentElement('afterend', error);
  }
  if (!error.id) error.id = `${field.id || field.name}-error`;

  error.textContent = message;
  error.classList.add('is-visible');
  field.classList.add('is-invalid');
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', error.id);
}

// Прибираємо помилку
function clearFieldError(field) {
  const error = field.parentElement.querySelector('.field-error');
  if (error) error.classList.remove('is-visible');
  field.classList.remove('is-invalid');
  field.removeAttribute('aria-invalid');
}

// Перевірка одного поля; повертає true, якщо поле коректне
function validateField(field) {
  const rule = VALIDATION_RULES[field.name];
  if (!rule) return true;

  const message = rule(field.value.trim());
  if (message) {
    setFieldError(field, message);
    return false;
  }
  clearFieldError(field);
  return true;
}

// Перевірка всієї форми; фокус ставимо на перше некоректне поле
function validateForm(form) {
  let firstInvalid = null;
  Array.from(form.elements).forEach((field) => {
    if (!validateField(field) && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) firstInvalid.focus();
  return firstInvalid === null;
}

function removeFormResult(form) {
  const box = form.nextElementSibling;
  if (box && box.classList.contains('form-result')) box.remove();
}

function initFormSubmit() {
  document.querySelectorAll('form').forEach((form) => {
    form.noValidate = true;                     // валідацію виконує наш скрипт, а не браузер

    form.addEventListener('submit', (event) => {
      event.preventDefault();                   // забороняємо стандартну відправку
      removeFormResult(form);

      if (!validateForm(form)) return;          // є помилки — зупиняємось

      const data = readFormData(form);
      // зберігаємо ім’я користувача в localStorage
      const userName = data.nick || data.name;
      if (userName) {
        saveName(userName);
        showGreeting();
      }
      console.log('Форма відправлена:', form.getAttribute('action'));
      console.table(data);

      // Якщо це форма створення партії — передаємо параметри в URL і переходимо на game.html
      if (form.getAttribute('action') === 'game.html') {
        const params = new URLSearchParams();
        Object.entries(data).forEach(([key, val]) => {
          if (val !== '' && val !== false) params.set(key, String(val));
        });
        try {
          sessionStorage.setItem('pg-new-game', JSON.stringify(data));
        } catch (error) {
          // ігноруємо
        }
        window.location.href = `game.html?${params.toString()}`;
        return;
      }

      form.reset();                             // очищаємо форму
      showFormResult(form, data);               // «Форма успішно надіслана!»
    });

    // повторна перевірка під час введення: помилка зникає, щойно її виправлено
    form.addEventListener('input', (event) => {
      if (event.target.classList.contains('is-invalid')) validateField(event.target);
    });

    // при очищенні форми прибираємо повідомлення й помилки
    form.addEventListener('reset', () => {
      removeFormResult(form);
      form.querySelectorAll('.is-invalid').forEach(clearFieldError);
    });
  });
}

// Робота з localStorage: збереження імені користувача
const USERNAME_KEY = 'pg-username';

function getSavedName() {
  try {
    return localStorage.getItem(USERNAME_KEY) || '';
  } catch (error) {
    return '';
  }
}

function saveName(name) {
  try {
    localStorage.setItem(USERNAME_KEY, name);
  } catch (error) {
    // збереження недоступне — ігноруємо
  }
}

function forgetName() {
  try {
    localStorage.removeItem(USERNAME_KEY);
  } catch (error) {
    // ігноруємо
  }
}

// Підставляємо збережене ім’я в поля імені (форма створення партії, контактна форма)
function prefillSavedName() {
  const name = getSavedName();
  if (!name) return;
  document.querySelectorAll('input[name="nick"], input[name="name"]').forEach((field) => {
    if (!field.value) field.value = name;
  });
}

// Вітання у футері з кнопкою «Забути ім’я»
function showGreeting() {
  const footerText = document.querySelector('footer small');
  if (!footerText) return;

  let greeting = document.getElementById('greeting');
  const name = getSavedName();

  if (!name) {
    if (greeting) greeting.remove();
    return;
  }
  if (!greeting) {
    greeting = document.createElement('span');
    greeting.id = 'greeting';
    footerText.append(greeting);
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'link-btn';
  button.textContent = 'Забути ім’я';
  button.addEventListener('click', () => {
    forgetName();
    showGreeting();
  });

  greeting.replaceChildren(document.createTextNode(` Вітаємо, ${name}! `), button);
}

// ===== Інтерактивна шахова дошка (справжні правила шаху/мату + бот + таймери + вікно результату) =====
function initInteractiveBoard() {
  const boardTable = document.querySelector('table.board');
  if (!boardTable) return;

  const isLevelPage = Boolean(document.querySelector('[aria-labelledby="task"]'));
  const moveInput = document.getElementById('move');
  const movesList = document.querySelector('[aria-labelledby="moves"] ol');
  const turnText = Array.from(document.querySelectorAll('[aria-labelledby="players"] p'))
    .find((p) => p.textContent.includes('Зараз ходять'));
  const resultSection = document.querySelector('[aria-labelledby="result"]');

  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const PIECE_MAP = {
    '♚': { type: 'K', letter: 'K', name: 'король' },
    '♛': { type: 'Q', letter: 'Q', name: 'ферзь' },
    '♜': { type: 'R', letter: 'R', name: 'тура' },
    '♝': { type: 'B', letter: 'B', name: 'слон' },
    '♞': { type: 'N', letter: 'N', name: 'кінь' },
    '♟': { type: 'P', letter: '',  name: 'пішак' },
  };

  const INITIAL_SETUP = [
    ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'],
    ['♟︎', '♟︎', '♟︎', '♟︎', '♟︎', '♟︎', '♟︎', '♟︎'],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['♟︎', '♟︎', '♟︎', '♟︎', '♟︎', '♟︎', '♟︎', '♟︎'],
    ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'],
  ];

  const rows = Array.from(boardTable.querySelectorAll('tbody tr'));
  const cells = rows.map((tr) => Array.from(tr.querySelectorAll('td')));

  let currentTurn = 'w';
  let playerColor = 'w';
  let vsBot = false;
  let botLevel = 'medium';
  let gameOver = false;
  let selectedCell = null;
  let legalTargets = [];

  // Таймери гравців
  let whiteSeconds = 0;
  let blackSeconds = 0;
  let timerId = null;

  const playerRows = document.querySelectorAll('[aria-labelledby="players"] tbody tr');
  const blackTimeEl = playerRows[0]?.querySelector('time') || null;
  const whiteTimeEl = playerRows[1]?.querySelector('time') || null;

  function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function updateClockDOM() {
    if (whiteTimeEl) {
      whiteTimeEl.textContent = formatTime(whiteSeconds);
      whiteTimeEl.dateTime = `PT${Math.floor(whiteSeconds / 60)}M${whiteSeconds % 60}S`;
    }
    if (blackTimeEl) {
      blackTimeEl.textContent = formatTime(blackSeconds);
      blackTimeEl.dateTime = `PT${Math.floor(blackSeconds / 60)}M${blackSeconds % 60}S`;
    }
  }

  function startClock() {
    stopClock();
    timerId = setInterval(() => {
      if (gameOver) {
        stopClock();
        return;
      }
      if (currentTurn === 'w') {
        whiteSeconds += 1;
      } else {
        blackSeconds += 1;
      }
      updateClockDOM();
    }, 1000);
  }

  function stopClock() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  // Модальне вікно результату посеред екрана
  function closeGameModal() {
    const existing = document.getElementById('pg-game-modal');
    if (existing) existing.remove();
  }

  function showGameModal(title, message) {
    closeGameModal();
    const backdrop = document.createElement('div');
    backdrop.id = 'pg-game-modal';
    backdrop.className = 'game-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');

    const modal = document.createElement('div');
    modal.className = 'game-modal';

    const h2 = document.createElement('h2');
    h2.textContent = title;

    const p = document.createElement('p');
    p.textContent = message;

    const actions = document.createElement('div');
    actions.className = 'game-modal-actions';

    const rematchBtn = document.createElement('button');
    rematchBtn.type = 'button';
    rematchBtn.textContent = 'Реванш';
    rematchBtn.addEventListener('click', () => {
      closeGameModal();
      resetToStartPosition(gameSettings || { mode: 'bot', level: 'medium', color: 'white' });
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-secondary';
    closeBtn.textContent = 'Переглянути дошку';
    closeBtn.addEventListener('click', closeGameModal);

    actions.append(rematchBtn, closeBtn);
    modal.append(h2, p, actions);
    backdrop.append(modal);

    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) closeGameModal();
    });

    document.body.append(backdrop);
    rematchBtn.focus();
  }

  function readGameSettings() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('mode')) {
      return {
        nick: urlParams.get('nick') || '',
        mode: urlParams.get('mode') || 'bot',
        level: urlParams.get('level') || 'medium',
        color: urlParams.get('color') || 'white',
        time: urlParams.get('time') || '10',
      };
    }
    try {
      const raw = sessionStorage.getItem('pg-new-game');
      if (raw) return JSON.parse(raw);
    } catch (error) {
      // ігноруємо
    }
    return null;
  }

  const gameSettings = readGameSettings();

  function resetToStartPosition(settings) {
    closeGameModal();
    gameOver = false;
    currentTurn = 'w';
    whiteSeconds = 0;
    blackSeconds = 0;
    updateClockDOM();
    clearHighlights();

    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const td = cells[r][c];
        const char = INITIAL_SETUP[r][c];
        if (!char) {
          td.replaceChildren();
          continue;
        }
        const isBlack = r <= 1;
        const span = document.createElement('span');
        span.className = isBlack ? 'b' : 'w';
        span.textContent = char;
        td.replaceChildren(span);
      }
    }

    if (movesList) movesList.replaceChildren();
    if (moveInput) moveInput.value = '';

    const chosenColor = settings?.color || 'white';
    playerColor = chosenColor === 'random'
      ? (Math.random() < 0.5 ? 'w' : 'b')
      : (chosenColor === 'black' ? 'b' : 'w');

    vsBot = settings?.mode === 'bot';
    botLevel = settings?.level || 'medium';

    const levelNames = { easy: 'Початківець', medium: 'Середній', hard: 'Сильний' };
    const playerName = settings?.nick || getSavedName() || 'Гість';
    const opponentName = vsBot ? `Бот (${levelNames[botLevel] || 'Середній'})` : 'Друг';

    if (playerRows.length >= 2) {
      const blackCell = playerRows[0].querySelector('td');
      const whiteCell = playerRows[1].querySelector('td');
      if (blackCell) blackCell.textContent = playerColor === 'b' ? playerName : opponentName;
      if (whiteCell) whiteCell.textContent = playerColor === 'w' ? playerName : opponentName;
    }

    if (turnText) turnText.textContent = 'Зараз ходять: білі.';
    startClock();

    if (vsBot && playerColor === 'b') {
      setTimeout(makeBotMove, 500);
    }
  }

  // Зчитуємо поточний стан дошки в легку 8x8 матрицю для розрахунку шахів і мату
  function getBoardState() {
    return cells.map((row) => row.map((td) => {
      const span = td.querySelector('span');
      if (!span) return null;
      const color = span.classList.contains('w') ? 'w' : 'b';
      const rawChar = span.textContent.replace('\uFE0E', '').trim();
      const info = PIECE_MAP[rawChar];
      return info ? { color, type: info.type, letter: info.letter, span } : null;
    }));
  }

  function getPieceAt(r, c) {
    if (r < 0 || r > 7 || c < 0 || c > 7) return null;
    const span = cells[r][c].querySelector('span');
    if (!span) return null;
    const color = span.classList.contains('w') ? 'w' : 'b';
    const rawChar = span.textContent.replace('\uFE0E', '').trim();
    const info = PIECE_MAP[rawChar];
    return info ? { color, span, ...info } : null;
  }

  function toAlgebraic(r, c) {
    return `${FILES[c]}${8 - r}`;
  }

  // Псевдолегальні ходи на переданій матриці board
  function getPseudoMovesOnBoard(board, r, c) {
    const piece = board[r][c];
    if (!piece) return [];
    const moves = [];

    const addIfValid = (nr, nc) => {
      if (nr < 0 || nr > 7 || nc < 0 || nc > 7) return false;
      const target = board[nr][nc];
      if (!target) {
        moves.push({ r: nr, c: nc, capture: false });
        return true;
      }
      if (target.color !== piece.color) {
        moves.push({ r: nr, c: nc, capture: true });
      }
      return false;
    };

    const slide = (dirs) => {
      dirs.forEach(([dr, dc]) => {
        let nr = r + dr;
        let nc = c + dc;
        while (addIfValid(nr, nc)) {
          nr += dr;
          nc += dc;
        }
      });
    };

    if (piece.type === 'P') {
      const dir = piece.color === 'w' ? -1 : 1;
      const startRow = piece.color === 'w' ? 6 : 1;
      if (r + dir >= 0 && r + dir < 8 && !board[r + dir][c]) {
        moves.push({ r: r + dir, c, capture: false });
        if (r === startRow && !board[r + dir * 2][c]) {
          moves.push({ r: r + dir * 2, c, capture: false });
        }
      }
      [-1, 1].forEach((dc) => {
        const nr = r + dir;
        const nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const target = board[nr][nc];
          if (target && target.color !== piece.color) {
            moves.push({ r: nr, c: nc, capture: true });
          }
        }
      });
    } else if (piece.type === 'N') {
      [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]
        .forEach(([dr, dc]) => addIfValid(r + dr, c + dc));
    } else if (piece.type === 'B') {
      slide([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
    } else if (piece.type === 'R') {
      slide([[-1, 0], [1, 0], [0, -1], [0, 1]]);
    } else if (piece.type === 'Q') {
      slide([[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]);
    } else if (piece.type === 'K') {
      [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
        .forEach(([dr, dc]) => addIfValid(r + dr, c + dc));
    }

    return moves;
  }

  // Перевіряємо, чи стоїть король кольору color під шахом на матриці board
  function isKingInCheck(board, color) {
    let kingPos = null;
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const p = board[r][c];
        if (p && p.color === color && p.type === 'K') {
          kingPos = { r, c };
          break;
        }
      }
      if (kingPos) break;
    }
    if (!kingPos) return false;

    const enemy = color === 'w' ? 'b' : 'w';
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const p = board[r][c];
        if (p && p.color === enemy) {
          const attacks = getPseudoMovesOnBoard(board, r, c);
          if (attacks.some((m) => m.r === kingPos.r && m.c === kingPos.c)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  // Строго легальні ходи (не залишають свого короля під шахом і не б'ють ворожого короля)
  function getLegalMovesOnBoard(board, r, c) {
    const piece = board[r][c];
    if (!piece) return [];

    return getPseudoMovesOnBoard(board, r, c).filter((move) => {
      const target = board[move.r][move.c];
      if (target && target.type === 'K') return false; // короля не б'ють

      const copy = board.map((row) => row.slice());
      copy[move.r][move.c] = piece;
      copy[r][c] = null;
      return !isKingInCheck(copy, piece.color);
    });
  }

  function hasAnyLegalMoves(board, color) {
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        if (board[r][c]?.color === color && getLegalMovesOnBoard(board, r, c).length > 0) {
          return true;
        }
      }
    }
    return false;
  }

  function clearHighlights() {
    cells.flat().forEach((td) => {
      td.classList.remove('is-selected', 'legal-move', 'legal-capture');
    });
    selectedCell = null;
    legalTargets = [];
  }

  function selectSquare(r, c) {
    if (gameOver) return;
    if (vsBot && currentTurn !== playerColor) return;

    clearHighlights();
    const piece = getPieceAt(r, c);
    if (!piece || piece.color !== currentTurn) return;

    selectedCell = { r, c, piece };
    cells[r][c].classList.add('is-selected');

    const board = getBoardState();
    legalTargets = getLegalMovesOnBoard(board, r, c);
    legalTargets.forEach((m) => {
      cells[m.r][m.c].classList.add(m.capture ? 'legal-capture' : 'legal-move');
    });
  }

  function makeMove(from, to) {
    if (gameOver) return;

    const destSquare = toAlgebraic(to.r, to.c);
    const fromFile = FILES[from.c];
    let notation = from.piece.type === 'P'
      ? (to.capture ? `${fromFile}x${destSquare}` : destSquare)
      : `${from.piece.letter}${to.capture ? 'x' : ''}${destSquare}`;

    if (from.piece.type === 'P' && (to.r === 0 || to.r === 7)) {
      from.piece.span.textContent = '♛';
      notation += '=Q';
    }

    cells[to.r][to.c].replaceChildren(from.piece.span);
    clearHighlights();

    const nextTurn = currentTurn === 'w' ? 'b' : 'w';
    const boardAfter = getBoardState();
    const opponentInCheck = isKingInCheck(boardAfter, nextTurn);
    const opponentHasMoves = hasAnyLegalMoves(boardAfter, nextTurn);

    if (opponentInCheck && !opponentHasMoves) {
      notation += '#';
    } else if (opponentInCheck) {
      notation += '+';
    }

    if (moveInput) {
      moveInput.value = notation;
      clearFieldError(moveInput);
    }

    if (movesList) {
      if (currentTurn === 'w') {
        const li = document.createElement('li');
        li.textContent = notation;
        movesList.append(li);
      } else {
        const lastLi = movesList.lastElementChild;
        if (lastLi) lastLi.textContent += ` ${notation}`;
      }
    }

    // Перевірка задачі на сторінці level.html
    if (isLevelPage && resultSection) {
      const resultText = resultSection.querySelector('p');
      const labor = window.CURRENT_LABOR || { id: 1, solution: 'Ra8', solutionDisplay: 'Ra8#' };
      const cleanNotation = notation.replace(/[+#]/g, '');
      const cleanSolution = labor.solution.replace(/[+#]/g, '');

      if (cleanNotation === cleanSolution) {
        gameOver = true;
        markLaborCompleted(labor.id);
        const nextLabor = LABORS_DATA.find((l) => l.id === labor.id + 1);
        if (resultText) {
          if (nextLabor) {
            resultText.innerHTML = `<strong>Перемога! ${labor.solutionDisplay} — правильний хід!</strong> Подвиг ${labor.id} виконано.<br><a class="btn" href="level.html?id=${nextLabor.id}" style="margin-top:.6rem">Подвиг ${nextLabor.id}. ${nextLabor.title} →</a>`;
          } else {
            resultText.innerHTML = `<strong>Вітаємо! ${labor.solutionDisplay} — ви пройшли всі 12 подвигів Геракла!</strong><br><a class="btn" href="progress.html" style="margin-top:.6rem">Переглянути мій прогрес</a>`;
          }
        }
        return;
      } else if (resultText) {
        resultText.innerHTML = `Зроблено хід <strong>${notation}</strong>, але це не розв’язок. <a href="level.html?id=${labor.id}">Спробувати ще раз</a>.`;
      }
    }

    // Мат — гра завершується миттєво без з'їдання короля!
    if (!opponentHasMoves) {
      gameOver = true;
      stopClock();
      if (opponentInCheck) {
        const winnerName = currentTurn === 'w' ? 'білі' : 'чорні';
        const winTime = formatTime(currentTurn === 'w' ? whiteSeconds : blackSeconds);
        if (turnText) turnText.innerHTML = `<strong>Мат! Перемогли ${winnerName}.</strong>`;
        showGameModal(`Мат! Перемогли ${winnerName}`, `Вирішальний хід: ${notation}. Час переможця: ${winTime}.`);
      } else {
        if (turnText) turnText.innerHTML = '<strong>Пат! Партія завершилася внічию.</strong>';
        showGameModal('Пат — нічия!', 'У сторони, чий хід, немає жодного можливого ходу, але шаху немає.');
      }
      return;
    }

    // Передаємо чергу ходу
    currentTurn = nextTurn;
    if (turnText) {
      turnText.textContent = opponentInCheck
        ? `Зараз ходять: ${currentTurn === 'w' ? 'білі' : 'чорні'} (Шах!).`
        : `Зараз ходять: ${currentTurn === 'w' ? 'білі' : 'чорні'}.`;
    }

    if (!isLevelPage && vsBot && currentTurn !== playerColor && !gameOver) {
      setTimeout(makeBotMove, 500);
    }
  }

  function makeBotMove() {
    if (gameOver || currentTurn === playerColor) return;

    const board = getBoardState();
    const allMoves = [];
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const piece = getPieceAt(r, c);
        if (piece && piece.color === currentTurn) {
          getLegalMovesOnBoard(board, r, c).forEach((to) => {
            allMoves.push({ from: { r, c, piece }, to });
          });
        }
      }
    }

    if (allMoves.length === 0) return;

    const captures = allMoves.filter((m) => m.to.capture);
    const pool = (botLevel !== 'easy' && captures.length > 0) ? captures : allMoves;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    makeMove(chosen.from, chosen.to);
  }

  cells.forEach((rowCells, r) => {
    rowCells.forEach((td, c) => {
      td.addEventListener('click', () => {
        const targetMove = legalTargets.find((m) => m.r === r && m.c === c);
        if (selectedCell && targetMove) {
          makeMove(selectedCell, targetMove);
          return;
        }
        if (selectedCell && selectedCell.r === r && selectedCell.c === c) {
          clearHighlights();
          return;
        }
        selectSquare(r, c);
      });
    });
  });

  const actionButtons = Array.from(document.querySelectorAll('[aria-labelledby="actions"] button'));
  actionButtons.forEach((btn) => {
    const label = btn.textContent.trim();
    if (label.includes('Перевернути')) {
      btn.addEventListener('click', () => {
        const tbody = boardTable.querySelector('tbody');
        Array.from(tbody.querySelectorAll('tr')).reverse().forEach((tr) => tbody.append(tr));
      });
    } else if (label.includes('Нова гра') || label.includes('Реванш')) {
      btn.addEventListener('click', () => resetToStartPosition(gameSettings || { mode: 'bot', level: 'medium', color: 'white' }));
    } else if (label.includes('Здатися')) {
      btn.addEventListener('click', () => {
        if (gameOver) return;
        gameOver = true;
        stopClock();
        clearHighlights();
        if (turnText) turnText.innerHTML = '<strong>Ви здалися. Партію завершено.</strong>';
        showGameModal('Партію завершено', 'Ви здалися. Перемога зарахована супернику.');
      });
    } else if (label.includes('нічию')) {
      btn.addEventListener('click', () => {
        if (gameOver) return;
        gameOver = true;
        stopClock();
        clearHighlights();
        if (turnText) turnText.innerHTML = '<strong>Партія завершилася внічию.</strong>';
        showGameModal('Нічия!', 'Партію завершено за взаємною згодою.');
      });
    }
  });

  if (!isLevelPage && gameSettings) {
    resetToStartPosition(gameSettings);
  } else if (!isLevelPage) {
    whiteSeconds = 0;
    blackSeconds = 0;
    updateClockDOM();
    startClock();
  }
}

// ===== Кампанія «12 подвигів Геракла» (level.html, learn.html, progress.html) =====
const PROGRESS_KEY = 'pg-labors-completed';

const LABORS_DATA = [
  {
    id: 1,
    title: 'Немейський лев',
    task: 'Білі починають і ставлять мат в один хід.',
    solution: 'Ra8',
    solutionDisplay: 'Ra8#',
    hint: 'Чорний король замкнений власними пішаками. Куди можна поставити туру, щоб вона била весь останній ряд?',
    myth: [
      'У долині міста Немея оселився лев, якого не брала жодна зброя: стріли відскакували від його шкури. Цар Еврісфей наказав Гераклові вбити звіра. Герой зрозумів, що зброя тут марна, і переміг лева власними руками, задушивши його.',
      'Урок цього подвигу простий: якщо сила не допомагає, потрібен розрахунок. Саме так і працюють шахи.'
    ],
    heroTitle: 'Геракл',
    heroImg: 'images/heroes/heracles.svg',
    heroAlt: 'Геракл зі шкурою лева та булавою',
    heroDesc: 'Найсильніший із героїв Давньої Греції, син Зевса й смертної жінки Алкмени. У грі пішаки носять його ім’я: як і Геракл, вони рухаються вперед крок за кроком і можуть стати кимось більшим.',
    caption: 'Задача: білі починають і ставлять мат в один хід. Білі: король g1, тура a1. Чорні: король g8, пішаки f7, g7, h7.',
    pieces: [
      { sq: 'g8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'f7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'g7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'h7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
      { sq: 'a1', color: 'w', char: '♜', title: 'біла тура' },
    ],
  },
  {
    id: 2,
    title: 'Лернейська гідра',
    task: 'Білі починають і ставлять мат в один хід за допомогою ферзя.',
    solution: 'Qg7',
    solutionDisplay: 'Qg7#',
    hint: 'Ферзь може підійти впритул до чорного короля на g7, якщо його захищає білий слон із c3.',
    myth: [
      'У болотах Лерни жила багатоголова гідра: на місці кожної відрубаної голови виростали дві нові. Геракл покликав на допомогу племінника Іолая, який припікав шиї чудовиська смолоскипами, не даючи головам відрости.',
      'Так і в шахах: одна фігура атакує, а інша прикриває її та відрізає шляхи відступу.'
    ],
    heroTitle: 'Афіна',
    heroImg: 'images/heroes/athena.svg',
    heroAlt: 'Афіна в шоломі зі списом і щитом із головою Медузи',
    heroDesc: 'Богиня мудрості й справедливої війни, покровителька Геракла. На дошці вона веде ферзя — найсильнішу фігуру, яка поєднує силу тури й слона.',
    caption: 'Задача: мат в один хід. Білі: король g1, ферзь d4, слон c3. Чорні: король g8, тура f8, пішак h7.',
    pieces: [
      { sq: 'g8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'f8', color: 'b', char: '♜', title: 'чорна тура' },
      { sq: 'h7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'd4', color: 'w', char: '♛', title: 'білий ферзь' },
      { sq: 'c3', color: 'w', char: '♝', title: 'білий слон' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
    ],
  },
  {
    id: 3,
    title: 'Керинейська лань',
    task: 'Стрімкий стрибок Пегаса: білі ставлять спертий мат в один хід.',
    solution: 'Nf7',
    solutionDisplay: 'Nf7#',
    hint: 'Чорний король на h8 затиснутий власними фігурами на g8 і g7. Яка фігура вміє перестрибувати перешкоди?',
    myth: [
      'Цілий рік Геракл переслідував швидконогу золоторогу лань богині Артеміди, не бажаючи поранити священну тварину. Лише влучний постріл у мить стрибка дозволив упіймати її живою.',
      'Кінь у шахах діє так само: перестрибує через власні та ворожі фігури й завдає несподіваного удару.'
    ],
    heroTitle: 'Пегас',
    heroImg: 'images/heroes/pegasus.svg',
    heroAlt: 'Пегас: крилатий кінь на постаменті',
    heroDesc: 'Крилатий кінь, народжений із крові Медузи Горгони. Єдина фігура на шаховій дошці, яка перестрибує інші фігури.',
    caption: 'Задача: спертий мат в один хід. Білі: король g1, кінь g5. Чорні: король h8, тура g8, пішаки g7, h7.',
    pieces: [
      { sq: 'h8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'g8', color: 'b', char: '♜', title: 'чорна тура' },
      { sq: 'g7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'h7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'g5', color: 'w', char: '♞', title: 'білий кінь' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
    ],
  },
  {
    id: 4,
    title: 'Еріманфський вепр',
    task: 'Заженіть вепра у снігову пастку: білі ставлять мат в один хід.',
    solution: 'Bf6',
    solutionDisplay: 'Bf6#',
    hint: 'Чорний король на h8 позбавлений полів відступу завдяки білому королю на f7. Потрібен удар по великій діагоналі.',
    myth: [
      'Величезний вепр із гори Еріманф спустошував поля Аркадії. Геракл вигнав звіра з лісу в глибокі снігові замети, де той втратив швидкість, зв’язав його і приніс живим до Мікен.',
      'Обмеження рухливості фігур суперника — головний прийом позиційної гри.'
    ],
    heroTitle: 'Аполлон',
    heroImg: 'images/heroes/apollo.svg',
    heroAlt: 'Аполлон із лавровим вінком і лірою',
    heroDesc: 'Бог світла, мистецтв і влучної стрільби з лука. На дошці він керує слоном, чий удар пронизує діагоналі мов сонячний промінь.',
    caption: 'Задача: мат в один хід. Білі: король f7, слон d4. Чорні: король h8, пішак h7.',
    pieces: [
      { sq: 'h8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'h7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'f7', color: 'w', char: '♚', title: 'білий король' },
      { sq: 'd4', color: 'w', char: '♝', title: 'білий слон' },
    ],
  },
  {
    id: 5,
    title: 'Авгієві стайні',
    task: 'Розчистіть лінію одним потужним потоком: мат в один хід.',
    solution: 'Re8',
    solutionDisplay: 'Re8#',
    hint: 'Дві тури діють як дві річки — Алфей і Пеней. Одна відрізає 7-му горизонталь, інша б’є по 8-й.',
    myth: [
      'Цар Авгій мав незліченні стада, але його стайні не чистили тридцять років. Геракл не став працювати лопатою — він спрямував у стайні води двох річок, і потік очистив усе за один день.',
      'Так само здвоєні тури захоплюють відкриті лінії й змітають оборону.'
    ],
    heroTitle: 'Атлант',
    heroImg: 'images/heroes/atlas.svg',
    heroAlt: 'Атлант тримає небесне склепіння',
    heroDesc: 'Могутній титан, який тримає на плечах небо. У шахах він уособлює туру — непохитну опору флангів і відкритих вертикалей.',
    caption: 'Задача: лінійний мат в один хід. Білі: король g1, тури a7 і e1. Чорні: король g8.',
    pieces: [
      { sq: 'g8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'a7', color: 'w', char: '♜', title: 'біла тура' },
      { sq: 'e1', color: 'w', char: '♜', title: 'біла тура' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
    ],
  },
  {
    id: 6,
    title: 'Стимфалійські птахи',
    task: 'Збийте хижу зграю з неба: білі ставлять мат в один хід.',
    solution: 'Qh7',
    solutionDisplay: 'Qh7#',
    hint: 'Ферзь із d3 може дістатися клітинки h7, де його захистить білий кінь із g5.',
    myth: [
      'Над Стимфалійським озером кружляли хижі птахи з бронзовими дзьобами й пір’ям-стрілами. Афіна дала Гераклові мідні тріскачки: їхній гуркіт злякав птахів у небо, де герой перестріляв їх з лука.',
      'Злагоджена атака ферзя й коня створює загрози, від яких немає порятунку.'
    ],
    heroTitle: 'Персей',
    heroImg: 'images/heroes/perseus.svg',
    heroAlt: 'Персей у шоломі з крильцями та мечем',
    heroDesc: 'Син Зевса, переможець Медузи Горгони. Один із восьми героїв-пішаків, що долають поле крок за кроком.',
    caption: 'Задача: мат в один хід. Білі: король g1, ферзь d3, кінь g5. Чорні: король g8, пішак f7.',
    pieces: [
      { sq: 'g8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'f7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'd3', color: 'w', char: '♛', title: 'білий ферзь' },
      { sq: 'g5', color: 'w', char: '♞', title: 'білий кінь' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
    ],
  },
  {
    id: 7,
    title: 'Критський бик',
    task: 'Приборкайте розлюченого бика в центрі дошки: мат в один хід.',
    solution: 'Qd7',
    solutionDisplay: 'Qd7#',
    hint: 'Чорний король на e8 затиснутий власними фігурами. Поставте ферзя прямо перед ним під захистом слона з c6.',
    myth: [
      'Посейдон послав цареві Міносу прекрасного бика, але той не приніс його в жертву, і звір оскаженів. Геракл приборкав бика голими руками й переправив через море.',
      'Контроль центру дозволяє затиснути короля суперника просто на його початковому полі.'
    ],
    heroTitle: 'Тесей',
    heroImg: 'images/heroes/theseus.svg',
    heroAlt: 'Тесей із мечем і щитом із лабіринтом',
    heroDesc: 'Афінський герой, який здолав Мінотавра у Критському лабіринті. На дошці він очолює один із центральних пішаків.',
    caption: 'Задача: мат в один хід. Білі: король g1, ферзь d4, слон c6. Чорні: король e8, слон d8, пішак f7.',
    pieces: [
      { sq: 'e8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'd8', color: 'b', char: '♝', title: 'чорний слон' },
      { sq: 'f7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'd4', color: 'w', char: '♛', title: 'білий ферзь' },
      { sq: 'c6', color: 'w', char: '♝', title: 'білий слон' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
    ],
  },
  {
    id: 8,
    title: 'Коні Діомеда',
    task: 'Перехопіть стрімку атаку: білі ставлять мат в один хід.',
    solution: 'Rd8',
    solutionDisplay: 'Rd8#',
    hint: 'Тура на d1 бачить усю вертикаль d до самої 8-ї горизонталі, а слон із g5 прикриває поле f6.',
    myth: [
      'Фракійський цар Діомед тримав лютих коней, прикутих залізними ланцюгами. Геракл переміг жорстокого царя та приборкав табун.',
      'Відкрита вертикаль у руках тури — це прямий шлях у тил суперника.'
    ],
    heroTitle: 'Діомед',
    heroImg: 'images/heroes/diomedes.svg',
    heroAlt: 'Діомед у шоломі зі списом і щитом',
    heroDesc: 'Відважний воїн Троянської війни, улюбленець Афіни. У Pallas’ Gambit його ім’я носить один із героїв-пішаків.',
    caption: 'Задача: мат в один хід. Білі: король g1, тура d1, слон g5. Чорні: король e8, пішаки d7, f7.',
    pieces: [
      { sq: 'e8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'd7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'f7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'd1', color: 'w', char: '♜', title: 'біла тура' },
      { sq: 'g5', color: 'w', char: '♝', title: 'білий слон' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
    ],
  },
  {
    id: 9,
    title: 'Пояс Іполіти',
    task: 'Прорвіть стрій амазонок пішаком: перетворіть його з матом!',
    solution: 'c8=Q',
    solutionDisplay: 'c8=Q#',
    hint: 'Пішак на c7 за крок від перетворення. Просуньте його на c8, щоб він став ферзем!',
    myth: [
      'Геракл вирушив у країну амазонок по золотий пояс цариці Іполіти — дарунок бога війни Ареса. Після запеклої битви герой здобув пояс.',
      'Пішак, що дійшов до восьмої горизонталі, перетворюється на ферзя й вирішує долю партії.'
    ],
    heroTitle: 'Ахілл',
    heroImg: 'images/heroes/achilles.svg',
    heroAlt: 'Ахілл у шоломі з гребенем, списом і щитом',
    heroDesc: 'Найславетніший воїн Троянської війни. Як і Ахілл, звичайний пішак здатний змінити хід усієї битви.',
    caption: 'Задача: перетворення пішака з матом в один хід. Білі: король g1, пішак c7, тура a7. Чорні: король g8, пішаки g7, h7.',
    pieces: [
      { sq: 'g8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'g7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'h7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'c7', color: 'w', char: '♟︎', title: 'білий пішак' },
      { sq: 'a7', color: 'w', char: '♜', title: 'біла тура' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
    ],
  },
  {
    id: 10,
    title: 'Корови Геріона',
    task: 'Подолайте триголового велетня: білі ставлять мат в один хід.',
    solution: 'Qf8',
    solutionDisplay: 'Qf8#',
    hint: 'Чорний король на h8 затиснутий у кутку, а поле g7 контролює білий слон із d4.',
    myth: [
      'На краю світу, на острові Еріфія, велетень Геріон із трьома тулубами пас червоних корів. Геракл подолав двоголового пса Орфа, велетня Еврітіона та самого Геріона.',
      'Навіть найміцніша фортеця падає, коли слон і ферзь б’ють в одну точку.'
    ],
    heroTitle: 'Одіссей',
    heroImg: 'images/heroes/odysseus.svg',
    heroAlt: 'Одіссей у шапці з луком за спиною',
    heroDesc: 'Хитромудрий цар Ітаки, автор задуму Троянського коня. Уособлює точний тактичний розрахунок.',
    caption: 'Задача: мат в один хід. Білі: король g1, ферзь f3, слон d4. Чорні: король h8, пішак h7.',
    pieces: [
      { sq: 'h8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'h7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'f3', color: 'w', char: '♛', title: 'білий ферзь' },
      { sq: 'd4', color: 'w', char: '♝', title: 'білий слон' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
    ],
  },
  {
    id: 11,
    title: 'Яблука Гесперид',
    task: 'За підтримки титана Атланта поставте мат в один хід.',
    solution: 'Rh8',
    solutionDisplay: 'Rh8#',
    hint: 'Тура на h1 атакує по вертикалі h, а кінь із f6 забирає у чорного короля поле g8.',
    myth: [
      'Щоб дістати золоті яблука з саду Гесперид, Геракл попросив титана Атланта принести їх, а сам тим часом узяв на свої плечі небесне склепіння.',
      'Взаємодія тури й коня створює матову сітку без жодної шпарини.'
    ],
    heroTitle: 'Ясон',
    heroImg: 'images/heroes/jason.svg',
    heroAlt: 'Ясон із мечем і золотим руном',
    heroDesc: 'Ватажок аргонавтів, який здобув Золоте руно. На дошці він — один із героїв-пішаків.',
    caption: 'Задача: мат в один хід. Білі: король g1, тура h1, кінь f6. Чорні: король h8, пішак g7.',
    pieces: [
      { sq: 'h8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'g7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'h1', color: 'w', char: '♜', title: 'біла тура' },
      { sq: 'f6', color: 'w', char: '♞', title: 'білий кінь' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
    ],
  },
  {
    id: 12,
    title: 'Кербер',
    task: 'Фінальний подвиг у царстві Аїда: білі ставлять мат в один хід!',
    solution: 'Qxf7',
    solutionDisplay: 'Qxf7#',
    hint: 'Заберіть ферзем пішака на f7 — його захищає слон із c4, а чорному королю нікуди тікати!',
    myth: [
      'Останній і найважчий наказ — спуститися в підземне царство Аїда та вивести на світло триголового пса Кербера без зброї. Геракл приборкав стража підземного світу й завершив усі дванадцять подвигів.',
      'Вітаємо! Ви пройшли шлях героя й опанували основні матові конструкції.'
    ],
    heroTitle: 'Зевс та Орфей',
    heroImg: 'images/heroes/zeus.svg',
    heroAlt: 'Зевс у короні з блискавкою в руці',
    heroDesc: 'Зевс — володар Олімпу й король на дошці; Орфей — співець, який теж спускався в підземне царство. Разом вони завершують пантеон героїв Pallas’ Gambit.',
    caption: 'Задача: фінальний мат в один хід. Білі: король g1, ферзь f3, слон c4. Чорні: король g8, тура f8, пішаки f7, g7, h7.',
    pieces: [
      { sq: 'g8', color: 'b', char: '♚', title: 'чорний король' },
      { sq: 'f8', color: 'b', char: '♜', title: 'чорна тура' },
      { sq: 'f7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'g7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'h7', color: 'b', char: '♟︎', title: 'чорний пішак' },
      { sq: 'f3', color: 'w', char: '♛', title: 'білий ферзь' },
      { sq: 'c4', color: 'w', char: '♝', title: 'білий слон' },
      { sq: 'g1', color: 'w', char: '♚', title: 'білий король' },
    ],
  },
];

function getCompletedLabors() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (error) {
    return [];
  }
}

function markLaborCompleted(id) {
  const completed = getCompletedLabors();
  if (!completed.includes(id)) {
    completed.push(id);
    completed.sort((a, b) => a - b);
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(completed));
    } catch (error) {
      // ігноруємо
    }
  }
}

function resetLaborsProgress() {
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch (error) {
    // ігноруємо
  }
}

function getMaxUnlockedLabor() {
  const completed = getCompletedLabors();
  let maxUnlocked = 1;
  for (let i = 1; i <= 12; i += 1) {
    if (completed.includes(i)) {
      maxUnlocked = Math.min(12, i + 1);
    } else {
      break;
    }
  }
  return maxUnlocked;
}

function initCampaign() {
  const completed = getCompletedLabors();
  const maxUnlocked = getMaxUnlockedLabor();

  // 1. Сторінка learn.html: оновлюємо прогрес-бар і картки подвигів
  const learnList = document.querySelector('section.cards[aria-labelledby="list"]');
  if (learnList) {
    const label = document.querySelector('label[for="done"]');
    const bar = document.getElementById('done');
    if (label) label.textContent = `Пройдено подвигів: ${completed.length} з 12`;
    if (bar) {
      bar.value = completed.length;
      bar.textContent = `${completed.length} з 12`;
    }

    const cards = Array.from(learnList.querySelectorAll('article'));
    cards.forEach((card, index) => {
      const labor = LABORS_DATA[index];
      if (!labor) return;
      const h3 = card.querySelector('h3');
      const statusStrong = card.querySelector('p:last-of-type strong');
      const isDone = completed.includes(labor.id);
      const isOpen = labor.id <= maxUnlocked;

      if (h3) {
        if (isOpen) {
          h3.innerHTML = `Подвиг ${labor.id}. <a href="level.html?id=${labor.id}">${labor.title}</a>`;
        } else {
          h3.textContent = `Подвиг ${labor.id}. ${labor.title}`;
        }
      }
      if (statusStrong) {
        statusStrong.textContent = isDone ? 'Пройдено' : (isOpen ? 'Відкрито' : 'Закрито');
      }
    });
  }

  // 2. Сторінка progress.html: оновлюємо таблицю подвигів, лічильник довідок і кнопку скидання
  const learnBar = document.getElementById('learn-bar');
  if (learnBar) {
    const label = document.querySelector('label[for="learn-bar"]');
    if (label) label.textContent = `Пройдено подвигів: ${completed.length} з 12`;
    learnBar.value = completed.length;
    learnBar.textContent = `${completed.length} з 12`;

    const rows = document.querySelectorAll('section[aria-labelledby="learn-h"] tbody tr');
    rows.forEach((tr, index) => {
      const labor = LABORS_DATA[index];
      if (!labor) return;
      const nameTd = tr.children[1];
      const stateTd = tr.children[2];
      const isDone = completed.includes(labor.id);
      const isOpen = labor.id <= maxUnlocked;

      if (nameTd && isOpen) {
        nameTd.innerHTML = `<a href="level.html?id=${labor.id}">${labor.title}</a>`;
      }
      if (stateTd) {
        stateTd.textContent = isDone ? 'Пройдено' : (isOpen ? 'Відкрито' : 'Закрито');
      }
    });

    // Відкриті довідки про героїв
    const refsSection = document.querySelector('section[aria-labelledby="refs"]');
    if (refsSection) {
      const countP = refsSection.querySelector('p');
      const ul = refsSection.querySelector('ul');
      const unlockedHeroes = LABORS_DATA.filter((l) => completed.includes(l.id));
      if (countP) {
        countP.textContent = `Відкрито ${unlockedHeroes.length} з 12 довідок за проходження подвигів.`;
      }
      if (ul && unlockedHeroes.length > 0) {
        ul.replaceChildren();
        unlockedHeroes.forEach((l) => {
          const li = document.createElement('li');
          li.innerHTML = `<a href="level.html?id=${l.id}">Подвиг ${l.id}: ${l.heroTitle}</a> — ${l.title}`;
          ul.append(li);
        });
      }
    }

    // Кнопка «Скинути прогрес»
    const resetBtn = document.querySelector('section[aria-labelledby="reset-h"] button');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        resetLaborsProgress();
        window.location.reload();
      });
    }
  }

  // 3. Сторінка level.html: завантажуємо обраний подвиг (?id=1..12)
  const taskSection = document.querySelector('section[aria-labelledby="task"]');
  if (taskSection) {
    const params = new URLSearchParams(window.location.search);
    const requestedId = Number(params.get('id')) || 1;
    const labor = LABORS_DATA.find((l) => l.id === requestedId) || LABORS_DATA[0];

    document.title = `Подвиг ${labor.id}. ${labor.title} | Pallas’ Gambit`;
    const h1 = document.querySelector('article > h1');
    if (h1) h1.textContent = `Подвиг ${labor.id}. ${labor.title}`;

    const crumbCurrent = document.querySelector('nav[aria-label="Навігаційний ланцюжок"] li[aria-current="page"]');
    if (crumbCurrent) crumbCurrent.textContent = labor.title;

    const taskP = taskSection.querySelector('p');
    if (taskP) taskP.textContent = labor.task;

    const caption = taskSection.querySelector('figcaption');
    if (caption) caption.textContent = labor.caption;

    const hintP = taskSection.querySelector('details p');
    if (hintP) hintP.textContent = labor.hint;

    const mythSection = document.querySelector('section[aria-labelledby="myth"]');
    if (mythSection) {
      const h2 = mythSection.querySelector('h2');
      mythSection.replaceChildren(h2);
      labor.myth.forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        mythSection.append(p);
      });
    }

    const resultP = document.querySelector('section[aria-labelledby="result"] p');
    if (resultP) {
      const nextLabor = LABORS_DATA.find((l) => l.id === labor.id + 1);
      if (completed.includes(labor.id)) {
        resultP.innerHTML = nextLabor
          ? `<strong>Подвиг ${labor.id} вже пройдено!</strong> <a href="level.html?id=${nextLabor.id}">Перейти до подвигу ${nextLabor.id} «${nextLabor.title}» →</a>`
          : '<strong>Усі 12 подвигів Геракла пройдено!</strong>';
      } else {
        resultP.textContent = nextLabor
          ? `Після правильного ходу тут з’явиться повідомлення про успіх і відкриється подвиг ${nextLabor.id} «${nextLabor.title}».`
          : 'Після правильного ходу ви завершите всі 12 подвигів Геракла!';
      }
    }

    const heroAside = document.querySelector('aside[aria-labelledby="hero-ref"]');
    if (heroAside) {
      const h2 = heroAside.querySelector('h2');
      const img = heroAside.querySelector('img');
      const p = heroAside.querySelector('p');
      if (h2) h2.textContent = `Довідка про героя: ${labor.heroTitle}`;
      if (img) {
        img.src = labor.heroImg;
        img.alt = labor.heroAlt;
      }
      if (p) p.textContent = labor.heroDesc;
    }

    // Розставляємо фігури поточного подвигу на дошці
    const boardTable = taskSection.querySelector('table.board');
    if (boardTable) {
      const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
      const rows = Array.from(boardTable.querySelectorAll('tbody tr'));
      const cells = rows.map((tr) => Array.from(tr.querySelectorAll('td')));
      cells.flat().forEach((td) => td.replaceChildren());

      labor.pieces.forEach((piece) => {
        const c = files.indexOf(piece.sq[0]);
        const r = 8 - Number(piece.sq[1]);
        if (r >= 0 && r < 8 && c >= 0 && c < 8) {
          const span = document.createElement('span');
          span.className = piece.color;
          span.title = piece.title;
          span.textContent = piece.char;
          cells[r][c].replaceChildren(span);
        }
      });
    }

    // Зберігаємо поточний подвиг для перевірки в initInteractiveBoard()
    window.CURRENT_LABOR = labor;
  }
}

// ===== Кнопка «На весь екран» на сторінці Гри (game.html) =====
function initGameFullscreen() {
  const boardTable = document.querySelector('table.board');
  const actionsPanel = document.querySelector('section[aria-labelledby="actions"] > p:first-of-type');
  const isLevelPage = Boolean(document.querySelector('section[aria-labelledby="task"]'));

  // Запускаємо лише на сторінці партії game.html
  if (!boardTable || !actionsPanel || isLevelPage) return;

  const main = document.querySelector('main');
  const boardSection = boardTable.closest('section');
  const playersSection = document.querySelector('section[aria-labelledby="players"]');
  const movesSection = document.querySelector('section[aria-labelledby="moves"]');
  const actionsSection = document.querySelector('section[aria-labelledby="actions"]');
  const moveInputSection = document.getElementById('move')?.closest('section');

  const sections = [boardSection, playersSection, actionsSection, movesSection, moveInputSection].filter(Boolean);
  if (!main || sections.length < 3) return;

  // Групуємо секції партії в єдиний контейнер для сітки повного екрана
  const arena = document.createElement('div');
  arena.className = 'game-arena';
  boardSection.before(arena);
  sections.forEach((sec) => arena.append(sec));

  // Додаємо кнопку у панель керування партією
  const fsBtn = document.createElement('button');
  fsBtn.type = 'button';
  fsBtn.className = 'btn-secondary fullscreen-btn';
  fsBtn.textContent = 'На весь екран';
  fsBtn.setAttribute('aria-pressed', 'false');
  actionsPanel.append(fsBtn);

  function setFullscreenState(active) {
    document.body.classList.toggle('game-fullscreen-mode', active);
    arena.classList.toggle('game-arena-fullscreen', active);
    fsBtn.setAttribute('aria-pressed', String(active));
    fsBtn.textContent = active ? 'Вийти з повного екрана' : 'На весь екран';
  }

  fsBtn.addEventListener('click', async () => {
    const isCurrentlyActive = document.body.classList.contains('game-fullscreen-mode');

    if (!isCurrentlyActive) {
      setFullscreenState(true);
      // Пробуємо також увімкнути системний Fullscreen API браузера
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        try {
          await document.documentElement.requestFullscreen();
        } catch (error) {
          // Якщо браузер заблокував системний fullscreen, залишається повноекранний режим у вікні
        }
      }
    } else {
      setFullscreenState(false);
      if (document.fullscreenElement && document.exitFullscreen) {
        try {
          await document.exitFullscreen();
        } catch (error) {
          // ігноруємо
        }
      }
    }
  });

  // Якщо користувач вийшов із системного повного екрана клавішею Esc — повертаємо звичайний вигляд
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && document.body.classList.contains('game-fullscreen-mode')) {
      setFullscreenState(false);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('js');

  const page = location.pathname.split('/').pop() || 'index.html';
  console.log('DOM завантажено, поточна сторінка:', page);
  highlightCards();
  addPageNote();
  showCurrentDate();
  initAccordions();
  initThemeToggle();
  initNavHover();
  initFontSizeKeys();
  initFormSubmit();
  prefillSavedName();
  showGreeting();
  initCampaign();
  initInteractiveBoard();
  initGameFullscreen();
});