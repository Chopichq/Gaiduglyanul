const PAGE = document.body.dataset.page, ME = PAGE === 'viewer' ? null : PAGE;
const NAME = {chopich:'Чопич', sovin:'Совин'}, OTHER = {chopich:'sovin', sovin:'chopich'};
const FMT = {game:'Игра', film:'Фильм', serial:'Сирик', cartoon:'Мультик', video:'Видос'};
const WATCH = ['film','serial','cartoon','video'];
const bucket = c => c === 'game' ? 'game' : 'film';
const item = v => typeof v === 'string' ? {title:v} : v;
const label = v => v.cat && v.cat !== 'game' ? `${v.title} (${FMT[v.cat].toLowerCase()})` : v.title;

/* ---------- звуки ---------- */
const music = new Audio('spin.mp3?v=4'); music.preload = 'auto';
let soundOn = true, wanted = false, spinning = false, ac;
let volume = 0.4;
try { const saved = localStorage.getItem('bgVolume'); if (saved !== null) volume = +saved; } catch (e) {}
const bg = {};
for (const w of ['chopich','sovin']) { bg[w] = new Audio(`music-${w}.mp3?v=6`); bg[w].loop = true; bg[w].preload = 'auto'; bg[w].volume = volume; }
// пауза вместо перезапуска: каждая мелодия помнит, где остановилась
function syncMusic() {
  for (const w in bg) {
    if (w === focus && soundOn && !spinning && volume > 0) { if (bg[w].paused) bg[w].play().catch(() => {}); }
    else bg[w].pause();
  }
}
addEventListener('click', () => syncMusic());
music.addEventListener('ended', () => { spinning = false; syncMusic(); });
function playSpin() { wanted = true; music.muted = !soundOn; music.currentTime = 0; spinning = true; syncMusic(); music.play().catch(() => { spinning = false; syncMusic(); }); }
addEventListener('pointerdown', () => {
  music.muted = true;
  music.play().then(() => { if (!wanted) music.pause(); music.muted = !soundOn; }).catch(() => {});
}, {once:true});
addEventListener('click', e => {
  if (!soundOn || !e.target.closest('button,.tg')) return;
  ac = ac || new AudioContext();
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(300, t + .08);
  g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .09);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .1);
});
const TG = 'https://t.me/+wH1JeVKWQa1hYjUy';
const COLORS = {chopich:['#e7668f','#fbe3c4','#8e3f78','#f6a6bd'], sovin:['#e58a22','#2f2430','#b93a2b','#f3c552']};
const $ = s => document.querySelector(s);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const btn = (text, fn, cls) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = fn; return b; };
const ava = w => { const i = el('img', null, 'ava'); i.src = `avatar-${w}.jpg?v=6`; i.alt = ''; return i; };

/* ---------- данные: Firebase или локальный режим ---------- */
const data = {wheels:{}, last:{}, status:{}, state:{}, suggestions:{}};
const LIVE = !!(window.FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey);
let db, user = null, note = '';
const fail = e => { note = 'Ошибка Firebase: ' + e.message; render(); };
function write(path, val) {
  if (LIVE) return db.ref(path).set(val).catch(e => { fail(e); throw e; });
  const keys = path.split('/'), lastKey = keys.pop();
  let o = data; keys.forEach(k => o = o[k] = o[k] || {});
  if (val === null) delete o[lastKey]; else o[lastKey] = val;
  localStorage.setItem('roulette3', JSON.stringify(data)); render();
  return Promise.resolve();
}
const add = (path, val) => write(path + '/' + (LIVE ? db.ref(path).push().key : 'k' + Date.now()), val);
function connect() {
  if (!LIVE) {
    const load = () => { try { Object.assign(data, JSON.parse(localStorage.getItem('roulette3')) || {}); } catch (e) {} render(); };
    addEventListener('storage', load); return load();
  }
  firebase.initializeApp(FIREBASE_CONFIG); db = firebase.database();
  const listen = k => db.ref(k).on('value', s => { data[k] = s.val() || {}; render(); }, fail);
  ['wheels','last','status','state'].forEach(listen);
  if (ME) firebase.auth().onAuthStateChanged(u => {
    user = u; if (u) listen('suggestions'); else db.ref('suggestions').off(); render();
  });
}

