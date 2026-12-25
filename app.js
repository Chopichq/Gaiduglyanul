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
function playSpin() { wanted = true; music.muted = !soundOn; music.currentTime = 0; music.volume = 1; spinning = true; syncMusic(); music.play().catch(() => { spinning = false; syncMusic(); }); }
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
const ava = w => { const i = el('img', null, 'ava'); i.src = `avatar-${w}.jpg?v=8`; i.alt = ''; return i; };

/* ---------- данные: Firebase или локальный режим ---------- */
const data = {joint:{}, wheels:{}, last:{}, status:{}, state:{}, suggestions:{}};
const LIVE = !!(window.FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey);
let db, auth, user = null, note = '';
const UIDS = {chopich:'6FCCxccKgiOxaCsMHbyCvbQtlLj2', sovin:'AM0XPcZwumOQ0bQFQrvYRne8pWH2'};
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
  const app = ME ? firebase.initializeApp(FIREBASE_CONFIG, ME) : firebase.initializeApp(FIREBASE_CONFIG);
  db = app.database(); if (ME) auth = app.auth();
  const listen = k => db.ref(k).on('value', s => { data[k] = s.val() || {}; loaded[k] = true; render(); }, fail);
  ['wheels','joint','status','state'].forEach(listen);
  db.ref('.info/serverTimeOffset').on('value', v => offset = v.val() || 0);
  if (ME) auth.onAuthStateChanged(u => {
    if (u && u.uid !== UIDS[ME]) { note = `${u.email} не подходит: это кабинет, где входит ${NAME[ME]}.`; auth.signOut(); return; }
    user = u; if (u) listen('suggestions'); else db.ref('suggestions').off(); render();
  });
}

