let guestId = localStorage.getItem('ph_gid') || ('g_' + Math.random().toString(36).slice(2, 10));
localStorage.setItem('ph_gid', guestId);

const ENTRY_MSGS = [
  "오늘 하루도 버텨내느라 애쓰셨습니다.",
  "잠시 숫자는 잊고, 숨을 고르세요.",
  "이 밤이 지나면 다시 아침이 옵니다.",
  "지금 이 순간만큼은 아무것도 증명하지 않아도 됩니다.",
  "당신의 가치는 차트 위에 있지 않습니다."
];
document.getElementById('entry-msg').textContent = ENTRY_MSGS[Math.floor(Math.random() * ENTRY_MSGS.length)];

const SCENES = [
  { c: ['#1a1829','#3b2d40','#523a44'], h: '<svg viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0,100 L0,75 Q80,55 160,72 L185,50 L215,50 L240,72 Q320,58 400,76 L400,100 Z"/><path d="M165,52 Q200,32 235,52 Z"/></svg>' },
  { c: ['#211524','#472a38','#633c44'], h: '<svg viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0,100 L0,82 L400,82 L400,100 Z"/><rect x="168" y="36" width="8" height="48"/><rect x="224" y="36" width="8" height="48"/><path d="M150,34 Q200,24 250,34 L246,42 Q200,34 154,42 Z"/><rect x="162" y="48" width="76" height="5"/></svg>' },
  { c: ['#161c2e','#2d3854','#454a66'], h: '<svg viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0,100 L0,80 L170,80 L170,48 L200,18 L230,48 L230,80 L400,80 L400,100 Z"/></svg>' },
  { c: ['#10212b','#1e3b4a','#2f525e'], h: '<svg viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0,100 L0,70 Q100,60 200,72 T400,68 L400,100 Z"/></svg>' }
];
let sceneIdx = 0;
function applyScene(idx) {
  sceneIdx = (idx + SCENES.length) % SCENES.length;
  const s = SCENES[sceneIdx];
  document.documentElement.style.setProperty('--bg1', s.c[0]);
  document.documentElement.style.setProperty('--bg2', s.c[1]);
  document.documentElement.style.setProperty('--bg3', s.c[2]);
  document.getElementById('horizon').innerHTML = s.h;
}
applyScene(0);

let soundOn = false, actx = null;
document.getElementById('snd-btn').onclick = (e) => { soundOn = !soundOn; e.target.textContent = soundOn ? '🔔' : '🔕'; };
function chime(freq = 432) {
  if (!soundOn) return;
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq, actx.currentTime);
    g.gain.setValueAtTime(0.001, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.08, actx.currentTime + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 2.2);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 2.2);
  } catch (e) {}
}
const vibe = (p) => { if (navigator.vibrate) navigator.vibrate(p); };

document.getElementById('mini-btn').onclick = () => window.open(location.href, 'ph_mini', 'width=340,height=520');

const entry = document.getElementById('entry'), eCandle = document.getElementById('entry-candle'), eFill = document.getElementById('entry-fill');
let holdT = null;
function startEntry(e) {
  e.preventDefault(); document.body.classList.add('cinema'); vibe(18);
  eFill.style.transition = 'width 3s linear'; eFill.style.width = '100%';
  holdT = setTimeout(() => {
    vibe([35, 50, 35]); chime(528);
    entry.classList.add('hide'); document.body.classList.remove('cinema');
    eFill.style.transition = 'none'; eFill.style.width = '0%';
    const sg = document.getElementById('swipe-guide');
    sg.classList.add('show'); setTimeout(() => sg.classList.remove('show'), 3200);
  }, 3000);
}
function endEntry() {
  if (holdT) { clearTimeout(holdT); holdT = null; }
  document.body.classList.remove('cinema'); eFill.style.transition = 'width 0.2s'; eFill.style.width = '0%';
}
eCandle.addEventListener('touchstart', startEntry, {passive:false}); eCandle.addEventListener('touchend', endEntry);
eCandle.addEventListener('mousedown', startEntry); eCandle.addEventListener('mouseup', endEntry); eCandle.addEventListener('mouseleave', endEntry);
document.getElementById('open-candle').onclick = () => {
  document.getElementById('entry-msg').textContent = ENTRY_MSGS[Math.floor(Math.random() * ENTRY_MSGS.length)];
  entry.classList.remove('hide');
};