/* ---------- тексты «Закулисья» ---------- */
const STORY = {
viewer:`<div class="duet"><img class="buddy left" src="avatar-chopich.jpg?v=6" alt="Чопич">
<div class="words"><h2>Суть какая. Суть такая!</h2>
<p>Добро пожаловать за кулисы — заходите, устраивайтесь поудобнее. Два очень добрых и честных критика уже собрались здесь, чтобы принимать ваши заявки на самый разный контент.</p>
<p>Предлагайте всё, что душе угодно. Вдруг именно ваш вариант выиграет в этом аукционе и подарит кому-то из нас незабываемую неделю эрудированного времяпровождения.</p>
<p>Важно учесть одно: пока один доброволец что-то смотрит, второй обязательно во что-то играет. Со временем мы меняемся ролями и с удовольствием делимся впечатлениями от ваших вариантов.</p>
<p>Посмотреть рецензии можно вот здесь:<br><a href="https://t.me/+wH1JeVKWQa1hYjUy" target="_blank" rel="noopener">https://t.me/+wH1JeVKWQa1hYjUy</a></p></div>
<img class="buddy right" src="avatar-sovin.jpg?v=6" alt="Совин"></div>`,
sovin:`<h2>Важная информация от чопич кью <span class="bang">!</span><span class="bang">!</span></h2>
<p>Поскольку ты не только независимый критик со своим авторским стилем, но и администратор канала «Гайдуляндия», любезно прошу соблюдать следующие требования. Твоя должность требует немногого.</p>
<p>Писать рецензии можешь, когда только пожелаешь.</p>
<p>Для добротного оформления и соблюдения порядка в канале в своей рецензии в самом начале выделяй название того, что сейчас посмотрел, и через меню форматирования Telegram помечай его как ссылку. Ссылку оставляй соответствующую, то есть ту, которая ведёт на официальную страницу игры/фильма/сериала.</p>
<p>В конце рецензии помечай #кино #сирик #мульт #видос #игра в зависимости от выпавшего варианта.</p>
<p>И хештег #Совин, который будет отличать твоё строгое мнение от моего.</p>`,
chopich:`<h2>Памятка Чопичу</h2>
<p>Добавляй задания Совину, крути своё колесо, ставь статус и следи за дедлайном. Когда обе рецензии вышли, нажми «Поменяться ролями».</p>
<p>В рецензии выдели название, вставь ссылку на официальную страницу добавь хэштег категории и <b>#Чопич</b>.</p>`};

/* ---------- сцена ---------- */
const vote = w => (data.state.swap || {})[w] || 0;
const round = () => Math.min(vote('chopich'), vote('sovin'));
const gamesFor = () => { const base = data.state.gamesFor || 'chopich'; return round() % 2 ? OTHER[base] : base; };
const fmtOf = w => gamesFor() === w ? 'game' : 'film';
const entries = w => Object.entries((data.wheels[w] || {})[fmtOf(w)] || {});
const wheels = {};
let focus = ME || 'chopich', tab = 'stage';