/* ---------- тексты «Закулисья» ---------- */
const STORY = {
viewer:`<div class="duet"><img class="buddy left" src="avatar-chopich.jpg?v=8" alt="Чопич">
<div class="words"><h2>Суть какая.</h2>
<p>Два очень добрых и честных критика уже собрались здесь, чтобы принимать ваши заявки на самый разный контент.</p>
<p>Предлагайте всё, что душе угодно. Вдруг именно ваш вариант выиграет в этом аукционе и подарит кому-то из нас незабываемую неделю эрудированного времяпровождения.</p>
<p>Важно учесть одно: пока один доброволец что-то смотрит, второй обязательно во что-то играет. Со временем мы меняемся ролями и с удовольствием делимся впечатлениями после ознакомления с предложенными вами вариантами.</p>
<p>Посмотреть рецензии можно вот здесь:<br><a href="https://t.me/+wH1JeVKWQa1hYjUy" target="_blank" rel="noopener">https://t.me/+wH1JeVKWQa1hYjUy</a></p></div>
<img class="buddy right" src="avatar-sovin.jpg?v=8" alt="Совин"></div>`,
sovin:`<h2>Важная информация от чопич кью <span class="bang">!</span><span class="bang">!</span></h2>
<p>Поскольку ты не только независимый критик со своим авторским стилем, но и администратор канала «Гайдуглянул», любезно прошу соблюдать следующие требования. Твоя должность требует немногого.</p>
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
const allIn = w => Object.entries((data.wheels[w] || {})[fmtOf(w)] || {});
const waits = v => v.after !== undefined && round() <= v.after;
const entries = w => allIn(w).filter(e => !waits(e[1]));
const later = w => Object.values(data.wheels[w] || {}).flatMap(b => Object.values(b)).map(item)
  .filter(v => waits(v) || bucket(v.cat || fmtOf(w)) !== fmtOf(w)).length;
const wheels = {};
let focus = ME || 'chopich', tab = 'stage';

function draw(w) {
  const c = wheels[w].canvas, g = c.getContext('2d'), castle = w === 'chopich';
  const items = wheels[w].spin || entries(w).map(e => item(e[1]).title);
  const n = items.length || 1, seg = 2*Math.PI/n, R = castle ? 316 : 352;
  const disc = (r, fill, x = 0, y = 0) => { g.beginPath(); g.arc(x,y,r,0,7); g.fillStyle = fill; g.fill(); };
  const grad = (stops, a, b) => { const q = g.createLinearGradient(a,a,b,b); stops.forEach((col, i) => q.addColorStop(i/(stops.length-1), col)); return q; };
  const radial = (inner, outer) => { const q = g.createRadialGradient(0,0,60,0,0,R); q.addColorStop(0,inner); q.addColorStop(1,outer); return q; };
  const poly = (pts, fill, line, width = 4) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath();
    g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = width; g.lineJoin = 'round'; g.stroke(); };
  const label = (i, outline) => {
    g.save(); g.rotate((i+.5)*seg); g.textAlign = 'right'; g.textBaseline = 'middle';
    g.font = `800 ${n > 14 ? 20 : 30}px ${castle ? 'Rubik' : 'Sovin, Neucha'}`;
    const t = items[i] || 'Пока пусто', short = t.length > 16 ? t.slice(0,15) + '…' : t;
    if (outline) { g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = outline; g.strokeText(short,R-24,0); }
    g.fillStyle = !castle && n > 0 && paper[pick(i)] === '#f4c350' ? '#2a1420' : '#fff'; g.fillText(short,R-24,0); g.restore();
  };
  const paper = ['#bb3529','#e68a1f','#2e202e','#f4c350'];
  const pick = i => n % 4 === 1 && i === n-1 ? 1 : i % 4;
  g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,800,800); g.translate(400,400);

  if (!castle) {
    g.shadowColor = '#0005'; g.shadowBlur = 16; g.shadowOffsetY = 6; disc(386,'#efdcb4'); g.shadowColor = 'transparent';
    [[386,'#c9ae7d'],[372,'#fff3d6'],[362,'#c9ae7d']].forEach(([r, col]) => { g.beginPath(); g.arc(0,0,r,0,7); g.strokeStyle = col; g.lineWidth = 4; g.stroke(); });
    g.save(); g.rotate(wheels[w].rot);
    for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(0,0); g.arc(0,0,R,i*seg,(i+1)*seg); g.fillStyle = paper[pick(i)]; g.fill(); }
    g.save(); g.beginPath(); g.arc(0,0,R,0,7); g.clip(); g.lineWidth = 2;
    g.strokeStyle = '#fff6dc55'; for (let y = -R; y < R; y += 28) { g.beginPath(); g.moveTo(-R,y); g.lineTo(R,y); g.stroke(); }
    g.strokeStyle = '#ff8f8f88'; g.beginPath(); g.moveTo(-R*.6,-R); g.lineTo(-R*.6,R); g.stroke(); g.restore();
    for (let i = 0; i < n; i++) label(i);
    g.restore();
    disc(112,'#efdcb4'); disc(100,'#c9ae7d');
    poly([[-44,-396],[44,-396],[0,-308]], '#f3e3bd', '#b99c6a');
    return;
  }

  const gold = grad(['#fff3a8','#f0b52c','#b9750f','#ffe680'], -370, 370), tick = Math.floor(performance.now()/350);
  disc(372,'#2a1838');
  g.save(); g.rotate(wheels[w].rot);
  for (let i = 0; i < 16; i++) { g.save(); g.rotate(i*Math.PI/8);
    poly([[-24,-358],[0,-399],[24,-358]], grad(['#fffdf0','#c9b183'], -399, -355), '#6b4a1e'); g.restore(); }
  const themes = [['#58c46a','#146b34','hex'],['#f0453a','#a30f1d','fire'],['#a765e0','#46207a','hex'],['#3fb6f2','#0f4f99','fire'],['#ff9fcb','#b02c72','hex']];
  for (let i = 0; i < n; i++) {
    const [light, dark, kind] = themes[n % 5 === 1 && i === n-1 ? 2 : i % 5];
    g.save(); g.beginPath(); g.moveTo(0,0); g.arc(0,0,R,i*seg,(i+1)*seg); g.closePath();
    g.fillStyle = radial(light, dark); g.fill(); g.clip(); g.rotate((i+.5)*seg);
    if (kind === 'hex') {
      for (let col = 0; col < 9; col++) for (let row = -7; row <= 7; row++) {
        const x = col*66, y = row*76 + (col % 2)*38;
        poly([0,1,2,3,4,5].map(k => [x + 40*Math.cos(k*Math.PI/3), y + 40*Math.sin(k*Math.PI/3)]), '#ffffff14', '#00000040', 5);
      }
    } else {
      const half = Math.min(seg/2, 1.5);
      for (const [depth, fill] of [[95,'#ff7a1a'],[55,'#ffd23f']]) {
        const step = 2*half/Math.max(3, Math.round(half*9));
        for (let a = -half; a < half - .001; a += step) {
          const p = (r, q) => [r*Math.cos(q), r*Math.sin(q)];
          g.beginPath(); g.moveTo(...p(R,a));
          g.quadraticCurveTo(...p(R-depth*.5,a+step*.1), ...p(R-depth,a+step*.7));
          g.quadraticCurveTo(...p(R-depth*.3,a+step*.55), ...p(R,a+step)); g.fillStyle = fill; g.fill();
        }
      }
    }
    g.restore();
    g.beginPath(); g.moveTo(0,0); g.lineTo(R*Math.cos(i*seg), R*Math.sin(i*seg)); g.strokeStyle = '#ffd95a'; g.lineWidth = n > 1 ? 6 : 0; if (n > 1) g.stroke();
  }
  for (let i = 0; i < n; i++) label(i, '#5a1410');
  g.beginPath(); g.arc(0,0,338,0,7); g.lineWidth = 46; g.strokeStyle = gold; g.stroke();
  for (const r of [315,361]) { g.beginPath(); g.arc(0,0,r,0,7); g.lineWidth = 4; g.strokeStyle = '#7a4a0c'; g.stroke(); }
  for (let i = 0; i < 32; i++) { const a = i*Math.PI/16, x = 338*Math.cos(a), y = 338*Math.sin(a), lit = (i + tick) % 4 === 0;
    g.shadowColor = '#fff6a0'; g.shadowBlur = lit ? 28 : 0; disc(11,'#7a4a0c',x,y); disc(9, lit ? '#fffbe0' : '#f2bc3c', x, y); g.shadowBlur = 0; }
  g.restore();
  disc(122,'#7a4a0c'); disc(117,gold);
  for (let i = 0; i < 12; i++) disc(7,'#8a560e', 105*Math.cos(i*Math.PI/6), 105*Math.sin(i*Math.PI/6));
  poly([[-48,-398],[48,-398],[0,-306]], '#d92330', '#7a0d16', 8);
  poly([[-29,-386],[29,-386],[0,-332]], gold, '#7a4a0c', 3);
}
setInterval(() => { if (wheels.chopich && !wheels.chopich.busy) draw('chopich'); }, 350);

/* ---------- экран победителя ---------- */
function fanfare() {
  if (!soundOn) return;
  ac = ac || new AudioContext(); ac.resume();
  [[523,0],[659,.11],[784,.22],[1047,.33],[784,.5],[1047,.62],[1319,.62],[1568,.62]].forEach(([f, d], i) => {
    const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + d, len = i > 4 ? 1.1 : .22;
    o.type = 'triangle'; o.frequency.value = f;
    v.gain.setValueAtTime(.001, t); v.gain.exponentialRampToValueAtTime(.22, t + .02); v.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len);
  });
}
function celebrate(results) {
  document.querySelector('.win')?.remove();
  const box = el('div', null, 'win'), card = el('div', null, 'winbox'), pair = el('div', null, 'pair');
  box.setAttribute('role', 'dialog');
  for (const w of ['chopich','sovin'].filter(k => results[k])) {
    const col = el('div');
    col.append(ava(w), el('p', `${NAME[w]}, выпало:`), el('h2', results[w].title), el('p', FMT[results[w].format]));
    pair.append(col);
  }
  card.append(pair, btn('Ура!', () => box.remove()));
  for (let i = 0; i < 90; i++) { const bit = el('i');
    bit.style.cssText = `left:${Math.random()*100}%;background:hsl(${Math.random()*360} 90% 60%);animation-duration:${2+Math.random()*3}s;animation-delay:${Math.random()*1.5}s`; box.append(bit); }
  box.append(card); document.body.append(box); setTimeout(() => box.remove(), 15000);
  music.volume = .35; fanfare();
}

/* ---------- таймер: по нулю крутятся оба колеса ---------- */
let offset = 0, seenSpin, savedRound, firedAt;
const loaded = {};
const now = () => Date.now() + offset;
const ready = () => !LIVE || (loaded.wheels && loaded.state && loaded.joint);
function hash(text) { let h = 2166136261; for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h ^= h >>> 15; return Math.imul(h, 2246822507) >>> 0; }
// победитель зависит только от таймера и ключей вариантов, поэтому у всех он одинаковый
function pick(t, w) {
  const list_ = entries(w).filter(e => (e[1].added || 0) <= t.at);
  if (!list_.length) return null;
  const scores = list_.map(e => hash(t.seed + w + e[0])), index = scores.indexOf(Math.min(...scores)), v = item(list_[index][1]);
  return {items: list_.map(e => item(e[1]).title), index, title: v.title, format: v.cat || fmtOf(w)};
}
function current() {
  const t = data.state.timer;
  if (!ready() || !t || t.at > now() || data.joint.round === t.at) return data.joint;
  const c = {round: t.at, at: t.at};
  for (const w in NAME) { const r = pick(t, w); if (r) c[w] = r; }
  return c.chopich || c.sovin ? c : data.joint;
}
const result = w => { const j = current(); return j[w] && (data.state.dismissed || {})[w] !== j.round ? j[w] : null; };
function saveResult() {
  const c = current();
  if (!ME || !allowed() || c === data.joint || savedRound === c.round) return;
  savedRound = c.round;
  if (LIVE) db.ref('joint').set(c).catch(() => {}); else write('joint', c);
}
function showSpin() {
  const j = current();
  if (!ready() || !j.round || j.round === seenSpin) return;
  seenSpin = j.round;
  const live = Math.abs(now() - j.at) < 30000;
  if (live) playSpin();
  for (const w in NAME) {
    if (!j[w]) continue;
    if (live) animate(w, j[w]);
    else wheels[w].rot = -Math.PI/2 - (j[w].index + .5) * 2*Math.PI / j[w].items.length;
  }
  if (live) setTimeout(() => celebrate(j), 12200);
}
function paintTimer() {
  const box = $('#timer'), t = data.state.timer;
  if (!box) return;
  const left = t ? Math.ceil((t.at - now()) / 1000) : 0;
  if (!t || left <= 0) { box.replaceChildren(el('p', t ? 'Время пришло!' : 'Таймер ещё не заведён')); return; }
  const cells = [[Math.floor(left/86400),'дни'], [Math.floor(left/3600)%24,'часы'], [Math.floor(left/60)%60,'минуты'], [left%60,'секунды']]
    .map(([n, name]) => { const c = el('div'); c.append(el('b', String(n).padStart(2,'0')), el('span', name)); return c; });
  const row = el('div', null, 'digits'); row.append(...cells);
  box.replaceChildren(el('p', 'До прокрутки колёс'), row);
}
setInterval(() => {
  paintTimer();
  const t = data.state.timer;
  if (t && t.at <= now() && firedAt !== t.at && ready()) { firedAt = t.at; render(); }
}, 250);
function toast(text) {
  document.querySelector('.toast')?.remove();
  const box = el('div', text, 'toast'); box.setAttribute('role', 'status');
  document.body.append(box); setTimeout(() => box.remove(), 4000);
}
function animate(w, last) {
  const s = wheels[w], seg = 2*Math.PI / last.items.length, from = s.rot % (2*Math.PI);
  const target = -Math.PI/2 - (last.index + .5) * seg;
  const delta = ((target - from) % (2*Math.PI) + 2*Math.PI) % (2*Math.PI) + 2*Math.PI*12;
  const dur = 12000, t0 = performance.now();
  s.spin = last.items; s.busy = true;
  const step = t => { const p = Math.min(1, Math.max(0, (t - t0) / dur));
    s.rot = from + delta * (1 - (1-p)**4); draw(w);
    if (p < 1) requestAnimationFrame(step); else { s.busy = false; s.spin = null; render(); } };
  requestAnimationFrame(step);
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
  const box = wheels[w].info, fmt = fmtOf(w), last = result(w);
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
    if (last && !wheels[w].busy) {
      const drop = btn('Отменить выпавшее', () => {
        if (!drop.dataset.sure) { drop.dataset.sure = 1; drop.textContent = 'Точно отменить?'; return; }
        write('state/dismissed/' + w, current().round);
        write('status/' + w, {type:'rest', title:''});
      });
      row.append(drop);
    }
  }
  const items = el('div', null, 'card');
  items.append(el('h3', `В колесе: ${entries(w).length}`), list(entries(w).map(([key, title]) => {
    const li = el('li', label(item(title)));
    if (ME && ME !== w && allowed()) { const x = btn('×', () => write(`wheels/${w}/${fmt}/${key}`, null), 'x');
      x.title = 'Убрать'; x.setAttribute('aria-label', 'Убрать ' + item(title).title); li.append(x); }
    return li;
  }), 'Вариантов пока нет'));
  if (later(w)) items.append(el('p', `Ждут следующего колеса: ${later(w)}`));
  box.replaceChildren(card, items);
}
const allowed = () => !LIVE || !!user;

function render() {
  if (!wheels.chopich) return;
  document.body.className = focus;
  syncMusic();
  if ($('#sugTitle')) $('#sugTitle').textContent = 'Предложить вариант ' + (focus === 'sovin' ? 'Совину' : 'Чопичу');
  $('#note').textContent = note || (LIVE ? '' : 'Локальный режим: изменения видны только в этом браузере.');
  const d = (data.state.deadlines || {})[focus];
  $('#deadline').textContent = `${NAME[focus]}, дедлайн рецензии: ` + (d ? d.split('-').reverse().join('.') : 'пока не назначен');
  if ($('#date')) $('#date').value = d || '';
  $('#stageTab').hidden = tab !== 'stage'; $('#story').hidden = tab !== 'story'; $('#inboxTab').hidden = tab !== 'inbox';
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  document.querySelectorAll('[data-who]').forEach(b => b.classList.toggle('on', b.dataset.who === focus));
  showSpin();
  paintTimer();
  saveResult();
  for (const w in NAME) {
    const s = wheels[w];
    s.title.textContent = `${NAME[w]}: колесо ${fmtOf(w) === 'game' ? 'игр' : 'просмотра'}`;
    s.act.classList.toggle('dim', !ME && focus !== w);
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
  const all = Object.entries(data.suggestions);
  $('[data-tab=inbox]').textContent = `Предложка (${all.length})`;
  $('#inbox').replaceChildren(list(all.map(([key, v]) => {
    const li = el('li', null, 'sug'), acts = el('span', null, 'row');
    li.append(el('span', `${v.title} (${FMT[v.format].toLowerCase()}, для: ${NAME[v.to] || 'обоих'}), от: ${v.name || 'аноним'}`));
    if (v.to === ME || v.to === 'both') {
      const b = bucket(v.format), fits = b === fmtOf(ME);
      const take = next => {
        const it = {title:v.title, cat:v.format, added:now()};
        if (next && fits) it.after = round();
        write(`wheels/${ME}/${b}/${key}`, it).then(() => write('suggestions/' + key, null));
      };
      if (fits) acts.append(btn('Принять сейчас', () => take(false)));
      acts.append(btn('На следующее колесо', () => take(true)), btn('Удалить', () => write('suggestions/' + key, null)));
    } else acts.append(el('small', 'Принять может только ' + NAME[v.to]));
    li.append(acts); return li;
  }), 'Предложка пуста'));
}

/* ---------- разметка ---------- */
function build() {
  document.body.innerHTML = `<div class="valance"></div><div class="curtain l"></div><div class="curtain r"></div>
<header><h1>Рецензентская рулетка</h1><p id="deadline"></p>
<div class="tgrow"><svg class="arr l" viewBox="0 0 90 50" aria-hidden="true"><path d="M3 17H48V4L87 25 48 46V33H3Z"/><g><circle cx="6" cy="17" r="4"/><circle cx="27" cy="17" r="4"/><circle cx="48" cy="5" r="4"/><circle cx="68" cy="15" r="4"/><circle cx="85" cy="25" r="4"/><circle cx="68" cy="35" r="4"/><circle cx="48" cy="45" r="4"/><circle cx="27" cy="33" r="4"/><circle cx="6" cy="33" r="4"/></g></svg><a class="tg" href="${TG}" target="_blank" rel="noopener">Рецензии</a><svg class="arr r" viewBox="0 0 90 50" aria-hidden="true"><path d="M3 17H48V4L87 25 48 46V33H3Z"/><g><circle cx="6" cy="17" r="4"/><circle cx="27" cy="17" r="4"/><circle cx="48" cy="5" r="4"/><circle cx="68" cy="15" r="4"/><circle cx="85" cy="25" r="4"/><circle cx="68" cy="35" r="4"/><circle cx="48" cy="45" r="4"/><circle cx="27" cy="33" r="4"/><circle cx="6" cy="33" r="4"/></g></svg></div></header>
<main><nav id="tabs"></nav><p id="note" role="status" style="text-align:center"></p>
<section id="stageTab"><div id="timer"></div><nav id="who"></nav><div class="stage" id="stage"></div></section>
<section id="inboxTab" class="card" hidden><h3>Предложка от зрителей</h3><p id="inboxLogin">Чтобы увидеть предложку, войдите на вкладке «Колёса».</p><div id="inbox"></div></section>
<section id="story" class="card story">${STORY[PAGE]}</section></main>`;
  [['stage','Колёса'], ...(ME ? [['inbox','Предложка']] : []), ['story','Закулисье']].forEach(([id, text]) => {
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
    act.append(title, box);
    const s = wheels[w] = {act, title, canvas, info:inf, rot:-Math.PI/2};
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
  const who = field('input', 'Ваше имя (необязательно)'); who.maxLength = 30;
  try { who.value = localStorage.getItem('viewerName') || ''; } catch (e) {}
  row.append(who, format, title, btn('Отправить в предложку', () => {
    const t = title.value.trim();
    if (t.length < 2) return msg.textContent = 'Напишите название.';
    if (Date.now() - sentAt < 30000) return msg.textContent = 'Подождите полминуты перед следующим вариантом.';
    add('suggestions', {to:focus, format:format.value, title:t, name:who.value.trim(), at:Date.now()}).then(() => {
      sentAt = Date.now(); title.value = '';
      toast('Вариант отправлен на рассмотрение добрякам.');
      try { localStorage.setItem('viewerName', who.value.trim()); } catch (e) {}
      msg.textContent = LIVE ? '' : 'Сохранено только в этом браузере: Firebase ещё не настроен.';
    }, () => msg.textContent = 'Не отправилось. Попробуйте позже.');
  }));
  const head = el('h3'); head.id = 'sugTitle';
  card.append(head, row, msg); $('#stageTab').append(card);
}
function buildPanel() {
  const login = el('div', null, 'card row'); login.id = 'login';
  const mail = field('input', 'Почта'), pass = field('input', 'Пароль'); pass.type = 'password';
  mail.type = 'email'; mail.autocomplete = 'username'; pass.autocomplete = 'current-password';
  for (const f of [mail, pass]) { f.autocapitalize = 'off'; f.spellcheck = false; f.onkeydown = e => { if (e.key === 'Enter') enter.click(); }; }
  const msg = el('b'); msg.setAttribute('role', 'status'); msg.style.flexBasis = '100%';
  const enter = btn('Войти', () => {
    msg.textContent = 'Входим…';
    auth.signInWithEmailAndPassword(mail.value.trim(), pass.value).then(() => { msg.textContent = ''; note = ''; render(); }, e => {
      const why = {'auth/invalid-credential':'Неверная почта или пароль.', 'auth/wrong-password':'Неверный пароль.',
        'auth/user-not-found':'Такой почты нет.', 'auth/invalid-email':'Почта написана с ошибкой.',
        'auth/too-many-requests':'Слишком много попыток, подождите несколько минут.', 'auth/network-request-failed':'Нет связи с Firebase: проверьте интернет или VPN.'};
      msg.textContent = (why[e.code] || 'Не получилось войти.') + ' (' + (e.code || e.message) + ')';
    });
  });
  const show = btn('Показать пароль', () => pass.type = pass.type === 'password' ? 'text' : 'password');
  login.append(mail, pass, show, enter, msg);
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
    const t = title.value.trim(); if (t) add(`wheels/${him}/${bucket(cat.value)}`, {title:t, cat:cat.value, added:now()}).then(() => title.value = '');
  }));
  addCard.append(el('h3', 'Задание для: ' + NAME[him]), row);
  const swapCard = el('div', null, 'card row'), date = field('input', 'Дедлайн'); date.type = 'date';
  date.id = 'date'; date.onchange = () => write('state/deadlines/' + ME, date.value || null);
  const swap = btn('', () => write('state/swap/' + ME, vote(ME) > round() ? round() : round() + 1));
  swap.id = 'swap';
  swapCard.append(el('b', 'Мой дедлайн'), date, swap);
  p.append(addCard, swapCard);
  if (ME === 'chopich') {
    const card = el('div', null, 'card row'), when = field('input', 'Когда крутить колёса'), msg = el('b');
    when.type = 'datetime-local';
    card.append(el('b', 'Таймер колёс'), when,
      btn('Завести таймер', () => {
        const at = new Date(when.value).getTime();
        if (!(at > now())) return msg.textContent = 'Выберите время в будущем.';
        msg.textContent = 'Таймер заведён.';
        write('state/timer', {at, seed: Math.random().toString(36).slice(2)});
      }),
      btn('Остановить таймер', () => { msg.textContent = ''; write('state/timer', null); }), msg);
    p.prepend(card);
  }
  if (LIVE) p.append(btn('Выйти из кабинета', () => auth.signOut()));
  $('#stageTab').append(login, p);
}
build(); connect();
document.fonts.ready.then(render);
document.fonts.load('30px Sovin').then(render, () => {});
document.fonts.load('30px Castle').then(render, () => {});
const sky = el('div'); sky.id = 'stars'; sky.setAttribute('aria-hidden', 'true');
for (let i = 0; i < 45; i++) { const st = el('i'), size = 2 + Math.random()*5;
  st.style.cssText = `left:${Math.random()*100}%;width:${size}px;height:${size}px;animation-duration:${6+Math.random()*10}s;animation-delay:-${Math.random()*16}s`; sky.append(st); }
document.body.append(sky);