const POSTURES = [
  { n: '서기', cls: '', svg: '<circle cx="50" cy="24" r="12"/><path d="M34 102 L38 44 C38 38, 62 38, 62 44 L66 102 Z"/>' },
  { n: '기도', cls: '', svg: '<circle cx="50" cy="38" r="13"/><path d="M26 100 C26 66, 34 56, 50 56 C66 56, 74 66, 74 100 Z"/>' },
  { n: '걷기', cls: 'walk', svg: '<circle cx="50" cy="24" r="12"/><path d="M36 98 L40 44 C40 38, 60 38, 60 44 L64 98 L55 98 L50 72 L45 98 Z"/>' }
];
let pIdx = 0;
function setPosture(i) {
  pIdx = i % POSTURES.length;
  const svg = document.getElementById('avt-svg');
  svg.innerHTML = POSTURES[pIdx].svg;
  svg.className = 'avatar-svg ' + POSTURES[pIdx].cls;
  document.getElementById('posture-tag').textContent = POSTURES[pIdx].n;
}
setPosture(0);
document.getElementById('avt-btn').onclick = () => { vibe(15); setPosture(pIdx + 1); };
let sx = 0;
const appEl = document.getElementById('app');
appEl.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, {passive:true});
appEl.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 65) { vibe(12); applyScene(sceneIdx + (dx < 0 ? 1 : -1)); }
}, {passive:true});
document.getElementById('prev-bg').onclick = () => applyScene(sceneIdx - 1);
document.getElementById('next-bg').onclick = () => applyScene(sceneIdx + 1);

let stTimer = null;
function showStage(visual, title, desc, animCls) {
  const st = document.getElementById('stage'), v = document.getElementById('st-v');
  v.className = 'st-visual ' + animCls; v.textContent = visual;
  document.getElementById('st-t').textContent = title;
  document.getElementById('st-d').textContent = desc;
  st.classList.add('show');
  clearTimeout(stTimer);
  stTimer = setTimeout(() => st.classList.remove('show'), 2700);
}
document.getElementById('stage').onclick = () => document.getElementById('stage').classList.remove('show');

document.getElementById('open-wish').onclick = () => document.getElementById('wish-sheet').classList.add('open');
document.getElementById('open-gone').onclick = () => document.getElementById('gone-sheet').classList.add('open');
document.querySelectorAll('.close-x').forEach(b => b.onclick = () => document.getElementById(b.dataset.close).classList.remove('open'));
document.querySelectorAll('.sheet-bg').forEach(bg => bg.onclick = e => { if (e.target === bg) bg.classList.remove('open'); });

const WISH_TOP8 = ['📈 원금 회복','🕊️ 마음의 평화','🌙 깊은 꿀잠','💰 보너스','❤️ 가족 건강','🌱 새 출발','💎 끝까지 버팀','🍀 작은 행운'];
const GONE_TOP8 = ['📉 국장 물림','💸 고물가·환율','🤬 회사 미친놈','🏠 대출 이자','🇺🇸 미장 변동성','🚫 스토커·진상','😮‍💨 끝없는 야근','🌙 지독한 불면'];

WISH_TOP8.forEach(txt => {
  const b = document.createElement('button'); b.className = 'chip'; b.textContent = txt;
  b.onclick = () => {
    document.getElementById('wish-sheet').classList.remove('open');
    vibe(20); chime(528);
    showStage('🏮', txt, '나도 원해 ✨ 그 간절한 마음이 오늘 밤 조용히 닿기를 바랍니다.', 'anim-rise');
  };
  document.getElementById('wish-chips').appendChild(b);
});