function draw(w) {
  const c = wheels[w].canvas, g = c.getContext('2d'), R = 400, col = COLORS[w];
  const items = wheels[w].spin || entries(w).map(e => item(e[1]).title), n = items.length || 1, seg = 2 * Math.PI / n;
  g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,800,800); g.translate(R,R);
  const disc = (r, fill, x = 0, y = 0) => { g.beginPath(); g.arc(x,y,r,0,7); g.fillStyle = fill; g.fill(); };
  if (w === 'sovin') for (let i = 0; i < 28; i++) { g.save(); g.rotate(i*Math.PI/14); g.fillStyle = '#c99a45'; g.fillRect(-17,-396,34,40); g.restore(); }
  disc(w === 'sovin' ? 372 : 395, w === 'sovin' ? '#8c6529' : '#8e1f48');
  g.save(); g.rotate(wheels[w].rot);
  for (let i = 0; i < n; i++) {
    g.beginPath(); g.moveTo(0,0); g.arc(0,0,350,i*seg,(i+1)*seg);
    const fill = col[n % 4 === 1 && i === n-1 ? 2 : i % 4]; g.fillStyle = fill; g.fill();
    g.save(); g.rotate((i+.5)*seg); g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillStyle = ['#2f2430','#8e3f78','#b93a2b'].includes(fill) ? '#fff' : '#2a1420';
    g.font = `800 ${n > 14 ? 20 : 30}px ${focus === 'sovin' ? 'Sovin, Neucha' : 'Nunito'}`;
    const t = items[i] || 'Пока пусто';
    g.fillText(t.length > 18 ? t.slice(0,17) + '…' : t, 325, 0); g.restore();
  }
  g.restore();
  for (let i = 0; i < 24; i++) { const a = i*Math.PI/12, r = w === 'sovin' ? 361 : 373;
    disc(w === 'sovin' ? 6 : 11, w === 'sovin' ? '#3a2815' : (i % 2 ? '#fff6b0' : '#ffd1e0'), r*Math.cos(a), r*Math.sin(a)); }
  g.beginPath(); g.moveTo(-28,-398); g.lineTo(28,-398); g.lineTo(0,-322); g.closePath();
  g.fillStyle = '#ffdf5d'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2a1420'; g.stroke();
}
function animate(w, last) {
  const s = wheels[w], seg = 2*Math.PI / last.items.length, from = s.rot % (2*Math.PI);
  const target = -Math.PI/2 - (last.index + .5) * seg;
  const delta = ((target - from) % (2*Math.PI) + 2*Math.PI) % (2*Math.PI) + 2*Math.PI*12;
  playSpin();
  const dur = 12000, t0 = performance.now();
  s.spin = last.items; s.busy = true;
  const step = t => { const p = Math.min(1, Math.max(0, (t - t0) / dur));
    s.rot = from + delta * (1 - (1-p)**4); draw(w);
    if (p < 1) requestAnimationFrame(step); else { s.busy = false; s.spin = null; render(); } };
  requestAnimationFrame(step);
}
function spin() {
  const list_ = entries(ME).map(e => item(e[1])), items = list_.map(v => v.title);
  if (items.length < 2) { note = 'Для прокрутки нужно минимум два варианта.'; return render(); }
  const index = Math.floor(Math.random() * items.length);
  note = '';
  write('last/' + ME, {items, index, title: items[index], format: list_[index].cat || fmtOf(ME), at: Date.now()});
}

function list(rows, empty) {
  const ul = el('ul'); rows.forEach(r => ul.append(r));
  if (!rows.length) ul.append(el('li', empty));
  return ul;
}
function statusText(w) {
  const s = data.status[w];
  if (!s || s.type === 'rest') return 'Отдыхает';
  return (s.type === 'game' ? 'Играет в «' : 'Смотрит «') + s.title + '»';
}
function info(w) {
  const box = wheels[w].info, fmt = fmtOf(w), last = data.last[w];
  const card = el('div', null, 'card');
  card.append(el('h3', statusText(w)));
  const task = wheels[w].busy ? 'Колесо крутится…' : last ? `Выпало: «${last.title}» (${FMT[last.format].toLowerCase()})` : 'Задание ещё не выпало';
  card.append(el('p', task));
  if (ME === w && allowed()) {
    const row = el('div', null, 'row');
    const work = btn(last && last.format !== 'game' ? 'Смотрю выпавшее' : 'Играю в выпавшее', () => write('status/' + w, {type: last.format, title: last.title}));
    work.disabled = !last || wheels[w].busy;
    row.append(work, btn('Отдыхаю', () => write('status/' + w, {type:'rest', title:''})));
    card.append(row);
  }
  const items = el('div', null, 'card');
  items.append(el('h3', `В колесе: ${entries(w).length}`), list(entries(w).map(([key, title]) => {
    const li = el('li', label(item(title)));
    if (ME && ME !== w && allowed()) li.append(btn('Убрать', () => write(`wheels/${w}/${fmt}/${key}`, null)));
    return li;
  }), 'Вариантов пока нет'));
  box.replaceChildren(card, items);
}
const allowed = () => !LIVE || !!user;

