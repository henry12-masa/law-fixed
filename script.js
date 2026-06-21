const QUESTION_COUNT = 50;

let currentQuestions = [];
let current = 0;
let score = 0;
let currentTitle = '全資格ミックス';

const $ = (id) => document.getElementById(id);

function unique(values) {
  return [...new Set(values)];
}

function shuffle(array) {
  const copied = [...array];
  for (let i = copied.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copied[i], copied[j]] = [copied[j], copied[i]];
  }
  return copied;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function init() {
  if (!Array.isArray(window.quizData) && !Array.isArray(typeof quizData !== 'undefined' ? quizData : null)) {
    $('categoryButtons').innerHTML = '<p class="empty">問題データを読み込めませんでした。</p>';
    return;
  }

  const data = typeof quizData !== 'undefined' ? quizData : window.quizData;
  const categories = unique(data.map((q) => q.category));

  $('categoryButtons').innerHTML = categories
    .map((category) => `<button type="button" class="category-btn" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`)
    .join('');

  document.querySelectorAll('.category-btn').forEach((button) => {
    button.addEventListener('click', () => showExams(button.dataset.category));
  });

  $('mixBtn').addEventListener('click', () => start(data, '全資格ミックス'));
  $('retryBtn').addEventListener('click', () => location.reload());
}

function showExams(category) {
  const data = typeof quizData !== 'undefined' ? quizData : window.quizData;
  const exams = unique(data.filter((q) => q.category === category).map((q) => q.exam));

  $('examButtons').innerHTML = exams
    .map((exam) => {
      const item = data.find((q) => q.exam === exam);
      return `<button type="button" class="exam-btn" data-exam="${escapeHtml(exam)}">${escapeHtml(item.examName)}</button>`;
    })
    .join('');

  document.querySelectorAll('.exam-btn').forEach((button) => {
    button.addEventListener('click', () => {
      const pool = data.filter((q) => q.exam === button.dataset.exam);
      const title = pool[0]?.examName || '資格クイズ';
      start(pool, title);
    });
  });
}

function start(pool, title) {
  currentQuestions = shuffle(pool).slice(0, Math.min(QUESTION_COUNT, pool.length));
  current = 0;
  score = 0;
  currentTitle = title;

  $('menu').classList.add('hidden');
  $('finish').classList.add('hidden');
  $('quiz').classList.remove('hidden');

  showQuestion();
}

function showQuestion() {
  if (current >= currentQuestions.length) {
    finish();
    return;
  }

  const q = currentQuestions[current];
  $('progress').textContent = `${current + 1}/${currentQuestions.length}`;
  $('score').textContent = `正解 ${score}`;
  $('examTitle').textContent = currentTitle;
  $('question').textContent = q.question;
  $('result').textContent = '';

  $('choices').innerHTML = q.choices
    .map((choice, index) => `<button type="button" class="choice" data-index="${index}">${index + 1}. ${escapeHtml(choice)}</button>`)
    .join('');

  document.querySelectorAll('.choice').forEach((button) => {
    button.addEventListener('click', () => answer(Number(button.dataset.index)));
  });
}

function answer(selectedIndex) {
  const q = currentQuestions[current];
  const buttons = [...document.querySelectorAll('.choice')];

  buttons.forEach((button) => {
    button.disabled = true;
  });

  if (selectedIndex === q.answer) {
    score++;
    buttons[selectedIndex].classList.add('correct');
    $('result').textContent = `正解！ ${q.explanation}`;
  } else {
    buttons[selectedIndex]?.classList.add('wrong');
    buttons[q.answer]?.classList.add('correct');
    $('result').textContent = `不正解。${q.explanation}`;
  }

  current++;
  setTimeout(showQuestion, 1200);
}

function finish() {
  $('quiz').classList.add('hidden');
  $('finish').classList.remove('hidden');
  $('finalScore').textContent = `${currentQuestions.length}問中 ${score}問正解です。`;
}

init();