function runGone(txt) {
  const v = txt.trim(); if (!v) return;
  document.getElementById('gone-sheet').classList.remove('open');
  document.getElementById('gone-input').value = '';
  vibe([20, 40, 20]); chime(324);
  showStage('🌬️', v, '바람에 실려 흔적 없이 흩어졌습니다. 이제 마음에서 내려놓으세요.', 'anim-blow');
}
GONE_TOP8.forEach(txt => {
  const b = document.createElement('button'); b.className = 'chip'; b.textContent = txt;
  b.onclick = () => runGone(txt);
  document.getElementById('gone-chips').appendChild(b);
});
document.getElementById('gone-submit').onclick = () => runGone(document.getElementById('gone-input').value);
document.getElementById('gone-input').onkeydown = e => { if (e.key === 'Enter') runGone(e.target.value); };

async function submitCustomWish() {
  const inp = document.getElementById('wish-input');
  const txt = inp.value.trim(); if (!txt) return;
  document.getElementById('wish-sheet').classList.remove('open');
  inp.value = ''; vibe(25); chime(528);
  showStage('🏮', txt, '당신의 바람이 밤하늘에 띄워졌습니다. 10분간 응원이 모이면 더 오래 머뭅니다.', 'anim-rise');
  await fetch('/api/wishes', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ action: 'create', text: txt, guest_id: guestId })
  }).catch(() => {});
  loadWishes();
}
document.getElementById('wish-submit').onclick = submitCustomWish;
document.getElementById('wish-input').onkeydown = e => { if (e.key === 'Enter') submitCustomWish(); };

const FLAGS = { KR:'🇰🇷', JP:'🇯🇵', US:'🇺🇸', GL:'🌍' };
function renderSky(list) {
  const sky = document.getElementById('sky'); sky.innerHTML = '';
  const maxCount = window.innerWidth < 420 ? 4 : 6;
  list.slice(0, maxCount).forEach((w, i) => {
    const el = document.createElement('div'); el.className = 'wish-pill';
    el.style.top = (14 + (i * 15) % 66) + '%';
    el.style.animationDuration = (18 + (i % 3) * 5) + 's';
    el.style.animationDelay = (-i * 4.5) + 's';
    let cnt = w.warmth_count || 0;
    const draw = () => el.innerHTML = `<span>${FLAGS[w.country]||'🌍'}</span><span>${w.text}</span><span class="w-num">🫂 ${cnt}</span>`;
    draw();
    el.onclick = () => {
      cnt++; draw(); vibe(20); chime(432);
      showStage('🫂', `"${w.text}"`, '그 간절한 바람이 꼭 이루어지길, 오늘 밤 저도 함께 마음을 보탭니다.', 'anim-hug');
      if (w.id) fetch('/api/wishes', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'warm', id:w.id}) }).catch(()=>{});
    };
    sky.appendChild(el);
  });
}

async function loadWishes() {
  try {
    const r = await fetch('/api/wishes'); if (!r.ok) throw 0;
    const d = await r.json();
    if (d.country === 'JP') applyScene(1);
    else if (d.country === 'US') applyScene(2);
    else if (d.country !== 'KR') applyScene(3);
    if (d.wishes && d.wishes.length) return renderSky(d.wishes);
  } catch (e) {}
  renderSky([
    { country:'KR', text:'오늘 밤은 푹 자고 싶다', warmth_count:3 },
    { country:'KR', text:'다시 일어설 용기를 주세요', warmth_count:5 },
    { country:'US', text:'Peace of mind tonight', warmth_count:2 },
    { country:'JP', text:'明日が穏やかでありますように', warmth_count:4 }
  ]);
}
loadWishes();