function render() {
  if (!wheels.chopich) return;
  document.body.className = focus === 'sovin' ? 'sovin' : '';
  syncMusic();
  if ($('#sugTitle')) $('#sugTitle').textContent = 'Предложить вариант ' + (focus === 'sovin' ? 'Совину' : 'Чопичу');
  $('#note').textContent = note || (LIVE ? '' : 'Локальный режим: изменения видны только в этом браузере.');
  const d = data.state.deadline;
  $('#deadline').textContent = d ? 'Дедлайн рецензий: ' + d.split('-').reverse().join('.') : 'Дедлайн пока не назначен';
  $('#stageTab').hidden = tab !== 'stage'; $('#story').hidden = tab !== 'story'; $('#inboxTab').hidden = tab !== 'inbox';
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  document.querySelectorAll('[data-who]').forEach(b => b.classList.toggle('on', b.dataset.who === focus));
  for (const w in NAME) {
    const s = wheels[w], last = data.last[w];
    s.title.textContent = `${NAME[w]}: колесо ${fmtOf(w) === 'game' ? 'игр' : 'просмотра'}`;
    s.act.classList.toggle('dim', !ME && focus !== w);
    if (last && last.at !== s.seen) { s.seen = last.at; if (Date.now() - last.at < 12000) animate(w, last); 
      else s.rot = -Math.PI/2 - (last.index + .5) * 2*Math.PI / last.items.length; }
    if (s.button) s.button.disabled = s.busy || !allowed();
    draw(w); info(w);
  }
  if (ME) panel();
}

/* ---------- кабинет автора ---------- */
function panel() {
  $('#login').hidden = !LIVE || !!user; $('#inboxLogin').hidden = allowed(); $('#inbox').hidden = !allowed(); $('#panel').hidden = !allowed();
  $('#cat').sync();
  const mine = vote(ME) > round(), theirs = vote(OTHER[ME]) > round();
  $('#swap').textContent = mine ? 'Ваш голос принят 1/2 (отменить)' : `Поменяться ролями ${theirs ? 1 : 0}/2`;
  $('#swap').classList.toggle('on', mine || theirs);
  const him = OTHER[ME], all = Object.entries(data.suggestions);
  $('[data-tab=inbox]').textContent = `Предложка (${all.length})`;
  $('#inbox').replaceChildren(list(all.map(([key, v]) => {
    const li = el('li'), acts = el('span', null, 'row');
    li.append(el('span', `${v.title} (${FMT[v.format].toLowerCase()}, для: ${v.to === 'both' ? 'обоих' : NAME[v.to]})`));
    if (v.to !== ME) {
      const b = bucket(v.format);
      acts.append(btn(b === fmtOf(him) ? 'В колесо: ' + NAME[him] : 'На следующий раунд: ' + NAME[him], () =>
        add(`wheels/${him}/${b}`, {title:v.title, cat:v.format}).then(() =>
          v.to === 'both' ? write(`suggestions/${key}/to`, ME) : write('suggestions/' + key, null))));
    } else acts.append(el('small', 'Добавить может только ' + NAME[him]));
    acts.append(btn('Удалить', () => write('suggestions/' + key, null)));
    li.append(acts); return li;
  }), 'Предложка пуста'));
}

