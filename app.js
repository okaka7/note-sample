const storageKey = 'harness-notes-v1';
const list = document.querySelector('#list');
const editor = document.querySelector('#editor');
const empty = document.querySelector('#empty');
const title = document.querySelector('#title');
const body = document.querySelector('#body');
const status = document.querySelector('#status');
const create = document.querySelector('#new');

let notes = [];
let selected;
try {
  notes = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (!Array.isArray(notes)) throw new Error('Invalid notes');
} catch {
  notes = [];
  create.disabled = true;
  status.textContent = '保存済みのノートを読み込めませんでした。';
}

function renderList() {
  list.replaceChildren(...notes.map(note => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = note.title.trim() || '無題';
    button.setAttribute('aria-current', String(note === selected));
    button.addEventListener('click', () => {
      openNote(note);
      title.focus();
    });
    return button;
  }));
}

function openNote(note) {
  selected = note;
  empty.hidden = true;
  editor.hidden = false;
  title.value = note.title;
  body.value = note.body;
  renderList();
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(notes));
    status.textContent = '保存済み';
  } catch {
    status.textContent = '保存できませんでした。入力内容をコピーして控えてください。';
  }
}

create.addEventListener('click', () => {
  const note = { title: '', body: '' };
  notes.unshift(note);
  openNote(note);
  save();
  title.focus();
});

title.addEventListener('input', () => {
  selected.title = title.value;
  renderList();
  save();
});

body.addEventListener('input', () => {
  selected.body = body.value;
  save();
});

if (notes.length) openNote(notes[0]);