/* ---------- разметка ---------- */
function build() {
  document.body.innerHTML = `<div class="valance"></div><div class="curtain l"></div><div class="curtain r"></div>
<header><h1>Рецензентская рулетка</h1><p id="deadline"></p>
<a class="tg" href="${TG}" target="_blank" rel="noopener">Канал «Гайдуглянул» в Telegram</a></header>
<main><nav id="tabs"></nav><p id="note" role="status" style="text-align:center"></p>
<section id="stageTab"><nav id="who"></nav><div class="stage" id="stage"></div></section>
<section id="inboxTab" class="card" hidden><h3>Предложка от зрителей</h3><p id="inboxLogin">Чтобы увидеть предложку, войдите на вкладке «Сцена».</p><div id="inbox"></div></section>
<section id="story" class="card story">${STORY[PAGE]}</section></main>`;
  [['stage','Сцена'], ...(ME ? [['inbox','Предложка']] : []), ['story','Закулисье']].forEach(([id, text]) => {
    const b = btn(text, () => { tab = id; render(); }); b.dataset.tab = id; $('#tabs').append(b); });
  const snd = btn('Звук включён', () => { soundOn = !soundOn; music.muted = !soundOn; snd.textContent = soundOn ? 'Звук включён' : 'Звук выключен'; });
  $('#tabs').append(snd);
  const vol = el('label', 'Музыка ', 'vol'), range = el('input');
  range.type = 'range'; range.min = 0; range.max = 100; range.value = volume * 100;
  range.oninput = () => { volume = range.value / 100; for (const w in bg) bg[w].volume = volume;
    try { localStorage.setItem('bgVolume', volume); } catch (e) {} syncMusic(); };
  vol.append(range); $('#tabs').append(vol);
  if (!ME) for (const w in NAME) {
    const b = btn('', () => { focus = w; render(); }); b.append(ava(w), NAME[w]); b.dataset.who = w; $('#who').append(b); }
  for (const w of ME ? [ME, OTHER[ME]] : Object.keys(NAME)) {
    const act = el('article', null, 'act'), title = el('h2'), box = el('div', null, 'wheelbox'), canvas = el('canvas'), hub = ava(w), inf = el('div');
    canvas.width = canvas.height = 800; hub.className = 'hub'; box.append(canvas, hub);
    act.append(title, box, el('div', null, 'floor'));
    const s = wheels[w] = {act, title, canvas, info:inf, rot:-Math.PI/2};
    if (w === ME) { s.button = btn('Крутить колесо', spin); act.append(s.button); }
    act.append(inf); $('#stage').append(act);
  }
  if (ME) buildPanel(); else buildSuggest();
}
function field(tag, label, options) {
  const f = el(tag); f.setAttribute('aria-label', label); f.placeholder = label;
  (options || []).forEach(([v, t]) => { const o = el('option', t); o.value = v; f.append(o); });
  return f;
}
function buildSuggest() {
  const card = el('div', null, 'card'), row = el('div', null, 'row'), msg = el('p');
  const format = field('select', 'Формат', Object.entries(FMT));
  const title = field('input', 'Название игры или фильма'); title.maxLength = 100;
  let sentAt = 0;
  row.append(format, title, btn('Отправить в предложку', () => {
    const t = title.value.trim();
    if (t.length < 2) return msg.textContent = 'Напишите название.';
    if (Date.now() - sentAt < 30000) return msg.textContent = 'Подождите полминуты перед следующим вариантом.';
    add('suggestions', {to:focus, format:format.value, title:t, at:Date.now()}).then(() => {
      sentAt = Date.now(); title.value = '';
      msg.textContent = LIVE ? 'Отправлено. Авторы увидят вариант в кабинете.' : 'Сохранено только в этом браузере: Firebase ещё не настроен.';
    }, () => msg.textContent = 'Не отправилось. Попробуйте позже.');
  }));
  const head = el('h3'); head.id = 'sugTitle';
  card.append(head, row, msg); $('#stageTab').append(card);
}
function buildPanel() {
  const login = el('div', null, 'card row'); login.id = 'login';
  const mail = field('input', 'Почта'), pass = field('input', 'Пароль'); pass.type = 'password';
  login.append(mail, pass, btn('Войти', () => firebase.auth().signInWithEmailAndPassword(mail.value.trim(), pass.value).catch(fail)));
  const p = el('div'); p.id = 'panel';
  const addCard = el('div', null, 'card'), row = el('div', null, 'row');
  const him = OTHER[ME], cat = field('select', 'Категория');
  const title = field('input', 'Название'); title.maxLength = 100;
  let shown;
  cat.sync = () => {
    if (shown === fmtOf(him)) return; shown = fmtOf(him);
    cat.replaceChildren(...(shown === 'game' ? ['game'] : WATCH).map(c => { const o = el('option', FMT[c]); o.value = c; return o; }));
  };
  cat.id = 'cat';
  row.append(cat, title, btn('Добавить в колесо', () => {
    const t = title.value.trim(); if (t) add(`wheels/${him}/${bucket(cat.value)}`, {title:t, cat:cat.value}).then(() => title.value = '');
  }));
  addCard.append(el('h3', 'Задание для: ' + NAME[him]), row);
  const round = el('div', null, 'card row'), date = field('input', 'Дедлайн'); date.type = 'date';
  date.onchange = () => write('state/deadline', date.value || null);
  const swap = btn('', () => write('state/swap/' + ME, vote(ME) > round() ? round() : round() + 1));
  swap.id = 'swap';
  round.append(el('b', 'Дедлайн'), date, swap);
  p.append(addCard, round);
  $('#stageTab').append(login, p);
}
build(); connect();
document.fonts.ready.then(render);
document.fonts.load('30px Sovin').then(render, () => {});
