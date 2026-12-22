/* === Estudo do Simão v4.0 — Simples, Claro & Só Matéria Já Dada === */
if (typeof VIEWS !== 'undefined' && !VIEWS.includes('materia')) VIEWS.splice(1, 0, 'materia');
if (typeof STEPS !== 'undefined' && STEPS.length >= 3) {
  STEPS[0] = ['Ler', 'Lê com calma um ponto de cada vez. Tenta explicar por palavras tuas.', 0];
  STEPS[1] = ['Lembrar', 'O resumo está tapado. Escreve ou diz em voz alta o que te lembras e depois confirma.', .45];
  STEPS[2] = ['Praticar', 'Testa o que aprendeste com perguntas rápidas e exercícios.', .75];
}

const DEF_REWARDS = [
  { id: 1, t: 'Escolher o filme de sexta-feira', pts: 120 },
  { id: 2, t: '30 min extra de jogos no fim de semana', pts: 180 },
  { id: 3, t: 'Escolher o jantar de sábado', pts: 300 }
];

const DEF_NOTAS_P1 = { por: 3, mat: 3, fq: 3, cn: 3, le2: 3, tic: 3, ing: 4, his: 4, geo: 4 };
const TAILORED_PLAN = { 1: ['mat', 'por'], 2: ['fq', 'le2'], 3: ['mat', 'cn'], 4: ['por', 'fq'], 5: ['mat', 'geo'], 6: ['por', 'his'], 0: ['', ''] };

function ensureV2State() {
  if (!S.srs || typeof S.srs !== 'object') S.srs = {};
  if (!Array.isArray(S.myCards)) S.myCards = [];
  if (!S.revPlan || typeof S.revPlan !== 'object') S.revPlan = {};
  if (!S.pin || !/^\d{4}$/.test(String(S.pin))) S.pin = '1234';
  if (!S.notas || typeof S.notas !== 'object') S.notas = {};
  if (!S._notasSeeded) {
    Object.entries(DEF_NOTAS_P1).forEach(([sid, val]) => {
      if (S.notas[sid] === undefined) S.notas[sid] = val;
    });
    if (!S.goal || S.goal === 45) S.goal = 30;
    if (JSON.stringify(S.plan) === JSON.stringify(DEFPLAN)) S.plan = JSON.parse(JSON.stringify(TAILORED_PLAN));
    S._notasSeeded = 1;
  }
  if (!S.goal || S.goal < 15 || S.goal > 120) S.goal = 30;
  if (!Array.isArray(S.rewards)) S.rewards = JSON.parse(JSON.stringify(DEF_REWARDS));
  if (!Array.isArray(S.reqs)) S.reqs = [];
  if (typeof S.spentXp !== 'number' || S.spentXp < 0) S.spentXp = 0;
  if (!S.qwStreak || typeof S.qwStreak !== 'object') S.qwStreak = {};
  if (!S.qwMeta || typeof S.qwMeta !== 'object') S.qwMeta = {};
  if (typeof S.qwGrad !== 'number' || S.qwGrad < 0) S.qwGrad = 0;
  if (!S.taught || typeof S.taught !== 'object') S.taught = {};
  if (!S.taughtTs || typeof S.taughtTs !== 'object') S.taughtTs = {};
  if (!S.myTopics || typeof S.myTopics !== 'object') S.myTopics = {};
  // Na primeira vez, pré-marcar a matéria do 1.º Período (o Simão pode ligar ou desligar qualquer tema no separador Matéria!)
  if (!S._taughtSeeded) {
    SUBJ.forEach(s => {
      (s.p1 || []).forEach(ti => {
        const k = s.id + '-' + ti;
        if (S.taught[k] === undefined) S.taught[k] = true;
      });
      const cur = (S.cur || {})[s.id];
      if (cur && cur.i !== undefined) S.taught[s.id + '-' + cur.i] = true;
      if ((ESCOLA.sum || {})[s.id]) {
        ESCOLA.sum[s.id].forEach(x => { if (x[2] !== undefined) S.taught[s.id + '-' + x[2]] = true; });
      }
    });
    S._taughtSeeded = 1;
  }
}
ensureV2State();

/* Preservar campos v2/v4 no merge() de backups / cloud sync */
const _origMerge = merge;
merge = function(a, b) {
  const m = _origMerge(a, b);
  m.srs = Object.assign({}, a.srs || {}, b.srs || {});
  m.revPlan = Object.assign({}, a.revPlan || {}, b.revPlan || {});
  m.fcDays = Object.assign({}, a.fcDays || {}, b.fcDays || {});
  m.wkClaims = Object.assign({}, a.wkClaims || {}, b.wkClaims || {});
  m.qwStreak = Object.assign({}, a.qwStreak || {}, b.qwStreak || {});
  m.qwMeta = Object.assign({}, a.qwMeta || {}, b.qwMeta || {});
  m.qwGrad = Math.max(a.qwGrad || 0, b.qwGrad || 0);
  // Merge S.taught respeitando a alteração mais recente (inclusive desmarcar um tema!)
  const at = a.taught || {}, bt = b.taught || {}, ats = a.taughtTs || {}, bts = b.taughtTs || {};
  m.taught = {}; m.taughtTs = {};
  const allTKeys = new Set([...Object.keys(at), ...Object.keys(bt)]);
  allTKeys.forEach(k => {
    const ta = ats[k] || 0, tb = bts[k] || 0;
    if (tb > ta) { m.taught[k] = !!bt[k]; m.taughtTs[k] = tb; }
    else if (ta > tb) { m.taught[k] = !!at[k]; m.taughtTs[k] = ta; }
    else { m.taught[k] = (k in bt) ? !!bt[k] : !!at[k]; m.taughtTs[k] = Math.max(ta, tb); }
  });
  m._taughtSeeded = (a._taughtSeeded || b._taughtSeeded) ? 1 : 0;
  m.myTopics = {};
  SUBJ.forEach(s => {
    const map = new Map();
    [...((a.myTopics && a.myTopics[s.id]) || []), ...((b.myTopics && b.myTopics[s.id]) || [])].forEach(x => map.set(x.id, x));
    if (map.size) m.myTopics[s.id] = [...map.values()];
  });
  m.pin = a.pin || b.pin || '1234';
  m.goal = a.goal || b.goal || 45;
  m.spentXp = Math.max(a.spentXp || 0, b.spentXp || 0);
  const mc = new Map();
  [...(a.myCards || []), ...(b.myCards || [])].forEach(x => mc.set(x.id, x));
  m.myCards = [...mc.values()];
  m.rewards = (b.rewards && b.rewards.length) ? b.rewards : (a.rewards && a.rewards.length ? a.rewards : JSON.parse(JSON.stringify(DEF_REWARDS)));
  const rq = new Map();
  [...(a.reqs || []), ...(b.reqs || [])].forEach(x => rq.set(x.id, x));
  m.reqs = [...rq.values()].sort((x, y) => y.id - x.id).slice(0, 40);
  return m;
};

/* Toast de feedback */
let toastTimer = null;
function showToast(msg) {
  const el = $('v2Toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

/* === 0. ZERO-CONFUSION NAVIGATION: ESTUDAR HOME/STUDY + SUB-TABS === */
let estudarMode = 'home'; // 'home' | 'study'
const subTabs = { testes: 'mt', progresso: 'res', pais: 'res' };

function setEstudarMode(mode, scroll = true) {
  estudarMode = mode === 'study' ? 'study' : 'home';
  document.body.classList.toggle('estudar-home', estudarMode === 'home');
  document.body.classList.toggle('estudar-study', estudarMode === 'study');
  if (estudarMode === 'home' && zenOn) setZen(false);
  if (scroll) window.scrollTo(0, 0);
}

function applySubTabs() {
  // Show sub-tab bars only on their active parent view
  if ($('subtabsTestes')) $('subtabsTestes').hidden = view !== 'testes';
  if ($('subtabsProgresso')) $('subtabsProgresso').hidden = view !== 'progresso';
  if ($('subtabsPais')) $('subtabsPais').hidden = view !== 'pais' || !paisUnlocked;

  // Toggle every section with data-subview
  document.querySelectorAll('[data-subview]').forEach(sec => {
    const [parent, sub] = sec.dataset.subview.split(':');
    if (parent !== view) { sec.hidden = true; return; }
    if (parent === 'pais' && !paisUnlocked) { sec.hidden = true; return; }
    sec.hidden = subTabs[parent] !== sub;
  });

  // Update aria-selected on sub-tab buttons
  document.querySelectorAll('[data-st]').forEach(btn => {
    const [parent, sub] = btn.dataset.st.split(':');
    btn.setAttribute('aria-selected', subTabs[parent] === sub ? 'true' : 'false');
  });
}

document.addEventListener('click', e => {
  const b = e.target.closest('button[data-st]');
  if (!b) return;
  const [parent, sub] = b.dataset.st.split(':');
  subTabs[parent] = sub;
  applySubTabs();
  if (parent === 'testes' && sub === 'fc') renderFlashcards(false);
  if (parent === 'progresso' && sub === 'rew') renderRewardsStudent();
  if (parent === 'pais' && sub === 'cfg' && paisUnlocked) renderPaisConfig();
});

/* Welcome guide dismissal */
if ($('homeWelcome')) {
  if (localStorage.getItem('estudo-simao-welcome') === '1') $('homeWelcome').hidden = true;
  if ($('btnHideWelcome')) $('btnHideWelcome').onclick = () => {
    $('homeWelcome').hidden = true;
    localStorage.setItem('estudo-simao-welcome', '1');
  };
}

/* Home quick subject/topic picker synced with selSub / selTopic */
function syncHomePickers() {
  if (!$('homeSub') || !$('homeTopic')) return;
  $('homeSub').innerHTML = SUBJ.map(s => `<option value="${s.id}">${esc(s.n)}</option>`).join('');
  $('homeSub').value = selSub.value || 'mat';
  fillHomeTopics();
}
function fillHomeTopics() {
  if (!$('homeSub') || !$('homeTopic')) return;
  const s = subOf($('homeSub').value);
  if (!s) return;
  $('homeTopic').innerHTML = s.t.map((t, i) => `<option value="${i}">${esc(t)}${s.p1.includes(i) ? ' · 1.º P' : ''}${curOf(s.id, i) ? ' · na aula' : ''}</option>`).join('') + '<option value="r">Revisão / TPC</option>';
  if ($('homeSub').value === selSub.value && selTopic.value) $('homeTopic').value = selTopic.value;
}
if ($('homeSub')) $('homeSub').onchange = fillHomeTopics;
if ($('btnOpenLesson')) $('btnOpenLesson').onclick = () => {
  if (run) { setEstudarMode('study'); return; }
  selSub.value = $('homeSub').value;
  fillTopics();
  selTopic.value = $('homeTopic').value;
  newTopic();
  setEstudarMode('study');
};
if ($('btnBackHome')) $('btnBackHome').onclick = () => {
  if (run && !breakMode) {
    showToast('Termina ou faz pausa na sessão antes de sair (ou usa o Modo Foco).');
    return;
  }
  setEstudarMode('home');
};
if ($('btnQuickFc')) $('btnQuickFc').onclick = () => {
  subTabs.testes = 'fc';
  showView('testes');
  renderFlashcards(false);
};
if ($('btnQuickCal')) $('btnQuickCal').onclick = () => {
  subTabs.testes = 'cal';
  showView('testes');
};
if ($('btnQuickDuv')) $('btnQuickDuv').onclick = () => {
  setEstudarMode('study', false);
  if ($('toolsAcc')) $('toolsAcc').open = true;
  setTimeout(() => $('duvidas') && $('duvidas').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
};

/* Quando se carrega em "Começar" na Missão ou "Estudar" noutros separadores -> abrir Study View! */
const _origGoStudy = goStudy;
goStudy = function() {
  showView('estudar', false);
  setEstudarMode('study', true);
};
const _origMissionClick = $('mission').onclick;
$('mission').onclick = e => {
  const b = e.target.closest('button');
  if (!b || !MS || run) return;
  if (b.dataset.ms === '1') {
    selSub.value = MS.ms.s; fillTopics(); selTopic.value = String(MS.ms.i); newTopic();
    dur = 25; renderDurs();
    setEstudarMode('study', true);
    start();
  } else if (b.dataset.ms === '2') {
    startQuiz(MS.q2.k, MS.q2.a);
  }
};
const _origStart = start;
start = function() {
  setEstudarMode('study', false);
  _origStart();
};
const _origRestoreRun = restoreRun;
restoreRun = function(st) {
  _origRestoreRun(st);
  if (run) setEstudarMode('study', false);
};

/* === 1. TEMA CLARO/ESCURO + SOM + PWA === */
let soundMuted = localStorage.getItem('estudo-simao-mute') === '1';
const _origBeep = beep;
beep = function() { if (!soundMuted) _origBeep(); };

function applyTheme(t) {
  const root = document.documentElement;
  if (t === 'dark' || t === 'light') {
    root.setAttribute('data-theme', t);
    localStorage.setItem('estudo-simao-theme', t);
  }
  const curT = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const btn = $('btnTheme');
  if (btn) {
    btn.innerHTML = curT === 'dark' ? '☀️ <span class="u-lbl">Claro</span>' : '🌙 <span class="u-lbl">Escuro</span>';
    btn.title = curT === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro';
  }
}
applyTheme(localStorage.getItem('estudo-simao-theme') || 'light');
if ($('btnTheme')) {
  $('btnTheme').onclick = () => {
    const curT = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(curT === 'dark' ? 'light' : 'dark');
  };
}

let deferredInstall = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
function syncInstallBtn() {
  if (!$('btnInstall')) return;
  $('btnInstall').hidden = isStandalone();
}
syncInstallBtn();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstall = e;
  syncInstallBtn();
});
window.addEventListener('appinstalled', () => {
  deferredInstall = null;
  if ($('btnInstall')) $('btnInstall').hidden = true;
  if ($('installModal')) $('installModal').hidden = true;
  showToast('App instalada com sucesso! 🎉');
});
function openInstallGuide() {
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const steps = isIOS ? `
    <p style="margin:0 0 8px">No <b>iPhone ou iPad (Safari)</b> instala-se em 3 toques:</p>
    <ol style="margin:0 0 12px;padding-left:20px;display:grid;gap:6px">
      <li>Certifica-te de que abriste este link no <b>Safari</b>.</li>
      <li>Toca no botão <b>Partilhar</b> (quadrado com seta para cima <code>□↑</code> na barra em baixo).</li>
      <li>Desliza e toca em <b>«Adicionar ao ecrã principal»</b> → <b>Adicionar</b>.</li>
    </ol>`
    : isAndroid ? `
    <p style="margin:0 0 8px">No <b>Android (Chrome / Edge)</b> instala-se em 2 toques:</p>
    <ol style="margin:0 0 12px;padding-left:20px;display:grid;gap:6px">
      <li>Toca nos <b>3 pontinhos (⋮)</b> no canto superior direito do Chrome.</li>
      <li>Escolhe <b>«Instalar aplicação»</b> ou <b>«Adicionar ao ecrã principal»</b> → <b>Instalar</b>.</li>
    </ol>`
    : `
    <p style="margin:0 0 8px">No <b>Computador (Chrome / Edge)</b>:</p>
    <ol style="margin:0 0 12px;padding-left:20px;display:grid;gap:6px">
      <li>Clica no ícone de <b>Instalar app</b> no lado direito da barra de endereço (ou no menu <code>⋮</code> → <i>Instalar Estudo do Simão</i>).</li>
    </ol>`;
  $('instBody').innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
      <img src="./icon-192.png" alt="Ícone Estudo do Simão" style="width:56px;height:56px;border-radius:14px;border:2px solid var(--edge)">
      <div><b>Estudo do Simão — 9.º Ano</b><div class="note">Abre em ecrã inteiro e funciona mesmo sem internet.</div></div>
    </div>
    ${steps}
    <p class="note" style="margin:0">Depois de instalada, fica com o ícone <b>9º</b> no ecrã inicial como qualquer outra app!</p>`;
  $('installModal').hidden = false;
}
if ($('btnInstall')) {
  $('btnInstall').onclick = async () => {
    if (deferredInstall) {
      deferredInstall.prompt();
      const res = await deferredInstall.userChoice.catch(() => null);
      if (res && res.outcome === 'accepted') {
        $('btnInstall').hidden = true;
        showToast('A instalar o Estudo do Simão...');
      }
      deferredInstall = null;
      return;
    }
    openInstallGuide();
  };
}
if ($('instX')) $('instX').onclick = () => { $('installModal').hidden = true; };
if ($('installModal')) $('installModal').onclick = e => { if (e.target === $('installModal')) $('installModal').hidden = true; };

/* === 2. MODO FOCO ECRÃ INTEIRO === */
let zenOn = false;
function setZen(on) {
  zenOn = !!on;
  if (zenOn) {
    if (view !== 'estudar') showView('estudar', false);
    setEstudarMode('study', false);
  }
  document.body.classList.toggle('zen-focus', zenOn);
  syncZenBar();
  if (zenOn) window.scrollTo({ top: 0, behavior: 'smooth' });
}
function syncZenBar() {
  if (!$('zenClock')) return;
  $('zenClock').textContent = $('clock').textContent;
  $('zenClock').classList.toggle('brk', !!breakMode);
  const s = subOf(selSub.value), tv = selTopic.value;
  $('zenTopic').textContent = s ? `${s.n} · ${tv === 'r' ? 'Revisão / TPC' : s.t[+tv]}` : 'Estudar';
  $('zenSub').textContent = run ? (breakMode ? 'Pausa de 5 min — descansa os olhos' : paused ? 'Em pausa' : 'Sessão a decorrer · foco total') : 'Temporizador pronto';
  $('zenStart').hidden = !!run;
  $('zenPause').hidden = !run || !!breakMode;
  $('zenPause').textContent = paused ? 'Continuar' : 'Pausa';
  $('zenStop').hidden = !run;
  $('zenStop').textContent = breakMode ? 'Saltar pausa' : 'Terminar';
  $('zenMute').textContent = soundMuted ? '🔇' : '🔊';
  $('zenMute').title = soundMuted ? 'Ativar som do alerta' : 'Silenciar som do alerta';
}
if ($('btnZen')) $('btnZen').onclick = () => setZen(!zenOn);
if ($('zenExit')) $('zenExit').onclick = () => setZen(false);
if ($('zenStart')) $('zenStart').onclick = () => { start(); syncZenBar(); };
if ($('zenPause')) $('zenPause').onclick = () => { pause(); syncZenBar(); };
if ($('zenStop')) $('zenStop').onclick = () => { if (breakMode) { endBreak(); } else { finish(false); } syncZenBar(); };
if ($('zenMute')) $('zenMute').onclick = () => {
  soundMuted = !soundMuted;
  localStorage.setItem('estudo-simao-mute', soundMuted ? '1' : '0');
  syncZenBar();
  showToast(soundMuted ? 'Som do temporizador silenciado.' : 'Som do temporizador ativo.');
};
if ($('zenParkForm')) $('zenParkForm').onsubmit = e => {
  e.preventDefault();
  const v = $('zenParkIn').value.trim();
  if (!v) return;
  S.parked.push({ id: Date.now(), t: v.slice(0, 120) });
  S.parked = S.parked.slice(-20);
  $('zenParkIn').value = '';
  save(); renderPark();
  showToast('Anotado para a pausa! Volta ao estudo.');
};

const _origSetClock = setClock;
setClock = function(sec) { _origSetClock(sec); if ($('zenClock')) $('zenClock').textContent = $('clock').textContent; };
const _origRunUI = runUI;
runUI = function() { _origRunUI(); syncZenBar(); };
const _origReset = reset;
reset = function() { _origReset(); syncZenBar(); };

function syncPrepPill() {
  const pill = $('prepPill');
  if (!pill) return;
  const boxes = [...document.querySelectorAll('#checklist input[type=checkbox]')];
  const n = boxes.filter(b => b.checked).length;
  pill.textContent = `${n}/${boxes.length} prontos`;
  pill.classList.toggle('ready', n === boxes.length && boxes.length > 0);
}
$('checklist').addEventListener('change', syncPrepPill);
syncPrepPill();

/* === 3. APRESENTAÇÃO TIPO LIVRO ESCOLAR (MANUAL COMPLETO POR DEFEITO) + LABORATÓRIOS + FQ === */
if (typeof lMode !== 'undefined') lMode = 'full';
const _origRenderLesson = renderLesson;
renderLesson = function() {
  _origRenderLesson();
  const s = subOf(selSub.value), tv = selTopic.value;
  syncZenBar();
  const lessonEl = document.querySelector('.lesson');
  if (lessonEl && s) lessonEl.style.setProperty('--subc', s.c);
  if (!s || tv === 'r') return;
  const ti = +tv;
  const chNum = ti + 1;
  const r = (R[s.id] || [])[ti];
  const d = (D[s.id] || [])[ti];
  const body = $('lBody');
  if ($('lSub')) $('lSub').textContent = `${s.n} · Capítulo ${chNum} de ${s.t.length}`;

  if (lTab === 0 && d && lMode === 'full') {
    const modeSwitch = `<div class="tb-mode chips" style="margin-bottom:16px"><button type="button" data-m="full" aria-pressed="true">📖 Manual completo</button><button type="button" data-m="quick" aria-pressed="false">📝 Só resumo</button></div>`;
    const figHtml = FIG[s.id + '-' + ti] ? `<figure class="fig2 tb-fig"><div class="tb-fig-lbl">Esquema do capítulo</div>${FIG[s.id + '-' + ti]()}</figure>` : '';
    const labBlock = LABS[s.id + '-' + ti] ? labHtml(s.id + '-' + ti) : '';
    const secsHtml = d.s.map((x, idx) => {
      const sec = `<article class="tb-sec"><h3 class="tb-sh"><span class="tb-num">${chNum}.${idx + 1}</span><span>${esc(x[0])}</span></h3><p class="tb-p">${esc(x[1])}</p></article>`;
      if (idx === 0 && (figHtml || labBlock)) return sec + figHtml + labBlock;
      return sec;
    }).join('');
    const fixarHtml = (r && r[0] && r[0].length)
      ? `<aside class="tb-box tb-fixar"><div class="tb-box-h">📌 Em resumo — Para fixar</div><ul class="tb-fix-list">${r[0].map(p => `<li>${esc(p)}</li>`).join('')}</ul></aside>`
      : '';
    const worksHtml = (d.w && d.w.length)
      ? `<section class="tb-box tb-works"><div class="tb-box-h">✏️ Exemplos resolvidos</div>${d.w.map((w, i) => {
          const n = wS[i] || 0;
          const allShown = n >= w[1].length;
          return `<div class="tb-ex"><div class="tb-ex-q"><span class="tb-ex-n">Exemplo ${i + 1}</span><b>${esc(w[0])}</b></div>${n > 0 ? `<ol class="tb-ex-steps">${w[1].slice(0, n).map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}${allShown ? `<div class="tb-ex-ans">✓ Resposta: ${esc(w[2])}</div>` : `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="small" data-w="${i}" style="flex:none">${n ? 'Próximo passo' : 'Ver passo a passo'}</button><button type="button" class="small" data-wall="${i}" style="flex:none">Ver resolução toda</button></div>`}</div>`;
        }).join('')}</section>`
      : '';
    const warnHtml = (d.e && d.e.length)
      ? `<aside class="tb-box tb-warn"><div class="tb-box-h">⚠️ Atenção — Erros a evitar</div><ul class="bad">${d.e.map(x => `<li>${esc(x)}</li>`).join('')}</ul></aside>`
      : '';
    const prevBtn = ti > 0 ? `<button type="button" class="small" data-chap="${ti - 1}">← Cap. ${ti}</button>` : '<span></span>';
    const nextChapBtn = ti + 1 < s.t.length ? `<button type="button" class="small" data-chap="${ti + 1}">Cap. ${ti + 2} →</button>` : '<span></span>';
    body.innerHTML = modeSwitch
      + `<div class="tb-chapter">${secsHtml}</div>`
      + fixarHtml + worksHtml + warnHtml
      + `<div class="lesson-next-bar tb-foot"><div class="tb-chap-nav">${prevBtn}${nextChapBtn}</div><button type="button" class="go" data-nexttab="1">Passo seguinte: 2. Lembrar →</button></div>`;
    return;
  }

  if (lTab === 0) {
    // Modo resumo rápido
    const chips = body.querySelector('.chips');
    if (chips) chips.innerHTML = `<button type="button" data-m="full" aria-pressed="false">📖 Manual completo</button><button type="button" data-m="quick" aria-pressed="true">📝 Só resumo</button>`;
    if (LABS[s.id + '-' + ti]) {
      const tmp = document.createElement('div');
      tmp.innerHTML = labHtml(s.id + '-' + ti);
      const fig = body.querySelector('figure.fig2');
      if (fig) fig.insertAdjacentElement('afterend', tmp.firstElementChild);
      else if (chips) chips.insertAdjacentElement('afterend', tmp.firstElementChild);
      else body.prepend(tmp.firstElementChild);
    }
    const nextBar = document.createElement('div');
    nextBar.className = 'lesson-next-bar';
    nextBar.innerHTML = `<button type="button" class="go" data-nexttab="1">Passo seguinte: 2. Lembrar →</button>`;
    body.appendChild(nextBar);
  }
  if (lTab === 1) {
    const cnt = allCards().filter(c => c.s === s.id).length;
    if (cnt) {
      const cardCta = document.createElement('div');
      cardCta.className = 'work gen';
      cardCta.style.marginTop = '14px';
      cardCta.innerHTML = `<b>🃏 Cartões rápidos de ${esc(s.n)} (${cnt} cartões)</b><p class="note" style="margin:4px 0 10px">Tenta responder de cabeça e vira o cartão para confirmar.</p><button type="button" class="hl" data-openfc="${s.id}">Abrir cartões</button>`;
      body.appendChild(cardCta);
    }
    const nextBar = document.createElement('div');
    nextBar.className = 'lesson-next-bar';
    nextBar.innerHTML = `<button type="button" class="go" data-nexttab="2">Passo seguinte: 3. Praticar →</button>`;
    body.appendChild(nextBar);
  }
  if (lTab === 2 && s.id === 'fq' && GEN_FQ[ti]) {
    if (!body.querySelector('.gen-fq')) {
      const wrap = document.createElement('div');
      wrap.innerHTML = `<h3 class="lh" style="margin-top:16px">Exercícios novos (Físico-Química)</h3><div class="work gen gen-fq">${genHtml()}</div>`;
      const qzcall = body.querySelector('.qzcall');
      if (qzcall) qzcall.insertAdjacentElement('afterend', wrap);
      else body.prepend(wrap);
    }
  }
};

const _origGenAct = genAct;
genAct = function(g, i) {
  const sid = selSub.value;
  if (sid === 'fq' && GEN_FQ[i]) {
    if (g === 'new') { gq = GEN_FQ[i](); gStep = 0; }
    else if (g === 'step') gStep++;
    else if (g === 'all') gStep = gq.s.length;
    else {
      gN++;
      if (g === 'ok') { gOk++; if (capOk('t', 3, 15)) S.xp += 3; else gCap = 1; save(); renderStats(); }
      gq = GEN_FQ[i](); gStep = 0;
    }
    return;
  }
  _origGenAct(g, i);
};

$('lBody').addEventListener('input', e => {
  const inp = e.target;
  if (!inp.dataset || !inp.dataset.lk) return;
  const box = inp.closest('.lab-box');
  if (!box) return;
  const key = box.dataset.lab;
  const val = parseFloat(inp.value);
  if (!labState[key]) labState[key] = Object.assign({}, LABS[key].init);
  labState[key][inp.dataset.lk] = (key.startsWith('mat-2') || key.startsWith('mat-4')) && inp.dataset.lk === 'a' && val === 0 ? 1 : val;
  const inner = box.querySelector('.lab-inner');
  const focusLk = inp.dataset.lk;
  inner.innerHTML = LABS[key].render(labState[key]);
  const again = inner.querySelector(`input[data-lk="${focusLk}"]`);
  if (again) again.focus();
});
$('lBody').addEventListener('click', e => {
  const wall = e.target.closest('button[data-wall]');
  if (wall) {
    const idx = +wall.dataset.wall;
    const d = (D[selSub.value] || [])[+selTopic.value];
    if (d && d.w && d.w[idx]) { wS[idx] = d.w[idx][1].length; renderLesson(); }
    return;
  }
  const chap = e.target.closest('button[data-chap]');
  if (chap) {
    if (run && !breakMode) { showToast('Termina ou faz pausa na sessão antes de mudar de capítulo.'); return; }
    selTopic.value = chap.dataset.chap;
    newTopic();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const nt = e.target.closest('button[data-nexttab]');
  if (nt) {
    lTab = +nt.dataset.nexttab;
    renderLesson();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const b = e.target.closest('button[data-openfc]');
  if (!b) return;
  if (zenOn) setZen(false);
  fcFilt = b.dataset.openfc;
  subTabs.testes = 'fc';
  showView('testes', true);
  renderFlashcards(true);
});

/* === 4. CARTÕES RÁPIDOS — ESTRITAMENTE SÓ MATÉRIA MARCADA COMO JÁ DADA === */
function isTopicTaught(sid, ti) {
  const s = subOf(sid);
  if (!s || ti === undefined || ti === null || ti < 0) return false;
  return !!(S.taught && S.taught[sid + '-' + ti]);
}
function setTopicTaught(sid, ti, val) {
  S.taught = S.taught || {};
  S.taughtTs = S.taughtTs || {};
  const k = sid + '-' + ti;
  S.taught[k] = !!val;
  S.taughtTs[k] = Date.now();
}
function taughtTopicsOf(sid) {
  const s = subOf(sid);
  if (!s) return [];
  return s.t.map((_, i) => i).filter(i => isTopicTaught(sid, i));
}
function allCardsRaw() {
  const base = CARDS.map((c, i) => {
    const ti = c[3] !== undefined ? c[3] : (i < BASE_CARD_COUNT ? BASE_CARD_TI[i] : undefined);
    return { key: 'b' + i, s: c[0], q: c[1], a: c[2], ti, custom: false };
  });
  const mine = (S.myCards || []).map(c => ({ key: 'u' + c.id, id: c.id, s: c.s, q: c.q, a: c.a, ti: null, custom: true }));
  return [...mine, ...base];
}
function allCards() {
  return allCardsRaw().filter(c => c.custom || isTopicTaught(c.s, c.ti));
}
let fcFilt = 'all', fcCur = null, fcFlipped = false;

function srsOf(key) { return (S.srs && S.srs[key]) || { due: '', ivl: 0, ease: 2.5, reps: 0 }; }
function isCardDue(key) { const st = srsOf(key); return !st.due || st.due <= today(); }
const FC_DAILY_GOAL = 10;
function fcTodayCount() {
  return (S.fcDay && S.fcDay.d === today()) ? (S.fcDay.n || 0) : 0;
}
function rateSM2(key, quality) {
  const st = Object.assign({ due: '', ivl: 0, ease: 2.5, reps: 0 }, srsOf(key));
  if (quality === 0) { st.reps = 0; st.ivl = 0; st.due = today(); }
  else {
    if (st.reps === 0) st.ivl = quality === 1 ? 1 : quality === 2 ? 3 : 6;
    else if (st.reps === 1) st.ivl = quality === 1 ? 2 : quality === 2 ? 6 : 10;
    else st.ivl = Math.max(1, Math.round(st.ivl * st.ease * (quality === 1 ? 0.8 : quality === 3 ? 1.3 : 1)));
    st.reps++;
    st.ease = Math.max(1.3, Math.min(3.0, st.ease + (quality === 3 ? 0.15 : quality === 1 ? -0.15 : 0)));
    st.due = addK(today(), st.ivl);
  }
  S.srs[key] = st;
  const td = today();
  const prevN = fcTodayCount();
  S.fcDay = { d: td, n: prevN + 1 };
  S.fcDays = S.fcDays || {};
  S.fcDays[td] = (S.fcDays[td] || 0) + 1;
  if (quality >= 2 && capOk('fc', 2, 40)) S.xp += 2;
  if (prevN < FC_DAILY_GOAL && S.fcDay.n === FC_DAILY_GOAL) {
    if (capOk('fcgoal', 5, 5)) S.xp += 5;
    confetti();
    showToast('🎉 Fizeste 10 cartões hoje! +5 pontos');
  }
  save(); renderStats(); renderWeeklyChallenges();
}
function pickNextFlashcard() {
  const pool = allCards().filter(c => fcFilt === 'all' || c.s === fcFilt);
  if (!pool.length) { fcCur = null; return; }
  const due = pool.filter(c => isCardDue(c.key));
  const list = due.length ? due : pool;
  const cand = list.filter(c => !fcCur || c.key !== fcCur.key || list.length === 1);
  fcCur = cand[Math.floor(Math.random() * cand.length)] || list[0];
  fcFlipped = false;
}
function renderFlashcards(pickNew = false) {
  const sec = $('flashcardsSec');
  if (!sec) return;
  const cards = allCards();
  const totalDue = cards.filter(c => isCardDue(c.key)).length;
  if ($('fcTabBadge')) $('fcTabBadge').textContent = String(totalDue);

  const pool = cards.filter(c => fcFilt === 'all' || c.s === fcFilt);
  const dueCnt = pool.filter(c => isCardDue(c.key)).length;
  const masteredCnt = pool.filter(c => srsOf(c.key).reps >= 2).length;

  $('fcFilter').innerHTML = `
    <div class="taught-banner" style="width:100%;margin-bottom:6px">
      <span>✅ Só matéria que já deste (${cards.length} cartões)</span>
      <button type="button" class="small" data-gomateria="${fcFilt === 'all' ? '' : fcFilt}">Alterar matéria →</button>
    </div>` + [['all', `Todas (${cards.length})`], ...SUBJ.map(s => {
    const n = cards.filter(c => c.s === s.id).length;
    return [s.id, `${s.n} (${n})`];
  })].map(([id, lbl]) => `<button type="button" data-fcf="${id}" aria-pressed="${id === fcFilt}">${esc(lbl)}</button>`).join('');

  $('fcDueInfo').innerHTML = `<span>Para hoje: <b>${dueCnt}</b></span> · <span>Já sabes: <b>${masteredCnt}/${pool.length}</b></span>`;

  if ($('fcGoalBar')) {
    const doneToday = fcTodayCount();
    const pct = Math.min(100, Math.round(doneToday / FC_DAILY_GOAL * 100));
    const reached = doneToday >= FC_DAILY_GOAL;
    $('fcGoalBar').classList.toggle('done', reached);
    $('fcGoalBar').innerHTML = `
      <div class="fc-goal-top">
        <span>${reached ? '✓ Meta de hoje feita! Podes parar ou continuar.' : '🎯 Objetivo de hoje (3 a 5 min)'}</span>
        <b>${doneToday}/${FC_DAILY_GOAL} cartões</b>
      </div>
      <div class="fc-goal-bar"><i style="width:${pct}%"></i></div>`;
  }

  const stillInPool = fcCur && pool.some(c => c.key === fcCur.key);
  if (pickNew || !stillInPool) pickNextFlashcard();
  if (!fcCur) {
    const subName = fcFilt !== 'all' && subOf(fcFilt) ? ` de ${esc(subOf(fcFilt).n)}` : '';
    $('fcStage').innerHTML = `<div class="panel" style="text-align:center;padding:22px"><p style="margin:0 0 12px;font-weight:700">Ainda não marcaste matéria dada${subName}.</p><p class="note" style="margin:0 0 14px">Vai ao separador <b>Matéria</b> e marca os temas que já deste nas aulas.</p><button type="button" class="go" data-gomateria="${fcFilt === 'all' ? 'mat' : fcFilt}">✅ Marcar matéria dada →</button></div>`;
    $('fcRates').hidden = true;
    return;
  }
  const s = subOf(fcCur.s);
  const st = srsOf(fcCur.key);
  const topicTag = (fcCur.ti !== null && fcCur.ti !== undefined && s.t[fcCur.ti]) ? s.t[fcCur.ti] : '';
  const nextInfo = st.ivl > 0 ? `Volta: ${st.due === today() ? 'hoje' : fmtD(st.due)}` : 'Novo';
  $('fcStage').innerHTML = `
    <div class="fc-card ${fcFlipped ? 'flipped' : ''}" id="fcCardEl" tabindex="0" role="button" aria-label="Virar cartão">
      <div class="fc-face fc-front">
        <span class="fc-sub" style="background:${s.c}">${esc(s.n)}${fcCur.custom ? ' · Meu' : ''}</span>
        <span class="fc-meta">${esc(nextInfo)}</span>
        <div class="fc-q">${esc(fcCur.q)}</div>
        <span class="fc-hint">${esc(topicTag ? topicTag + ' · ' : '')}Toca para virar</span>
        <button type="button" class="tts-btn fc-tts" data-fctts="q" title="Ouvir pergunta">🔊</button>
      </div>
      <div class="fc-face fc-back">
        <span class="fc-sub" style="background:${s.c}">${esc(s.n)} · Resposta</span>
        <span class="fc-meta">${fcCur.custom ? `<button type="button" class="small red" data-fcdel="${fcCur.id}" style="min-height:28px;padding:2px 8px;font-size:12px">Apagar</button>` : esc(nextInfo)}</span>
        <div class="fc-a">${esc(fcCur.a)}</div>
        <span class="fc-hint">Escolhe abaixo se sabias</span>
        <button type="button" class="tts-btn fc-tts" data-fctts="a" title="Ouvir resposta">🔊</button>
      </div>
    </div>`;
  $('fcRates').hidden = !fcFlipped;
}
if ($('fcFilter')) $('fcFilter').onclick = e => {
  const gm = e.target.closest('button[data-gomateria]');
  if (gm) { openMateriaTab(gm.dataset.gomateria || 'mat'); return; }
  const b = e.target.closest('button[data-fcf]');
  if (!b) return;
  fcFilt = b.dataset.fcf;
  renderFlashcards(true);
};
if ($('fcStage')) $('fcStage').onclick = e => {
  const gm = e.target.closest('button[data-gomateria]');
  if (gm) { openMateriaTab(gm.dataset.gomateria || 'mat'); return; }
  const tts = e.target.closest('button[data-fctts]');
  if (tts && fcCur) {
    e.stopPropagation();
    const txt = tts.dataset.fctts === 'a' ? fcCur.a : fcCur.q;
    speakText(txt, fcCur.s, tts);
    return;
  }
  const del = e.target.closest('button[data-fcdel]');
  if (del) {
    e.stopPropagation();
    S.myCards = (S.myCards || []).filter(c => c.id !== +del.dataset.fcdel);
    save(); showToast('Cartão apagado.'); renderFlashcards(true); return;
  }
  if (!fcCur) return;
  stopSpeech();
  fcFlipped = !fcFlipped;
  const el = $('fcCardEl');
  if (el) el.classList.toggle('flipped', fcFlipped);
  $('fcRates').hidden = !fcFlipped;
};
if ($('fcRates')) $('fcRates').onclick = e => {
  const b = e.target.closest('button[data-rate]');
  if (!b || !fcCur) return;
  const r = +b.dataset.rate;
  rateSM2(fcCur.key, r);
  const msgs = ['Volta já hoje para treinares!', 'Fica guardado para amanhã.', 'Boa! +2 pontos.', 'Fácil! +2 pontos.'];
  showToast(msgs[r]);
  renderFlashcards(true);
};
if ($('fcSubIn')) $('fcSubIn').innerHTML = SUBJ.map(s => `<option value="${s.id}">${esc(s.n)}</option>`).join('');
if ($('fcAddForm')) $('fcAddForm').onsubmit = e => {
  e.preventDefault();
  const q = $('fcQIn').value.trim(), a = $('fcAIn').value.trim(), s = $('fcSubIn').value;
  if (!q || !a) return;
  S.myCards.unshift({ id: Date.now(), s, q: q.slice(0, 220), a: a.slice(0, 320) });
  save(); $('fcQIn').value = ''; $('fcAIn').value = '';
  fcFilt = s; renderFlashcards(true);
  showToast('Cartão guardado!');
};

document.addEventListener('keydown', e => {
  if (view !== 'testes' || subTabs.testes !== 'fc' || !$('quiz').hidden || !$('simModal').hidden) return;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
  if (e.code === 'Space' && fcCur) {
    e.preventDefault();
    fcFlipped = !fcFlipped;
    const el = $('fcCardEl');
    if (el) el.classList.toggle('flipped', fcFlipped);
    $('fcRates').hidden = !fcFlipped;
  } else if (fcFlipped && ['1', '2', '3', '4'].includes(e.key) && fcCur) {
    rateSM2(fcCur.key, +e.key - 1);
    renderFlashcards(true);
  }
});

/* === 5. TESTES DE TREINO + PASSOS ANTES DO TESTE + DATAS PT === */
let showAllTests = false;
function revMilestones(test) {
  return [
    { id: 'd10', off: -10, tag: '10 dias antes', txt: 'Ler os resumos e apontar dúvidas' },
    { id: 'd7', off: -7, tag: '1 semana antes', txt: 'Fazer cartões rápidos desta disciplina' },
    { id: 'd3', off: -3, tag: '3 dias antes', txt: 'Fazer um teste de treino e ver os erros' },
    { id: 'd1', off: -1, tag: 'Na véspera', txt: 'Rever pontos-chave (sem cansar)' }
  ].map(m => Object.assign({}, m, { date: addK(test.d, m.off) }));
}

renderTests = function() {
  const L = allTests();
  const visible = showAllTests ? L : L.slice(0, 6);
  $('tests').innerHTML = visible.length ? visible.map(t => {
    const s = subOf(t.s), n = daysTo(t.d), sel = tmOf(t.k) || [], dom = sel.filter(i => S.done[s.id + i]).length, open = tOpen === t.k;
    const cd = n === 0 ? '<span class="cd now">hoje</span>' : n === 1 ? '<span class="cd now">amanhã</span>' : `<span class="cd${n <= REV ? ' soon' : ''}">faltam ${n} dias</span>`;
    const rows = open ? s.t.map((x, i) => `<li><input type="checkbox" id="tm-${t.k}-${i}" data-t="${t.k}" data-pick="${i}" ${sel.includes(i) ? 'checked' : ''}><label for="tm-${t.k}-${i}">${esc(x)}</label><span></span></li>`).join('')
      : sel.map(i => `<li class="${S.done[s.id + i] ? 'ok' : ''}"><input type="checkbox" data-k="${s.id + i}" aria-label="${esc(s.t[i])}: já sei" ${S.done[s.id + i] ? 'checked' : ''}><span>${esc(s.t[i])}</span><button type="button" data-s="${s.id}" data-i="${i}">Estudar</button></li>`).join('');
    const msg = open ? 'Marca os temas que o professor disse que saem.' : !sel.length ? 'Ainda não marcaste o que sai neste teste.' : dom === sel.length ? 'Já sabes tudo! Faz um teste de treino.' : `Já sabes ${dom} de ${sel.length} temas.`;
    const ms = revMilestones(t);
    const doneMs = ms.filter(m => S.revPlan[t.k + '-' + m.id]).length;
    const revHtml = !open ? `<details class="rev-box"><summary>Passos antes do teste (${doneMs}/4)</summary><ul class="rev-list">${ms.map(m => {
      const rk = t.k + '-' + m.id, checked = !!S.revPlan[rk], isDue = m.date <= today() && !checked;
      return `<li class="${checked ? 'done' : ''}"><input type="checkbox" data-revplan="${rk}" ${checked ? 'checked' : ''}><span class="rev-tag${isDue ? ' due' : ''}">${m.tag} · ${m.date.slice(8)}/${m.date.slice(5, 7)}</span><span>${esc(m.txt)}</span></li>`;
    }).join('')}</ul></details>` : '';
    return `<div class="panel test" style="--c:${s.c}"><h3>${esc(t.n || s.n)}${cd}</h3><span class="when">${fmtD(t.d)}/${t.d.slice(0, 4)}${t.h ? ' · ' + t.h : ''}</span>${sel.length && !open ? `<div class="bar"><i style="width:${Math.round(dom / sel.length * 100)}%"></i></div>` : ''}<p class="warn">${msg}</p>${rows ? `<ul class="mt">${rows}</ul>` : ''}${revHtml}<div class="row" style="flex-wrap:wrap;gap:6px"><button type="button" class="small" data-open="${t.k}" style="flex:none">${open ? 'Guardar' : sel.length ? 'Mudar matéria' : 'Marcar matéria'}</button>${!open ? `<button type="button" class="small hl" data-vesp="${t.k}" style="flex:none">⚡ Rever antes</button><button type="button" class="small" data-sim="${t.k}" style="flex:none">Fazer teste</button>` : ''}${t.id ? `<button type="button" class="small red" data-del="${t.id}" style="flex:none">Apagar</button>` : ''}</div></div>`;
  }).join('')
    + (L.length > 6 ? `<div style="grid-column:1/-1;margin-top:4px"><button type="button" class="small" data-toggle-tests="1">${showAllTests ? 'Mostrar menos' : `Ver todos os ${L.length} testes`}</button></div>` : '')
    : '<p class="note">Sem testes marcados. Podes adicionar uma data aqui em baixo.</p>';
};

$('tests').addEventListener('change', e => {
  const rk = e.target.dataset && e.target.dataset.revplan;
  if (!rk) return;
  if (e.target.checked) S.revPlan[rk] = today(); else delete S.revPlan[rk];
  save(); renderTests();
});
$('tests').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.toggleTests) { showAllTests = !showAllTests; renderTests(); return; }
  if (b.dataset.vesp && !run) { openVespera(b.dataset.vesp); return; }
  if (b.dataset.sim && !run) { startSim(b.dataset.sim); return; }
});

const MESES_PT = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
(function initPtDate() {
  if (!$('ptDay')) return;
  const now = new Date();
  $('ptDay').innerHTML = Array.from({ length: 31 }, (_, i) => `<option value="${pad(i + 1)}" ${i + 1 === now.getDate() ? 'selected' : ''}>${pad(i + 1)}</option>`).join('');
  $('ptMonth').innerHTML = MESES_PT.map((m, i) => `<option value="${pad(i + 1)}" ${i === now.getMonth() ? 'selected' : ''}>${m}</option>`).join('');
  const y0 = now.getFullYear();
  $('ptYear').innerHTML = [y0, y0 + 1].map(y => `<option value="${y}">${y}</option>`).join('');
})();
$('tAdd').onsubmit = e => {
  e.preventDefault();
  const dStr = `${$('ptYear').value}-${$('ptMonth').value}-${$('ptDay').value}`;
  const dt = new Date(dStr + 'T12:00');
  if (isNaN(dt.getTime()) || dt.getMonth() + 1 !== +$('ptMonth').value) { $('tMsg').textContent = 'Essa data não existe no calendário.'; return; }
  if (daysTo(dStr) < 0) { $('tMsg').textContent = 'Essa data já passou.'; return; }
  const hora = ($('ptHour').value || '').trim().slice(0, 10);
  S.tx = S.tx || [];
  S.tx.push({ id: Date.now(), d: dStr, s: $('tSub').value, h: hora });
  save(); $('ptHour').value = '';
  $('tMsg').textContent = `Teste guardado para ${dStr.slice(8)}/${dStr.slice(5, 7)}/${dStr.slice(0, 4)}.`;
  renderTests(); renderWeek();
};
allTestsAll = function() {
  return [...TESTS, ...(ESCOLA.tests || []).filter(t => !TESTS.some(x => x[0] === t[0] && x[1] === t[1]))]
    .map(t => ({ k: t[0] + t[1], d: t[0], s: t[1], h: t[2], n: t[3] || '' }))
    .concat((S.tx || []).map(t => ({ k: 'm' + t.id, d: t.d, s: t.s, h: t.h || '', n: '', id: t.id })))
    .filter(t => t.d && t.d.length === 10 && subOf(t.s))
    .sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
};

/* === MOTOR DO TESTE DE TREINO === */
let SIM = null, simTick = null;
function nivelPT(pct) {
  if (pct >= 90) return { n: 5, txt: 'Nível 5 — Excelente!' };
  if (pct >= 70) return { n: 4, txt: 'Nível 4 — Muito Bom!' };
  if (pct >= 50) return { n: 3, txt: 'Nível 3 — Satisfaz' };
  if (pct >= 20) return { n: 2, txt: 'Nível 2 — Precisa de mais treino' };
  return { n: 1, txt: 'Nível 1 — Rever a matéria' };
}
function startSim(testKey) {
  const t = allTests().find(x => x.k === testKey);
  if (!t) return;
  const s = subOf(t.s), sel = tmOf(t.k) || [];
  const pool = sel.length ? sel.flatMap(ti => (QZ[t.s][ti] || []).map((_, qi) => [t.s, ti, qi])) : qAll(t.s);
  const count = Math.min(12, pool.length);
  if (!count) {
    showToast(`Marca primeiro a matéria já dada de ${s.n}!`);
    openMateriaTab(s.id);
    return;
  }
  const items = pickQ(pool, count);
  SIM = { t, sub: s, items, i: 0, ans: Array(count).fill(null), flags: Array(count).fill(false), done: false, left: count * 75, startXp: S.xp };
  $('simModal').hidden = false;
  document.body.style.overflow = 'hidden';
  clearInterval(simTick);
  simTick = setInterval(() => {
    if (!SIM || SIM.done) { clearInterval(simTick); return; }
    SIM.left--;
    if ($('simTimer')) $('simTimer').textContent = `${pad(Math.floor(SIM.left / 60))}:${pad(SIM.left % 60)}`;
    if (SIM.left <= 0) submitSim();
  }, 1000);
  renderSim();
}
function submitSim() {
  if (!SIM || SIM.done) return;
  SIM.done = true; clearInterval(simTick);
  let correct = 0; S.qw = S.qw || {};
  SIM.items.forEach((it, idx) => {
    const picked = SIM.ans[idx];
    const isOk = picked !== null && it.opts[picked] === it.ok;
    if (isOk) {
      correct++; if (capOk('q', 2, 80)) S.xp += 2;
      recordQuizOutcome(it, true, it.opts[picked]);
    } else {
      recordQuizOutcome(it, false, picked === null ? 'Sem resposta' : it.opts[picked]);
    }
  });
  const n = SIM.items.length;
  if (correct === n && capOk('q', 5, 80)) S.xp += 5;
  S.qh = S.qh || [];
  S.qh.push({ id: Date.now(), d: today(), s: SIM.sub.id, l: `Simulação: ${SIM.t.n || SIM.sub.n}`, c: correct, n });
  S.qh = S.qh.slice(-150);
  save(); renderAll();
  if (Math.round(correct / n * 100) >= 70) confetti();
  renderSim();
}
function renderSim() {
  const M = SIM, box = $('simBody');
  if (!M) return;
  $('simTitle').textContent = `Simulação · ${M.t.n || M.sub.n}`;
  $('simTimer').textContent = M.done ? 'Entregue' : `${pad(Math.floor(M.left / 60))}:${pad(M.left % 60)}`;
  if (M.done) {
    const n = M.items.length;
    const c = M.items.filter((it, idx) => M.ans[idx] !== null && it.opts[M.ans[idx]] === it.ok).length;
    const pct = Math.round(c / n * 100), nv = nivelPT(pct);
    const byTopic = {};
    M.items.forEach((it, idx) => {
      byTopic[it.ti] = byTopic[it.ti] || { ok: 0, tot: 0 };
      byTopic[it.ti].tot++;
      if (M.ans[idx] !== null && it.opts[M.ans[idx]] === it.ok) byTopic[it.ti].ok++;
    });
    const diagHtml = Object.entries(byTopic).map(([ti, v]) => {
      const tp = Math.round(v.ok / v.tot * 100);
      return `<div class="sim-diag-row"><span>${esc(M.sub.t[+ti])}</span><b style="color:${tp >= 50 ? 'var(--ok)' : 'var(--red)'}">${v.ok}/${v.tot} (${tp}%)</b><button type="button" class="small" data-simrev="${M.sub.id}-${ti}">Rever</button></div>`;
    }).join('');
    const wrongs = M.items.map((it, idx) => ({ it, idx })).filter(({ it, idx }) => M.ans[idx] === null || it.opts[M.ans[idx]] !== it.ok);
    box.innerHTML = `<div class="qzend"><div class="qzscore ${pct >= 50 ? '' : 'low'}">${pct}%</div><div class="sim-grade ${nv.n < 3 ? 'low' : ''}">${esc(nv.txt)}</div><p>${c} de ${n} certas · +${S.xp - M.startXp} pontos</p><h3 class="lh" style="width:100%;text-align:left">Diagnóstico por tema</h3><div class="sim-diag">${diagHtml}</div></div>`
      + (wrongs.length ? `<h3 class="lh">Correção das perguntas erradas / por responder</h3>` + wrongs.map(({ it, idx }) => `<div class="qzrev"><b>${idx + 1}. ${esc(it.q)}</b><span class="note">Tua resposta: ${M.ans[idx] === null ? 'Sem resposta' : esc(it.opts[M.ans[idx]])}</span><span class="ans">Certo: ${esc(it.ok)}</span><span class="note">${esc(it.ex)}</span></div>`).join('') : '<p class="note">Zero erros! Estás super preparado para este teste.</p>')
      + `<div class="row" style="margin-top:14px"><button type="button" class="go" data-simact="close">Fechar simulação</button></div>`;
    return;
  }
  const it = M.items[M.i], answered = M.ans.filter(x => x !== null).length;
  const dots = M.items.map((_, idx) => `<button type="button" class="sim-dot${idx === M.i ? ' cur' : M.ans[idx] !== null ? ' ans' : ''}${M.flags[idx] ? ' flg' : ''}" data-simgo="${idx}">${idx + 1}</button>`).join('');
  box.innerHTML = `<div class="sim-dots">${dots}</div><p class="note" style="margin:0 0 6px">Pergunta ${M.i + 1} de ${M.items.length} · ${answered} respondidas</p><span class="tag" style="background:${M.sub.c}">${esc(M.sub.t[it.ti])}</span><p class="qzq">${esc(it.q)}</p><div class="qzopts">${it.opts.map((o, j) => `<button type="button" class="qzo${M.ans[M.i] === j ? ' right' : ''}" data-simopt="${j}">${esc(o)}</button>`).join('')}</div><div class="row" style="margin-top:14px;flex-wrap:wrap"><button type="button" class="small" data-simact="prev" ${M.i === 0 ? 'disabled' : ''}>‹ Anterior</button><button type="button" class="small" data-simact="flag">${M.flags[M.i] ? '⚑ Marcada' : '⚐ Rever depois'}</button>${M.i + 1 < M.items.length ? '<button type="button" class="small go" data-simact="next">Seguinte ›</button>' : ''}<button type="button" class="hl" data-simact="submit" style="margin-left:auto">Entregar teste (${answered}/${M.items.length})</button></div>`;
}
if ($('simModal')) $('simModal').onclick = e => {
  const b = e.target.closest('button');
  if (!b || !SIM) return;
  if (b.id === 'simX' || b.dataset.simact === 'close') { clearInterval(simTick); $('simModal').hidden = true; document.body.style.overflow = ''; SIM = null; return; }
  if (b.dataset.simgo !== undefined) { SIM.i = +b.dataset.simgo; renderSim(); return; }
  if (b.dataset.simopt !== undefined) { SIM.ans[SIM.i] = +b.dataset.simopt; renderSim(); return; }
  if (b.dataset.simact === 'prev' && SIM.i > 0) { SIM.i--; renderSim(); return; }
  if (b.dataset.simact === 'next' && SIM.i + 1 < SIM.items.length) { SIM.i++; renderSim(); return; }
  if (b.dataset.simact === 'flag') { SIM.flags[SIM.i] = !SIM.flags[SIM.i]; renderSim(); return; }
  if (b.dataset.simact === 'submit') { submitSim(); $('simCard').scrollTop = 0; return; }
  if (b.dataset.simrev) {
    const [sid, ti] = b.dataset.simrev.split('-');
    clearInterval(simTick); $('simModal').hidden = true; document.body.style.overflow = ''; SIM = null;
    if (!run) { selSub.value = sid; fillTopics(); selTopic.value = ti; newTopic(); goStudy(); }
  }
};

/* === 6. META DIÁRIA + RECOMPENSAS + MATÉRIAS EM ACORDEÃO + JSON BACKUP === */
function availPts() { return Math.max(0, (S.xp || 0) - (S.spentXp || 0)); }

const _origRenderStats = renderStats;
renderStats = function() {
  _origRenderStats();
  const g = S.goal || 45, tm = S.days[today()] || 0;
  $('goalArc').style.strokeDashoffset = 69.1 * (1 - Math.min(tm / g, 1));
  const lbl = $('stToday') && $('stToday').nextElementSibling;
  if (lbl) lbl.textContent = `de ${g} min hoje`;
};

function renderRewardsStudent() {
  const box = $('rewStudent');
  if (!box) return;
  const bal = availPts(), pending = (S.reqs || []).filter(r => r.st === 'pending');
  box.innerHTML = `<div class="rew-bal">⭐ ${bal} pontos disponíveis para trocar <span class="note" style="font-weight:500">(trocar não baixa o teu nível!)</span></div><div class="rew-grid">${(S.rewards || []).map(r => {
    const ok = bal >= r.pts;
    return `<div class="panel rew-card"><div><h3>${esc(r.t)}</h3><div class="rew-cost">${r.pts} pontos</div></div><button type="button" class="${ok ? 'hl' : 'small'}" data-reqrew="${r.id}" ${ok ? '' : 'disabled'}>${ok ? 'Pedir recompensa' : `Faltam ${r.pts - bal} pts`}</button></div>`;
  }).join('')}</div>`
    + (pending.length ? `<h3 class="lh">Pedidos a aguardar aprovação dos pais</h3><ul class="rew-reqs">${pending.map(p => `<li><span><b>${esc(p.t)}</b> (${p.pts} pts · pedido em ${p.d.slice(8)}/${p.d.slice(5, 7)})</span><span class="cd soon">Pendente</span></li>`).join('')}</ul>` : '');
}
if ($('rewStudent')) $('rewStudent').onclick = e => {
  const b = e.target.closest('button[data-reqrew]');
  if (!b) return;
  const r = (S.rewards || []).find(x => x.id === +b.dataset.reqrew);
  if (!r || availPts() < r.pts) return;
  S.reqs.unshift({ id: Date.now(), rid: r.id, t: r.t, pts: r.pts, d: today(), st: 'pending' });
  save(); showToast(`Pedido enviado aos pais: "${r.t}"!`);
  renderRewardsStudent(); renderPaisConfig();
};

/* Matérias do 9.º ano em cartões acordeão limpos (collapsed by default!) */
let subjFilt = 'all';
const openSubjs = new Set();
renderSubjects = function() {
  if ($('subjFilter')) {
    $('subjFilter').innerHTML = [['all', 'Todos os temas'], ['p1', 'Só 1.º P'], ['todo', 'Por dominar'], ['done', 'Dominados']]
      .map(([k, lbl]) => `<button type="button" data-sf="${k}" aria-pressed="${k === subjFilt}">${lbl}</button>`).join('');
  }
  $('subjects').innerHTML = SUBJ.map(s => {
    const n = s.t.filter((_, i) => S.done[s.id + i]).length, p = Math.round(n / s.t.length * 100);
    const items = s.t.map((t, i) => ({ t, i, done: !!S.done[s.id + i], p1: s.p1.includes(i) }))
      .filter(x => subjFilt === 'all' || (subjFilt === 'p1' && x.p1) || (subjFilt === 'todo' && !x.done) || (subjFilt === 'done' && x.done));
    if (!items.length) return '';
    const isOpen = openSubjs.has(s.id) || subjFilt !== 'all';
    return `<details class="panel subj" style="--c:${s.c}" data-sid="${s.id}" ${isOpen ? 'open' : ''}>
      <summary>
        <div class="subj-hd"><h3>${esc(s.n)}</h3><span class="subj-cnt">${n} de ${s.t.length} <span class="subj-chev">▾</span></span></div>
        <div class="bar"><i style="width:${p}%"></i></div>
      </summary>
      <ul class="topics">${items.map(x => `<li class="${x.done ? 'ok' : ''}"><input type="checkbox" id="tp-${s.id}-${x.i}" data-k="${s.id + x.i}" ${x.done ? 'checked' : ''}><span>${esc(x.t)}${x.p1 ? ' <em class="p1">1.º P</em>' : ''}${curOf(s.id, x.i) ? ' <em class="p1 aulab">na aula</em>' : ''}</span><button type="button" data-s="${s.id}" data-i="${x.i}">Estudar</button></li>`).join('')}</ul>
    </details>`;
  }).join('') || '<p class="note">Nenhum tema corresponde a este filtro.</p>';
};
$('subjects').addEventListener('toggle', e => {
  const d = e.target;
  if (d && d.dataset && d.dataset.sid) {
    if (d.open) openSubjs.add(d.dataset.sid); else openSubjs.delete(d.dataset.sid);
  }
}, true);
if ($('subjFilter')) $('subjFilter').onclick = e => {
  const b = e.target.closest('button[data-sf]');
  if (!b) return;
  subjFilt = b.dataset.sf;
  renderSubjects();
};

if ($('bkJsonExp')) $('bkJsonExp').onclick = () => {
  S.bk = today(); save(); renderBk();
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `estudo-simao-${today()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500); showToast('Ficheiro de cópia guardado!');
};
if ($('bkJsonImp')) $('bkJsonImp').onchange = async e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data || typeof data !== 'object' || !('xp' in data)) throw 0;
    S = merge(data, S); ensureV2State(); save(); renderAll();
    showToast('Progresso restaurado a partir do ficheiro!');
  } catch (err) { showToast('Ficheiro inválido. Escolhe uma cópia do Estudo do Simão.'); }
  e.target.value = '';
};

/* === 7. ÁREA DOS PAIS PROTEGIDA POR PIN + WHATSAPP + GIAE + RECOMPENSAS === */
let paisUnlocked = false, pinEntry = '';
function syncPaisLock() {
  const gate = $('paisGate'), bar = $('paisBar');
  if (!gate) return;
  const isPais = view === 'pais';
  gate.hidden = !isPais || paisUnlocked;
  if (bar) bar.hidden = !isPais || !paisUnlocked;
  if (isPais && !paisUnlocked) renderPinDots();
  applySubTabs();
}
function renderPinDots(err = false) {
  const d = $('pinDots'); if (!d) return;
  d.classList.toggle('err', err);
  d.innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < pinEntry.length ? 'on' : ''}"></i>`).join('');
  if ($('pinHint')) $('pinHint').hidden = S.pin !== '1234';
}
function pushPinDigit(dig) {
  if (pinEntry.length >= 4) return;
  pinEntry += dig; renderPinDots(false);
  if (pinEntry.length === 4) {
    if (pinEntry === String(S.pin)) {
      paisUnlocked = true; pinEntry = '';
      syncPaisLock(); renderPaisConfig();
      showToast('Área dos Pais desbloqueada.');
    } else {
      renderPinDots(true);
      if ($('pinMsg')) $('pinMsg').textContent = 'PIN incorreto. Tenta novamente.';
      setTimeout(() => { pinEntry = ''; renderPinDots(false); }, 650);
    }
  }
}
if ($('pinPad')) $('pinPad').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.d) pushPinDigit(b.dataset.d);
  else if (b.dataset.act === 'clr') { pinEntry = ''; renderPinDots(false); if ($('pinMsg')) $('pinMsg').textContent = ''; }
  else if (b.dataset.act === 'bk') { pinEntry = pinEntry.slice(0, -1); renderPinDots(false); }
};
document.addEventListener('keydown', e => {
  if (view !== 'pais' || paisUnlocked) return;
  if (/^\d$/.test(e.key)) pushPinDigit(e.key);
  else if (e.key === 'Backspace') { pinEntry = pinEntry.slice(0, -1); renderPinDots(false); }
});
if ($('btnLockPais')) $('btnLockPais').onclick = () => {
  paisUnlocked = false; pinEntry = ''; syncPaisLock(); showToast('Área dos Pais bloqueada.');
};

const _origShowView = showView;
showView = function(v, scroll = true) {
  _origShowView(v, scroll);
  syncPaisLock();
  if (v === 'estudar') {
    document.body.classList.toggle('estudar-home', estudarMode === 'home');
    document.body.classList.toggle('estudar-study', estudarMode === 'study');
    if (estudarMode === 'home') syncHomePickers();
  }
  if (v === 'materia') renderMateria();
  if (v === 'testes') { renderMT(); renderFlashcards(false); }
  if (v === 'progresso') renderRewardsStudent();
  if (v === 'pais' && paisUnlocked) renderPaisConfig();
};

if ($('wkWa')) $('wkWa').onclick = () => {
  window.open('https://wa.me/?text=' + encodeURIComponent($('wkText').textContent || ''), '_blank', 'noopener');
};

if ($('sumDemo')) $('sumDemo').onclick = () => {
  $('sumIn').value = [
    'Matemática: Resolução de equações do 2.º grau completas com a fórmula resolvente e binómio discriminante.',
    'Físico-Química: Circuitos elétricos em série e em paralelo; medição de corrente e tensão (Lei de Ohm).',
    'História: A Crise de 1929 e a Grande Depressão; ascensão dos regimes totalitários na Europa.'
  ].join('\n');
  $('sumGo').click();
};
const _origSumGo = $('sumGo').onclick;
$('sumGo').onclick = () => {
  _origSumGo();
  if (aRes && aRes.length > 1) {
    const allBtn = document.createElement('button');
    allBtn.type = 'button'; allBtn.className = 'go'; allBtn.style.marginTop = '10px';
    allBtn.textContent = `Confirmar todos (${aRes.length} disciplinas)`;
    allBtn.onclick = () => {
      S.cur = S.cur || {};
      aRes.forEach(x => {
        S.cur[x.sid] = { i: x.g[0].i, d: today() };
        setTopicTaught(x.sid, x.g[0].i, true);
      });
      save(); renderAll();
      $('sumRes').innerHTML = `<p class="note" style="margin-top:8px">Feito! ${aRes.length} disciplinas atualizadas e marcadas como matéria dada.</p>`;
      showToast(`${aRes.length} temas do GIAE aplicados!`);
    };
    $('sumRes').appendChild(allBtn);
  }
};

function renderPaisConfig() {
  if (!$('paisReqs')) return;
  const pend = (S.reqs || []).filter(r => r.st === 'pending');
  const hist = (S.reqs || []).filter(r => r.st !== 'pending').slice(0, 5);
  $('paisBarBadge').textContent = pend.length ? `${pend.length} pedido(s) de recompensa por aprovar` : 'Tudo atualizado';
  $('paisReqs').innerHTML = pend.length ? pend.map(p => `<li><span><b>${esc(p.t)}</b> · ${p.pts} pts (${p.d.slice(8)}/${p.d.slice(5, 7)})</span><span style="display:flex;gap:6px"><button type="button" class="small hl" data-appreq="${p.id}">Aprovar</button><button type="button" class="small red" data-rejreq="${p.id}">Recusar</button></span></li>`).join('')
    : '<li><span class="note">Sem pedidos pendentes do Simão.</span></li>';
  if (hist.length) $('paisReqs').innerHTML += hist.map(p => `<li><span>${esc(p.t)} (${p.pts} pts)</span><span class="cd${p.st === 'ok' ? '' : ' now'}">${p.st === 'ok' ? 'Aprovado ✓' : 'Recusado'}</span></li>`).join('');
  $('paisRewList').innerHTML = (S.rewards || []).map(r => `<li><span><b>${esc(r.t)}</b> — ${r.pts} pts</span><button type="button" class="small red" data-delrew="${r.id}">Apagar</button></li>`).join('');
  if ($('cfgGoal')) $('cfgGoal').value = String(S.goal || 45);
  if ($('cfgGoalVal')) $('cfgGoalVal').textContent = `${S.goal || 45} min/dia`;
}
if ($('paisReqs')) $('paisReqs').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.appreq) {
    const req = S.reqs.find(x => x.id === +b.dataset.appreq); if (!req || req.st !== 'pending') return;
    req.st = 'ok'; S.spentXp = (S.spentXp || 0) + req.pts;
    save(); renderPaisConfig(); renderRewardsStudent(); showToast(`Recompensa aprovada: "${req.t}"!`);
  } else if (b.dataset.rejreq) {
    const req = S.reqs.find(x => x.id === +b.dataset.rejreq); if (!req) return;
    req.st = 'no'; save(); renderPaisConfig(); renderRewardsStudent(); showToast('Pedido recusado.');
  }
};
if ($('paisRewList')) $('paisRewList').onclick = e => {
  const b = e.target.closest('button[data-delrew]'); if (!b) return;
  S.rewards = (S.rewards || []).filter(r => r.id !== +b.dataset.delrew);
  save(); renderPaisConfig(); renderRewardsStudent();
};
if ($('rewAddForm')) $('rewAddForm').onsubmit = e => {
  e.preventDefault();
  const t = $('rewTitleIn').value.trim(), pts = parseInt($('rewPtsIn').value, 10);
  if (!t || !pts || pts < 10) return;
  S.rewards.push({ id: Date.now(), t: t.slice(0, 80), pts });
  $('rewTitleIn').value = ''; $('rewPtsIn').value = '';
  save(); renderPaisConfig(); renderRewardsStudent(); showToast('Recompensa adicionada!');
};
if ($('cfgGoal')) $('cfgGoal').oninput = e => {
  S.goal = +e.target.value; $('cfgGoalVal').textContent = `${S.goal} min/dia`; save(); renderStats();
};
if ($('pinChangeForm')) $('pinChangeForm').onsubmit = e => {
  e.preventDefault();
  const np = ($('pinNewIn').value || '').trim();
  if (!/^\d{4}$/.test(np)) { $('pinChMsg').textContent = 'O PIN deve ter exatamente 4 algarismos.'; return; }
  S.pin = np; $('pinNewIn').value = ''; save();
  $('pinChMsg').textContent = 'PIN dos Pais atualizado com sucesso!'; showToast('Novo PIN guardado.');
};

/* === 8. MOTOR INTELIGENTE DA MISSÃO DE HOJE (4 PRIORIDADES) + MATÉRIA VISÍVEL NOS MINI-TESTES === */
const DIAS_FULL = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
let msIdx = 0, msQueue = [];

function buildMissionQueue() {
  const q = [], seen = new Set();
  const push = item => {
    const k = item.s + '-' + item.i;
    if (seen.has(k) || !subOf(item.s)) return;
    seen.add(k);
    q.push(item);
  };
  const dow = new Date().getDay(), diaNome = DIAS_FULL[dow];

  // 1.ª Prioridade: Testes próximos (<= 14 dias)
  const soonTests = allTests().filter(t => daysTo(t.d) <= 14);
  soonTests.forEach(t => {
    const s = subOf(t.s), sel = tmOf(t.k) || [], dd = daysTo(t.d);
    const ti = sel.find(i => !S.done[t.s + i]) ?? (sel[0] !== undefined ? sel[0] : firstUndone(t.s));
    push({
      s: t.s, i: ti, p: 1, tag: '📅 Teste próximo',
      why: `Teste de ${t.n || s.n} ${dd === 0 ? 'hoje' : dd === 1 ? 'amanhã' : 'daqui a ' + dd + ' dias'} (${fmtD(t.d)})`
    });
  });

  // 2.ª Prioridade: Temas com erros recentes nos mini-testes + Disciplinas com nota mais baixa no 1.º P (<= 3)
  const errByTopic = {};
  Object.entries(S.qw || {}).forEach(([qid, cnt]) => {
    const parts = qid.split('-');
    if (parts.length < 2) return;
    const k = parts[0] + '-' + parts[1];
    errByTopic[k] = (errByTopic[k] || 0) + (cnt || 1);
  });
  Object.entries(errByTopic)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .forEach(([k, cnt]) => {
      const [sid, tiStr] = k.split('-'), ti = +tiStr;
      if (subOf(sid) && subOf(sid).t[ti] !== undefined) {
        push({
          s: sid, i: ti, p: 2, tag: '🎯 Reforço (erros)',
          why: `Erraste ${cnt} ${cnt === 1 ? 'pergunta' : 'perguntas'} deste tema nos mini-testes recentes`
        });
      }
    });

  const nextTestDays = sid => {
    const t = allTests().find(x => x.s === sid);
    return t ? daysTo(t.d) : 999;
  };
  const examPri = sid => sid === 'mat' ? 0 : sid === 'por' ? 1 : sid === 'fq' ? 2 : sid === 'cn' ? 3 : sid === 'le2' ? 4 : 5;
  const weakSubs = Object.entries(S.notas || {})
    .filter(([sid, n]) => subOf(sid) && n >= 1 && n <= 3)
    .sort((a, b) => (a[1] - b[1]) || (nextTestDays(a[0]) - nextTestDays(b[0])) || (examPri(a[0]) - examPri(b[0])));
  weakSubs.forEach(([sid, nota]) => {
    const c = (S.cur || {})[sid];
    const ti = (c && !S.done[sid + c.i]) ? c.i : firstUndone(sid);
    const td = nextTestDays(sid);
    const extra = td < 999 ? ` · próximo teste em ${td} dias` : (sid === 'mat' || sid === 'por' ? ' · Prova Final' : '');
    push({
      s: sid, i: ti, p: 2, tag: `🎯 Reforço (Nota ${nota})`,
      why: `Nota ${nota} no 1.º Período a ${subOf(sid).n}${extra}`
    });
  });

  // 3.ª Prioridade: O que estão a dar nas aulas agora (GIAE / Pais)
  Object.entries(S.cur || {})
    .sort((a, b) => (b[1].d || '').localeCompare(a[1].d || ''))
    .forEach(([sid, c]) => {
      if (!subOf(sid) || c.i === undefined) return;
      if (S.done[sid + c.i]) return;
      push({
        s: sid, i: c.i, p: 3, tag: '🏫 Nas aulas agora',
        why: `Matéria atual nas aulas${c.d ? ' (desde ' + c.d.slice(8) + '/' + c.d.slice(5, 7) + ')' : ''}`
      });
    });

  // 4.ª Prioridade: Plano da semana (dia de hoje) + Provas Finais (Mat/Por)
  const planToday = (S.plan[dow] || []).filter(Boolean);
  planToday.forEach(sid => {
    const c = (S.cur || {})[sid];
    const ti = c ? c.i : firstUndone(sid);
    const s = subOf(sid);
    const temaMotivo = c ? 'tema atual das aulas' : s.p1.includes(ti) ? 'tema do 1.º P ainda por dominar' : 'próximo tema por dominar';
    push({
      s: sid, i: ti, p: 4, tag: `🗓️ Plano de ${diaNome}`,
      why: `Disciplina do plano de ${diaNome} · ${temaMotivo}`
    });
  });

  // Fallback para garantir sempre várias sugestões para o botão "Trocar sugestão"
  ['mat', 'por', 'fq', 'cn', 'his', 'geo'].forEach(sid => {
    push({
      s: sid, i: firstUndone(sid), p: 4, tag: '📘 Sugestão de revisão',
      why: sid === 'mat' || sid === 'por' ? `${subOf(sid).n} tem Prova Final no 9.º ano` : `Tema do programa ainda por dominar`
    });
  });

  return {
    queue: q.slice(0, 6),
    diag: {
      soonCount: soonTests.length,
      errCount: Object.keys(errByTopic).length,
      weakCount: weakSubs.length,
      curCount: Object.keys(S.cur || {}).length,
      diaNome,
      planNames: planToday.map(id => subOf(id).n).join(' e ') || 'Descanso'
    }
  };
}

const _origRenderMission = renderMission;
renderMission = function() {
  const td = today(), { queue } = buildMissionQueue();
  msQueue = queue;
  if (msIdx >= msQueue.length) msIdx = 0;
  const ms = msQueue[msIdx] || { s: 'mat', i: 0, p: 4, tag: 'Sugestão', why: 'Matéria do 9.º ano' };

  const nt = allTests().find(t => daysTo(t.d) <= 14);
  const ne = Object.keys(S.qw || {}).length;
  const dow = new Date().getDay(), plan = (S.plan[dow] || []).filter(Boolean);
  let q2;
  const testHasQ = nt && ((tmOf(nt.k) || []).length > 0 || qAll(nt.s).length > 0);
  if (testHasQ) q2 = { k: 'test', a: nt.k, t: `Responder a 10 perguntas de ${subOf(nt.s).n}`, why: 'Para treinar para o próximo teste' };
  else if (ne >= 3) q2 = { k: 'err', t: `Rever os teus erros (${ne})`, why: 'Perguntas que erraste antes' };
  else {
    const candSubs = [...plan.filter(x => x !== ms.s), ...plan, ms.s, ...SUBJ.map(x => x.id)];
    const sid = candSubs.find(id => qAll(id).length > 0) || 'mat';
    q2 = { k: 'sub', a: sid, t: `Responder a 10 perguntas de ${subOf(sid).n}`, why: 'Só matéria que já deste nas aulas' };
  }

  const d1 = S.log.some(l => l.d === td && l.c), d2 = (S.qh || []).some(x => x.d === td);
  if (d2) { const x = (S.qh || []).filter(x => x.d === td).pop(); q2 = { t: `${x.l}: ${x.c}/${x.n}`, why: 'Feito hoje ✓' }; }
  if (d1 && d2 && S.md !== td) { S.md = td; S.xp += 10; save(); renderStats(); }

  MS = { ms, q2 };
  const s = subOf(ms.s);
  const swapLabel = msQueue.length > 1 ? '↻ Outro' : '';

  $('mission').innerHTML = `
    <div class="mhead">
      <b>O que fazer hoje</b>
      <span class="${d1 && d2 ? 'cd now ok2' : 'note'}">${d1 && d2 ? 'Feito! +10 pontos 🎉' : '2 passos simples (+10 pontos)'}</span>
    </div>
    <ol class="msteps">
      <li class="${d1 ? 'ok' : ''}">
        <span class="mn">${d1 ? '✓' : '1'}</span>
        <div>
          <span class="ms-prio p${ms.p}">${esc(ms.tag.replace(/^[^ ]+ /, ''))}</span>
          <b>Estudar 25 min · ${esc(s.n)}</b>
          <span class="note">${esc(s.t[ms.i])}</span>
        </div>
        ${d1 ? '' : `<div class="ms-acts">${swapLabel ? `<button type="button" class="small ms-swap" data-ms="swap" title="Escolher outro tema">${swapLabel}</button>` : ''}<button type="button" class="go" data-ms="1">Começar →</button></div>`}
      </li>
      <li class="${d2 ? 'ok' : ''}">
        <span class="mn">${d2 ? '✓' : '2'}</span>
        <div>
          <b>${esc(q2.t)}</b>
          <span class="note">${esc(q2.why)}</span>
        </div>
        ${d2 ? '' : '<button type="button" class="hl" data-ms="2">Fazer →</button>'}
      </li>
    </ol>`;
};

$('mission').onclick = e => {
  const b = e.target.closest('button');
  if (!b || !MS) return;
  if (b.dataset.ms === 'swap') {
    if (msQueue.length > 1) {
      msIdx = (msIdx + 1) % msQueue.length;
      renderMission();
    }
    return;
  }
  if (run) return;
  if (b.dataset.ms === '1') {
    selSub.value = MS.ms.s; fillTopics(); selTopic.value = String(MS.ms.i); newTopic();
    dur = 25; renderDurs();
    setEstudarMode('study', true);
    start();
  } else if (b.dataset.ms === '2') {
    if (MS.q2.k === 'sub' && qAll(MS.q2.a).length === 0) {
      showToast('Marca primeiro a matéria que já deste nas aulas!');
      openMateriaTab(MS.q2.a);
      return;
    }
    startQuiz(MS.q2.k, MS.q2.a);
  }
};

const _origRenderMT = renderMT;
renderMT = function() {
  _origRenderMT();
  const nt = allTests().find(t => daysTo(t.d) <= 45);
  let topHtml = '';
  if (nt) {
    const s = subOf(nt.s), dd = daysTo(nt.d), sel = tmOf(nt.k) || [];
    const cdTxt = dd === 0 ? 'hoje' : dd === 1 ? 'amanhã' : `faltam ${dd} dias`;
    const matHtml = sel.length
      ? `<div class="mt-topics">${sel.map(i => `<span class="mt-topic-chip${S.done[s.id + i] ? ' done' : ''}">${S.done[s.id + i] ? '✓ ' : ''}${esc(s.t[i])}</span>`).join('')}</div>`
      : `<div class="mt-warn-box">Ainda não marcaste os temas deste teste — usa a matéria já dada de ${esc(s.n)}.</div>`;
    topHtml += `
      <div class="panel mt-next-card" style="--c:${s.c}">
        <div class="mt-next-head">
          <b>Próximo teste: ${esc(nt.n || s.n)} · ${fmtD(nt.d)}${nt.h ? ' (' + esc(nt.h) + ')' : ''}</b>
          <span class="cd${dd <= REV ? ' soon' : ''}">${cdTxt}</span>
        </div>
        ${matHtml}
        <div class="row" style="flex-wrap:wrap;gap:8px">
          <button type="button" class="go" data-mtvesp="${nt.k}" style="flex:none;min-height:44px;font-size:15px">⚡ Rever antes do teste</button>
          <button type="button" class="small hl" data-mtsim="${nt.k}" style="flex:none">Fazer teste de treino</button>
          <button type="button" class="small" data-mtmark="${nt.k}" style="flex:none">${sel.length ? 'Mudar matéria' : 'Marcar matéria'}</button>
        </div>
      </div>`;
  }
  $('mtTop').innerHTML = topHtml;
};

$('minitestes').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || run) return;
  if (b.dataset.gomateria !== undefined) { openMateriaTab(b.dataset.gomateria || 'mat'); return; }
  if (b.dataset.mtvesp) { openVespera(b.dataset.mtvesp); return; }
  if (b.dataset.mtsim) { startSim(b.dataset.mtsim); return; }
  if (b.dataset.mtmark) {
    tOpen = b.dataset.mtmark;
    subTabs.testes = 'cal';
    applySubTabs();
    renderTests();
    window.scrollTo(0, 0);
  }
});

function renderNotasSummary() {
  const box = $('notasSummary');
  if (!box) return;
  const N = S.notas || {};
  const vals = SUBJ.map(s => N[s.id]).filter(v => v >= 1 && v <= 5);
  if (!vals.length) { box.innerHTML = ''; return; }
  const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1).replace('.', ',');
  const toRaise = vals.filter(v => v <= 3).length;
  const strong = vals.filter(v => v >= 4).length;
  const chips = SUBJ.filter(s => N[s.id]).map(s => {
    const v = N[s.id], cls = v >= 4 ? 'good' : v <= 2 ? 'low' : '';
    return `<span class="nota-chip ${cls}">${esc(s.n)} <i>${v}</i></span>`;
  }).join('');
  box.innerHTML = `
    <div class="panel notas-summary">
      <b>📊 Notas do 1.º Período</b>
      <div class="notas-kpis">
        <span class="notas-kpi">Média: <b>${avg}</b></span>
        <span class="notas-kpi">A melhorar (≤ 3): <b>${toRaise}</b></span>
        <span class="notas-kpi">Boas (4–5): <b>${strong}</b></span>
      </div>
      <div class="notas-chips">${chips}</div>
    </div>`;
}

/* === 9. ÁUDIO EM VOZ ALTA (WEB SPEECH API — pt-PT, en-GB, es-ES) === */
let ttsActiveBtn = null;
function stopSpeech() {
  try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
  if (ttsActiveBtn) {
    ttsActiveBtn.classList.remove('speaking');
    if (ttsActiveBtn.id === 'btnLessonTts') ttsActiveBtn.textContent = '🔊 Ouvir';
    else ttsActiveBtn.textContent = '🔊';
    ttsActiveBtn = null;
  }
}
function langForSub(sid) {
  if (sid === 'ing') return 'en-GB';
  if (sid === 'le2') return 'es-ES';
  return 'pt-PT';
}
function speakText(text, sid, btn) {
  if (!('speechSynthesis' in window)) { showToast('O teu telemóvel não suporta voz aqui.'); return; }
  const wasSame = ttsActiveBtn === btn;
  stopSpeech();
  if (wasSame) return;
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return;
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = langForSub(sid);
  u.rate = sid === 'ing' || sid === 'le2' ? 0.92 : 1.0;
  try {
    const voices = window.speechSynthesis.getVoices() || [];
    const pref = u.lang.toLowerCase();
    const match = voices.find(v => v.lang && v.lang.toLowerCase() === pref)
      || voices.find(v => v.lang && v.lang.toLowerCase().startsWith(pref.slice(0, 2)));
    if (match) u.voice = match;
  } catch (e) {}
  if (btn) {
    ttsActiveBtn = btn;
    btn.classList.add('speaking');
    btn.textContent = btn.id === 'btnLessonTts' ? '⏹ Parar' : '⏹';
  }
  u.onend = u.onerror = () => stopSpeech();
  window.speechSynthesis.speak(u);
}
if ($('btnLessonTts')) {
  $('btnLessonTts').onclick = () => {
    const sid = selSub.value, tv = selTopic.value;
    if (tv === 'r') { showToast('Escolhe um tema para ouvir.'); return; }
    const ti = +tv, r = (R[sid] || [])[ti], d = (D[sid] || [])[ti];
    let parts = [subOf(sid).t[ti] + '.'];
    if (lTab === 0 && d && lMode === 'full') parts = parts.concat(d.s.map(x => `${x[0]}. ${x[1]}`));
    else if (r) parts = parts.concat(r[0]);
    speakText(parts.join(' '), sid, $('btnLessonTts'));
  };
}
const _origNewTopic = newTopic;
newTopic = function() { stopSpeech(); _origNewTopic(); };

/* === 10. DESAFIOS DA SEMANA & ESCUDO DE SEQUÊNCIA (1/SEMANA) === */
const _origStreak = streak;
streak = function() {
  const wkStart = dkey(weekKeys(0)[0]);
  let n = 0, usedThisWeek = false;
  const d = new Date();
  if (!S.days[dkey(d)]) d.setDate(d.getDate() - 1);
  for (let guard = 0; guard < 400; guard++) {
    const k = dkey(d);
    if (S.days[k] > 0) {
      n++;
    } else if (!usedThisWeek && k >= wkStart && n > 0) {
      const prev = new Date(d); prev.setDate(prev.getDate() - 1);
      if (S.days[dkey(prev)] > 0) { usedThisWeek = true; }
      else break;
    } else {
      break;
    }
    d.setDate(d.getDate() - 1);
  }
  return n;
};
function shieldStatus() {
  const wks = weekKeys(0).map(dkey), td = today();
  const pastDays = wks.filter(k => k < td);
  const missed = pastDays.filter(k => !(S.days[k] > 0));
  const hadStudyBefore = pastDays.some(k => S.days[k] > 0);
  if (hadStudyBefore && missed.length >= 1) return { used: true, txt: '🛡️ Escudo usado' };
  return { used: false, txt: '🛡️ 1 escudo livre' };
}
function renderWeeklyChallenges() {
  const box = $('wkChalHome');
  if (!box) return;
  const w = weekData(0), wkId = w.ks[0];
  const wkSet = new Set(w.ks);
  const fcWk = w.ks.reduce((acc, k) => acc + ((S.fcDays && S.fcDays[k]) || 0), 0);
  const goodQuiz = (S.qh || []).filter(x => wkSet.has(x.d) && (x.c / x.n) >= 0.7).length;
  const chals = [
    { id: 'days4', lbl: 'Estudar 4 dias esta semana', cur: w.days, target: 4, pts: 50 },
    { id: 'fc30', lbl: 'Fazer 30 cartões rápidos', cur: fcWk, target: 30, pts: 30 },
    { id: 'qz2', lbl: '2 testes com 70% ou mais', cur: goodQuiz, target: 2, pts: 40 }
  ];
  S.wkClaims = S.wkClaims || {};
  let awarded = false;
  chals.forEach(c => {
    const ck = wkId + '-' + c.id;
    if (c.cur >= c.target && !S.wkClaims[ck]) {
      S.wkClaims[ck] = today();
      S.xp += c.pts;
      awarded = true;
      showToast(`🏆 Desafio feito: ${c.lbl}! +${c.pts} pts`);
    }
  });
  if (awarded) { save(); renderStats(); confetti(); }

  const doneCnt = chals.filter(c => c.cur >= c.target).length;
  const sh = shieldStatus();
  box.innerHTML = `
    <details class="panel wk-chal-card">
      <summary class="wk-chal-head" style="list-style:none;cursor:pointer">
        <h3>🏆 Desafios da semana (${doneCnt}/${chals.length})</h3>
        <span class="shield-pill${sh.used ? ' used' : ''}">${esc(sh.txt)}</span>
      </summary>
      <div class="wk-chal-list" style="margin-top:8px">
        ${chals.map(c => {
          const ok = c.cur >= c.target, pct = Math.min(100, Math.round(c.cur / c.target * 100));
          return `<div class="wk-chal${ok ? ' done' : ''}">
            <div class="wk-chal-top"><span>${ok ? '✓ ' : ''}${esc(c.lbl)}</span><span class="wk-chal-pts">${ok ? 'Ganho!' : `+${c.pts} pts`}</span></div>
            <div class="wk-chal-bar"><i style="width:${pct}%"></i></div>
            <span class="note" style="font-size:12px">${Math.min(c.cur, c.target)} de ${c.target}</span>
          </div>`;
        }).join('')}
      </div>
    </details>`;
}

/* === 11. TREINAR EXAME NACIONAL (MATEMÁTICA & PORTUGUÊS — SÓ MATÉRIA JÁ DADA) === */
function startProvaFinal(sid) {
  const s = subOf(sid);
  if (!s) return;
  const pool = qAll(sid);
  const count = Math.min(15, pool.length);
  if (!count) {
    showToast(`Marca primeiro a matéria já dada de ${s.n}!`);
    openMateriaTab(sid);
    return;
  }
  const items = pickQ(pool, count);
  SIM = {
    t: { k: 'pf-' + sid, d: today(), s: sid, n: `Exame Nacional · ${s.n}` },
    sub: s, items, i: 0,
    ans: Array(count).fill(null),
    flags: Array(count).fill(false),
    done: false,
    left: count * 72,
    startXp: S.xp
  };
  $('simModal').hidden = false;
  document.body.style.overflow = 'hidden';
  clearInterval(simTick);
  simTick = setInterval(() => {
    if (!SIM || SIM.done) { clearInterval(simTick); return; }
    SIM.left--;
    if ($('simTimer')) $('simTimer').textContent = `${pad(Math.floor(SIM.left / 60))}:${pad(SIM.left % 60)}`;
    if (SIM.left <= 0) submitSim();
  }, 1000);
  renderSim();
}

function renderProvaFinal() {
  const box = $('pfBox');
  if (!box) return;
  const hist = (S.qh || []).filter(x => x.s === 'mat' || x.s === 'por').slice(-8);
  let chartHtml = '';
  if (hist.length) {
    const W = 520, H = 150, padL = 36, padR = 16, padT = 18, padB = 26;
    const cw = W - padL - padR, ch = H - padT - padB;
    const xOf = idx => hist.length === 1 ? padL + cw / 2 : padL + (idx / (hist.length - 1)) * cw;
    const yOf = pct => padT + ch * (1 - pct / 100);
    const y70 = yOf(70), y50 = yOf(50);
    const pts = hist.map((h, i) => ({ x: xOf(i), y: yOf(Math.round(h.c / h.n * 100)), pct: Math.round(h.c / h.n * 100), s: h.s, d: h.d }));
    const poly = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    chartHtml = `
      <div class="pf-chart-wrap">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-size:12.5px;color:var(--soft)">
          <b>A tua evolução</b>
          <span>● Azul = Mat · ● Rosa = Por · Meta: 70%</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de evolução">
          <line x1="${padL}" y1="${y70.toFixed(1)}" x2="${W - padR}" y2="${y70.toFixed(1)}" stroke="var(--ok)" stroke-width="1.5" stroke-dasharray="5 4"/>
          <text x="4" y="${(y70 + 4).toFixed(1)}" font-size="11" font-weight="700" fill="var(--ok)">70%</text>
          <line x1="${padL}" y1="${y50.toFixed(1)}" x2="${W - padR}" y2="${y50.toFixed(1)}" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3"/>
          <text x="4" y="${(y50 + 4).toFixed(1)}" font-size="11" fill="var(--soft)">50%</text>
          <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--ink)" stroke-width="1.5"/>
          ${pts.length > 1 ? `<polyline points="${poly}" fill="none" stroke="var(--hero)" stroke-width="2.5" stroke-linejoin="round"/>` : ''}
          ${pts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="${p.s === 'mat' ? '#1f3a93' : '#c2255c'}" stroke="var(--panel)" stroke-width="2"/><text x="${p.x.toFixed(1)}" y="${Math.max(12, p.y - 9).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink)">${p.pct}%</text><text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="var(--soft)">${p.d.slice(8)}/${p.d.slice(5, 7)}</text>`).join('')}
        </svg>
      </div>`;
  }
  box.innerHTML = `
    <div class="panel pf-card">
      <div class="pf-head">
        <b>🎓 Treinar Exame Nacional</b>
        <span class="note">15 perguntas só da matéria já dada</span>
      </div>
      <div class="pf-btns">
        <button type="button" class="go" data-pf="mat" style="min-height:44px;font-size:15px">📐 Exame: Matemática</button>
        <button type="button" class="go" data-pf="por" style="min-height:44px;font-size:15px;background:#c2255c">📖 Exame: Português</button>
      </div>
      ${chartHtml}
    </div>`;
}
if ($('pfBox')) $('pfBox').onclick = e => {
  const b = e.target.closest('button[data-pf]');
  if (b && !run) startProvaFinal(b.dataset.pf);
};

/* === 12. ESTRITAMENTE SÓ MATÉRIA JÁ DADA NOS TESTES + FOLHA DE FÓRMULAS === */
const _origQAll = qAll;
qAll = function(sub) {
  return _origQAll(sub).filter(x => isTopicTaught(x[0], x[1]));
};

const _origRenderMT2 = renderMT;
renderMT = function() {
  _origRenderMT2();
  const taughtTot = SUBJ.reduce((acc, s) => acc + qAll(s.id).length, 0);
  if ($('mtScopeBar')) {
    $('mtScopeBar').innerHTML = `
      <div class="taught-banner" style="width:100%">
        <span>✅ Só perguntas da matéria que já deste (${taughtTot} perguntas)</span>
        <button type="button" class="small" data-gomateria="">Alterar matéria →</button>
      </div>`;
  }
  const H = S.qh || [];
  $('mtSubs').innerHTML = SUBJ.map(s => {
    const cnt = qAll(s.id).length;
    const h = H.filter(x => x.s === s.id);
    const avg = h.length ? Math.round(h.reduce((a, x) => a + x.c / x.n, 0) / h.length * 100) : null;
    const subTxt = cnt === 0 ? 'Sem matéria marcada — carregar' : (avg === null ? `${cnt} perguntas prontas` : `média ${avg}% · ${cnt} perg.`);
    return `<button type="button" class="mtb${cnt === 0 ? ' empty-mt' : ''}" style="--c:${s.c}" data-mt="${s.id}"><b>${esc(s.n)}</b><span>${subTxt}</span></button>`;
  }).join('');
};
$('minitestes').onclick = e => {
  const b = e.target.closest('button');
  if (!b || run) return;
  if (b.dataset.mt) {
    if (qAll(b.dataset.mt).length === 0) {
      showToast(`Marca primeiro o que já deste em ${subOf(b.dataset.mt).n}!`);
      openMateriaTab(b.dataset.mt);
      return;
    }
    startQuiz('sub', b.dataset.mt);
    return;
  }
  if (b.dataset.mtt) startQuiz('test', b.dataset.mtt);
  if (b.dataset.mtc) startQuiz('cur');
  if (b.dataset.mte) startQuiz('err');
};

const FORMULAS = {
  mat: {
    lbl: '📐 Matemática',
    items: [
      ['Intervalos (Reta Real)', '[a, b] fechado (inclui) · ]a, b[ aberto (exclui)', 'A ∩ B = parte comum aos dois; A ∪ B = tudo junto.'],
      ['Inequações (Regra de Ouro)', '−ax ≤ b ⇔ x ≥ −b/a', 'Ao multiplicar ou dividir por um número NEGATIVO, inverte sempre o sinal (< ↔ >, ≤ ↔ ≥)!'],
      ['Proporcionalidade Inversa', 'y = k / x  ·  k = x × y', 'Gráfico é uma hipérbole (não toca nos eixos). Se x duplica, y passa para metade.'],
      ['Fórmula Resolvente (2.º grau)', 'x = (−b ± √(b² − 4ac)) / (2a)', 'Δ > 0: 2 soluções · Δ = 0: 1 solução · Δ < 0: sem soluções reais.'],
      ['Trigonometria (SOH-CAH-TOA)', 'sen = Op/Hip · cos = Adj/Hip · tan = Op/Adj', 'Só se aplica em triângulos retângulos!'],
      ['Volumes de Sólidos', 'Cilindro: πr²h · Cone: ⅓πr²h · Esfera: ⁴⁄₃πr³', 'Pirâmide = ⅓ × Área da base × altura.'],
      ['Circunferência & Ângulos', 'Ângulo inscrito = Arco ÷ 2', 'Ângulo ao centro = igual ao arco. Soma âng. internos polígono: (n−2)×180°.'],
      ['Probabilidades (Laplace)', 'P(A) = Casos favoráveis ÷ Casos possíveis', '0 ≤ P(A) ≤ 1. Acontecimento contrário: P(não A) = 1 − P(A).']
    ]
  },
  fq: {
    lbl: '⚡ Físico-Química',
    items: [
      ['Rapidez Média', 'rₘ = s ÷ Δt  (em m/s)', 's = distância percorrida (m); Δt = intervalo de tempo (s).'],
      ['Converter km/h ↔ m/s', 'km/h → m/s (÷ 3,6)  ·  m/s → km/h (× 3,6)', 'Ex.: 72 km/h ÷ 3,6 = 20 m/s.'],
      ['Aceleração Média', 'aₘ = (v_f − v_i) ÷ Δt  (em m/s²)', 'a > 0: acelerado · a < 0: retardado (travagem) · a = 0: uniforme.'],
      ['Gráficos x-t vs v-t', 'x-t horizontal = parado · v-t horizontal = v constante', 'A área debaixo do gráfico v-t dá a distância percorrida!'],
      ['Leis de Newton & Peso', 'F_R = m × a  ·  P = m × g', '1.ª Lei: Inércia · 2.ª Lei: F_R = m·a · 3.ª Lei: Ação-Reação (corpos diferentes). Terra: g ≈ 9,8 m/s².'],
      ['Impulsão (Arquimedes)', 'I = P_real − P_aparente', 'Flutua se I ≥ P (ou densidade corpo ≤ líquido). Afunda se P > I.'],
      ['Lei de Ohm & Circuitos', 'U = R × I  ·  R = U ÷ I', 'U em Volts (V), I em Amperes (A), R em Ohms (Ω). Amperímetro em série; Voltímetro em paralelo.'],
      ['Potência, Energia & Átomo', 'P = U × I · E = P × Δt · A = Z + N', 'kWh = kW × horas. Z = protões; A = protões + neutrões.']
    ]
  },
  por: {
    lbl: '📖 Português',
    items: [
      ['Complemento Direto vs Indireto', 'CD → o/a/os/as · CI → lhe/lhes', 'CD responde a «o quê?/quem?»; CI responde a «a quem?».'],
      ['Predicativo do Sujeito', 'Verbos: ser, estar, ficar, parecer, continuar', 'Ex.: «O Simão ficou contente» → «contente» = predicativo do sujeito.'],
      ['Complemento Oblíquo vs Modificador', 'Oblíquo = exigido pelo verbo (não se retira)', 'Ex.: «Fui a Braga» (obrigatório = oblíquo) vs «Estudei em Braga» (retirável = modificador).'],
      ['Discurso Direto → Indireto', 'Presente → Imperfeito · Futuro → Condicional', 'Hoje → naquele dia · Amanhã → no dia seguinte · Ontem → no dia anterior · Este → aquele.'],
      ['Auto da Barca do Inferno', 'Glória: Parvo + 4 Cavaleiros', 'Inferno: Fidalgo (vaidade), Onzeneiro (avareza), Sapateiro (roubo), Frade (luxúria), Brízida, Judeu, Corregedor, Procurador, Enforcado.'],
      ['Recursos Expressivos', 'Metáfora · Comparação · Personificação · Hipérbole', 'Anáfora (repetição no início), Ironia (dizer o contrário), Antítese (ideias opostas).']
    ]
  },
  ing: {
    lbl: '🇬🇧 Inglês',
    items: [
      ['Passive Voice', 'be (tense) + Past Participle (3rd col. / -ed)', 'Present: is/are + pp · Past: was/were + pp · Future: will be + pp.'],
      ['Reported Speech (Backshift)', 'Present → Past · Past → Past Perfect · will → would', 'today → that day · tomorrow → the next day · yesterday → the day before.'],
      ['Conditionals', '1st: If + Present, will · 2nd: If + Past, would', '3rd (impossible past): If + had + pp, would have + pp.'],
      ['Modal Verbs', 'mustn\'t (proibido) ≠ don\'t have to (não precisas)', 'should (conselho) · can/could (capacidade/pedido) · might/may (possibilidade).'],
      ['Relative Pronouns', 'who (pessoas) · which (coisas) · whose (posse)', 'where (lugares) · that (pessoas ou coisas em defining clauses).'],
      ['Writing Linkers', 'Firstly · Moreover · However · In conclusion', 'Evita repetir «and/but»; usa «In addition», «On the other hand», «Therefore».']
    ]
  },
  le2: {
    lbl: '🇪🇸 Espanhol',
    items: [
      ['Ser vs Estar', 'Ser = identidade/características · Estar = estados/localização', '«Madrid está en España» (localização) · «Mi hermano es alto» (característica).'],
      ['Presente (Irregulares-chave)', 'ser: soy, eres, es · ir: voy, vas, va', 'tener: tengo, tienes · hacer: hago, haces · poder: puedo · querer: quiero.'],
      ['Pretérito Indefinido (Ação pontual)', '-ar: -é, -aste, -ó · -er/-ir: -í, -iste, -ió', 'Irregulares: fui (ir/ser), tuve (tener), hice/hizo (hacer), estuve (estar). Sem «s» em tú!'],
      ['Pretérito Imperfecto (Hábitos/Descrição)', '-ar: -aba · -er/-ir: -ía', 'Só 3 irregulares: ir (iba), ser (era), ver (veía).'],
      ['Falsos Amigos a Evitar!', 'asignatura = disciplina · escritorio = secretária', 'embarazada = grávida · vaso = copo · exquisito = delicioso · apellido = apelido.']
    ]
  }
};
let fmTab = 'mat';
function openFormulas(prefSub) {
  if (prefSub && FORMULAS[prefSub]) fmTab = prefSub;
  renderFormulas();
  $('formulasModal').hidden = false;
  document.body.style.overflow = 'hidden';
}
function renderFormulas() {
  if (!$('fmTabs') || !$('fmBody')) return;
  $('fmTabs').innerHTML = Object.entries(FORMULAS).map(([k, v]) =>
    `<button type="button" role="tab" data-fm="${k}" aria-selected="${k === fmTab}">${v.lbl}</button>`
  ).join('');
  const cur = FORMULAS[fmTab] || FORMULAS.mat;
  $('fmBody').innerHTML = `<div class="fm-grid">${cur.items.map(x => `<div class="fm-box"><b>${esc(x[0])}</b><code>${esc(x[1])}</code><span>${esc(x[2])}</span></div>`).join('')}</div>`;
}
if ($('fmTabs')) $('fmTabs').onclick = e => {
  const b = e.target.closest('button[data-fm]');
  if (!b) return;
  fmTab = b.dataset.fm;
  renderFormulas();
};
if ($('btnQuickFormulas')) $('btnQuickFormulas').onclick = () => openFormulas($('homeSub') ? $('homeSub').value : 'mat');
if ($('btnStudyFormulas')) $('btnStudyFormulas').onclick = () => openFormulas(selSub.value);
if ($('fmX')) $('fmX').onclick = () => { $('formulasModal').hidden = true; document.body.style.overflow = ''; };
if ($('formulasModal')) $('formulasModal').onclick = e => { if (e.target === $('formulasModal')) { $('formulasModal').hidden = true; document.body.style.overflow = ''; } };

/* === 13. PONTE DE SINCRONIZAÇÃO NA CLOUD (FIREBASE AUTH + FIRESTORE) === */
let cloudSt = { status: 'signed_out', detail: 'Inicia sessão com Google para sincronizar entre o telemóvel do Simão e o dos pais.', user: null };

const _origSaveCloud = save;
save = function() {
  _origSaveCloud();
  if (window.__cloudSync && window.__cloudSync.push) window.__cloudSync.push();
};

function renderCloudSync() {
  const box = $('cloudSyncBox'), paisMini = $('cloudSyncPais');
  const st = cloudSt.status, u = cloudSt.user;
  if (box) {
    const cls = st === 'synced' ? ' ok' : st === 'error' ? ' err' : '';
    const title = st === 'synced' ? `☁️ Sincronizado (${u && u.email ? esc(u.email) : 'Online'})`
      : st === 'connecting' ? '☁️ A ligar à cloud...'
      : st === 'error' ? '☁️ Erro de sincronização'
      : st === 'offline' ? '☁️ Modo offline (guardado neste aparelho)'
      : '☁️ Sincronização automática (Cloud)';
    const btns = u
      ? `<button type="button" class="small hl" data-cloud="push">Sincronizar agora</button><button type="button" class="small red" data-cloud="out">Terminar sessão</button>`
      : `<button type="button" class="go" data-cloud="in" style="min-height:44px;font-size:15px">☁️ Entrar com Google (Sincronizar)</button>${st === 'error' ? '<button type="button" class="small" data-cloud="redir">Tentar sem popup</button>' : ''}`;
    box.innerHTML = `
      <div class="panel cloud-card${cls}">
        <div class="cloud-top"><b><i class="cloud-dot"></i>${title}</b></div>
        <p class="note" style="margin:0">${esc(cloudSt.detail || '')}</p>
        <div class="cloud-acts">${btns}</div>
      </div>`;
  }
  if (paisMini) {
    if (u) {
      paisMini.innerHTML = `<span class="cd" style="background:var(--lime);color:#13214f">☁️ Cloud ativa</span>`;
    } else if (st === 'connecting') {
      paisMini.innerHTML = `<span class="cd soon">☁️ A ligar...</span>`;
    } else {
      paisMini.innerHTML = `<button type="button" class="small go" data-cloud="in">☁️ Ligar Cloud</button>`;
    }
  }
}

document.addEventListener('click', e => {
  const b = e.target.closest('button[data-cloud]');
  if (!b) return;
  if (!window.__cloudSync) { showToast('A carregar Firebase... tenta novamente em 2 segundos (verifica a internet).'); return; }
  if (b.dataset.cloud === 'in') window.__cloudSync.signIn();
  else if (b.dataset.cloud === 'redir') window.__cloudSync.signInRedirect();
  else if (b.dataset.cloud === 'out') window.__cloudSync.signOut();
  else if (b.dataset.cloud === 'push') { window.__cloudSync.pushNow(); showToast('A sincronizar com a cloud...'); }
});

window.__estudoApp = {
  getState: () => S,
  mergeRemote: (remote) => {
    S = merge(remote, S);
    ensureV2State();
    _origSaveCloud();
    renderAll();
    return S;
  },
  applyRemote: (remote) => {
    S = Object.assign(def(), remote);
    ensureV2State();
    _origSaveCloud();
    renderAll();
    showToast('☁️ Atualizado em tempo real!');
  },
  onCloudStatus: (info) => {
    const prev = cloudSt.status;
    cloudSt = info;
    if (info.status === 'synced') {
      setSync('Sincronizado em tempo real na cloud.');
      if (prev !== 'synced') showToast('☁️ Sincronizado na cloud com sucesso!');
    } else if (info.status === 'error') {
      setSync(info.detail || 'Erro na cloud.');
      showToast('⚠️ ' + (info.detail || 'Erro na ligação à cloud.'));
      if ($('paisBarBadge') && view === 'pais') $('paisBarBadge').textContent = '⚠️ ' + (info.detail || 'Erro Cloud');
    } else if (info.status === 'connecting') {
      showToast('☁️ ' + (info.detail || 'A abrir login Google...'));
    } else if (info.status === 'offline') {
      setSync('Offline — guardado neste aparelho.');
    } else {
      setSync('Guardado neste aparelho (entra com Google para sincronizar).');
    }
    renderCloudSync();
  }
};

/* === 14. CADERNO DE ERROS AUTOMÁTICO (2 ACERTOS SEGUIDOS) + MODO VÉSPERA DE TESTE === */
let errFilt = 'all';

function parseQid(id) {
  const p = String(id || '').split('-');
  if (p.length !== 3) return null;
  const sid = p[0], ti = +p[1], qi = +p[2];
  if (!QZ[sid] || !QZ[sid][ti] || !QZ[sid][ti][qi]) return null;
  return { id, sid, ti, qi, raw: QZ[sid][ti][qi] };
}

function recordQuizOutcome(it, isCorrect, pickedText) {
  S.qw = S.qw || {};
  S.qwStreak = S.qwStreak || {};
  S.qwMeta = S.qwMeta || {};
  if (!isCorrect) {
    S.qw[it.id] = (S.qw[it.id] || 0) + 1;
    S.qwStreak[it.id] = 0;
    S.qwMeta[it.id] = { d: today(), pick: String(pickedText || '').slice(0, 120) };
    return 'added';
  }
  if (S.qw[it.id]) {
    S.qwStreak[it.id] = (S.qwStreak[it.id] || 0) + 1;
    if (S.qwStreak[it.id] >= 2) {
      delete S.qw[it.id];
      delete S.qwStreak[it.id];
      delete S.qwMeta[it.id];
      S.qwGrad = (S.qwGrad || 0) + 1;
      return 'graduated';
    }
    return 'half';
  }
  return 'ok';
}

/* Override answerQ, renderQuiz, startQuiz e finishQuiz para Caderno de Erros + Véspera */
answerQ = function(j) {
  const Q = QS;
  if (!Q || Q.pick !== null) return;
  const it = Q.items[Q.i];
  Q.pick = j;
  const isOk = it.opts[j] === it.ok;
  if (isOk) {
    Q.c++;
    if (capOk('q', 2, 80)) S.xp += 2; else Q.cap = 1;
  } else {
    Q.wrong.push(it);
  }
  Q.lastNote = recordQuizOutcome(it, isOk, it.opts[j]);
  if (Q.lastNote === 'graduated') showToast('🎓 Dominaste esta pergunta (2/2)! Saiu do Caderno de Erros.');
  renderQuiz();
};

const _origRenderQuiz = renderQuiz;
renderQuiz = function() {
  _origRenderQuiz();
  const Q = QS;
  if (!Q || Q.i >= Q.items.length || Q.pick === null) return;
  const fb = $('qzBody') && $('qzBody').querySelector('.qzfb');
  if (!fb) return;
  let noteHtml = '';
  if (Q.lastNote === 'graduated') noteHtml = '<div class="err-fb-pill grad">🎓 Dominada (2/2 certas seguidas) — saiu do Caderno de Erros!</div>';
  else if (Q.lastNote === 'half') noteHtml = '<div class="err-fb-pill half">📓 Caderno de Erros: 1/2 certas — acerta mais 1 vez para sair!</div>';
  else if (Q.lastNote === 'added') noteHtml = '<div class="err-fb-pill add">📓 Guardada no Caderno de Erros (precisa de 2 acertos seguidos para sair).</div>';
  if (noteHtml) fb.insertAdjacentHTML('beforeend', noteHtml);
};

const _origStartQuiz = startQuiz;
startQuiz = function(kind, a, b) {
  if (kind === 'err') {
    const entries = Object.keys(S.qw || {})
      .map(parseQid)
      .filter(x => x && (!a || a === 'all' || x.sid === a));
    if (!entries.length) { showToast('Sem erros pendentes neste filtro!'); return; }
    // Priorizar os que ainda estão a 0/2 antes dos de 1/2
    const z0 = shuf(entries.filter(x => !((S.qwStreak || {})[x.id])));
    const z1 = shuf(entries.filter(x => (S.qwStreak || {})[x.id] >= 1));
    const items = [...z0, ...z1].slice(0, 10).map(x => qItem(x.sid, x.ti, x.qi));
    const subLbl = (a && a !== 'all' && subOf(a)) ? ` (${subOf(a).n})` : '';
    QS = { items, i: 0, c: 0, pick: null, label: `📓 Caderno de Erros${subLbl}`, kind: 'err', wrong: [], start: S.xp, lastNote: null };
    $('quiz').hidden = false;
    document.body.style.overflow = 'hidden';
    renderQuiz();
    return;
  }
  if (kind === 'vespera') {
    const t = allTests().find(x => x.k === a);
    const sid = t ? t.s : a;
    const s = subOf(sid);
    if (!s) return;
    const topics = Array.isArray(b) && b.length ? b : (t && (tmOf(t.k) || []).length ? tmOf(t.k) : []);
    const pool = topics.length
      ? topics.flatMap(ti => (QZ[sid] && QZ[sid][ti] ? QZ[sid][ti].map((_, qi) => [sid, ti, qi]) : []))
      : qAll(sid);
    if (!pool.length) { showToast('Sem perguntas disponíveis para estes temas.'); return; }
    const items = pickQ(pool, Math.min(10, pool.length));
    QS = {
      items, i: 0, c: 0, pick: null,
      label: `⚡ Véspera de Teste · ${t ? (t.n || s.n) : s.n}`,
      kind: 'vespera', vespKey: t ? t.k : null, wrong: [], start: S.xp, lastNote: null
    };
    $('quiz').hidden = false;
    document.body.style.overflow = 'hidden';
    renderQuiz();
    return;
  }
  _origStartQuiz(kind, a, b);
};

const _origFinishQuiz = finishQuiz;
finishQuiz = function() {
  const vKey = QS && QS.vespKey;
  _origFinishQuiz();
  if (vKey) {
    S.revPlan = S.revPlan || {};
    S.revPlan[vKey + '-d1'] = today();
    save();
    renderTests();
    showToast('⚡ Treino de Véspera concluído! Revisão D−1 marcada.');
  }
  renderErrBook();
};

function getValidErrors() {
  return Object.keys(S.qw || {}).map(parseQid).filter(Boolean);
}

function renderErrBook() {
  const entries = getValidErrors();
  const box = $('errBookBox');
  if (!box) return;
  const grad = S.qwGrad || 0;
  if (!entries.length) {
    box.innerHTML = grad ? `<p class="note" style="margin:6px 0 8px">✓ Sem erros por rever (${grad} já superadas!)</p>` : '';
    return;
  }
  const bySub = {};
  entries.forEach(x => { bySub[x.sid] = (bySub[x.sid] || 0) + 1; });
  if (errFilt !== 'all' && !bySub[errFilt]) errFilt = 'all';
  const filtered = errFilt === 'all' ? entries : entries.filter(x => x.sid === errFilt);
  const subKeys = Object.keys(bySub);
  const pillsHtml = subKeys.length > 1
    ? `<div class="chips" style="margin:2px 0">
        <button type="button" data-ef="all" aria-pressed="${errFilt === 'all'}">Todas (${entries.length})</button>
        ${subKeys.map(sid => `<button type="button" data-ef="${sid}" aria-pressed="${errFilt === sid}">${esc(subOf(sid).n)} (${bySub[sid]})</button>`).join('')}
      </div>`
    : '';
  const listHtml = filtered.map(x => {
    const s = subOf(x.sid);
    const q = x.raw;
    const vf = q[2] === null;
    const rightAns = vf ? (q[1] ? 'Verdadeiro' : 'Falso') : q[1];
    const st = (S.qwStreak || {})[x.id] || 0;
    const meta = (S.qwMeta || {})[x.id];
    return `<div class="err-item">
      <div class="err-item-top">
        <span class="tag" style="background:${s.c}">${esc(s.n)} · ${esc(s.t[x.ti])}</span>
        <span class="err-prog${st >= 1 ? ' half' : ''}">${st}/2 certas</span>
      </div>
      <b>${esc(q[0])}</b>
      ${meta && meta.pick ? `<span class="note" style="color:var(--red)">A tua resposta: ${esc(meta.pick)}</span>` : ''}
      <span class="ans">Certo: ${esc(rightAns)}</span>
      <span class="note">${esc(q[3])}</span>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">
        <button type="button" class="small" data-errev="${x.sid}-${x.ti}" style="flex:none">📖 Rever lição</button>
        <button type="button" class="small" data-errok="${x.id}" style="flex:none">✓ Já sei</button>
      </div>
    </div>`;
  }).join('');

  box.innerHTML = `
    <div class="panel err-book">
      <div class="err-head">
        <b>📓 Erros para rever (${entries.length})</b>
        <span class="note">Acerta 2× seguidas para saírem daqui</span>
      </div>
      ${pillsHtml}
      <div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">
        <button type="button" class="hl" data-errgo="${errFilt}" style="flex:none;min-height:44px;font-size:15px">🎯 Treinar os meus erros (${Math.min(10, filtered.length)} perg.)</button>
      </div>
      <details class="err-list-acc">
        <summary>Ver lista de erros (${filtered.length})</summary>
        <div class="err-list">${listHtml}</div>
      </details>
    </div>`;
}

if ($('errBookBox')) $('errBookBox').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.ef) { errFilt = b.dataset.ef; renderErrBook(); return; }
  if (b.dataset.errgo && !run) { startQuiz('err', b.dataset.errgo); return; }
  if (b.dataset.errok) {
    const id = b.dataset.errok;
    delete S.qw[id];
    if (S.qwStreak) delete S.qwStreak[id];
    if (S.qwMeta) delete S.qwMeta[id];
    S.qwGrad = (S.qwGrad || 0) + 1;
    save(); renderErrBook(); renderMission();
    showToast('Boa! Saiu da lista de erros.');
    return;
  }
  if (b.dataset.errev && !run) {
    const [sid, ti] = b.dataset.errev.split('-');
    selSub.value = sid; fillTopics(); selTopic.value = ti; newTopic(); goStudy();
  }
};

/* === REVER ANTES DO TESTE (RESUMO RÁPIDO + ERROS A EVITAR + 10 PERGUNTAS) === */
let vespKey = null, vespSubFallback = 'mat';

function topicsForVespera(t, sid) {
  const s = subOf(sid);
  if (!s) return [];
  if (t) {
    const sel = tmOf(t.k) || [];
    if (sel.length) return sel;
  }
  return taughtTopicsOf(sid).slice(0, 6);
}

function openVespera(testKey) {
  const tests = allTests();
  if (testKey && tests.some(x => x.k === testKey)) {
    vespKey = testKey;
  } else if (tests.length) {
    vespKey = tests[0].k;
  } else {
    vespKey = null;
    vespSubFallback = ($('homeSub') && $('homeSub').value) || 'mat';
  }
  renderVespera();
  $('vesperaModal').hidden = false;
  document.body.style.overflow = 'hidden';
  if ($('vespCard')) $('vespCard').scrollTop = 0;
}

function renderVespera() {
  const box = $('vespBody');
  if (!box) return;
  const tests = allTests();
  const t = vespKey ? tests.find(x => x.k === vespKey) : null;
  const sid = t ? t.s : vespSubFallback;
  const s = subOf(sid);
  if (!s) return;

  const marked = t ? (tmOf(t.k) || []) : [];
  const topics = topicsForVespera(t, sid);
  const dd = t ? daysTo(t.d) : null;
  const cdTxt = dd === null ? '' : dd === 0 ? 'HOJE' : dd === 1 ? 'AMANHÃ' : `faltam ${dd} dias`;

  $('vespTitle').textContent = t ? `⚡ Rever · ${t.n || s.n}` : `⚡ Rever antes do teste · ${s.n}`;

  const testPickerHtml = tests.length > 1
    ? `<label class="f" style="margin-bottom:8px">Escolher teste<select id="vespTestSel">${tests.slice(0, 10).map(x => `<option value="${x.k}" ${x.k === vespKey ? 'selected' : ''}>${esc(x.n || subOf(x.s).n)} · ${fmtD(x.d)} (faltam ${daysTo(x.d)} d)</option>`).join('')}</select></label>`
    : (!tests.length
      ? `<label class="f" style="margin-bottom:8px">Disciplina<select id="vespSubSel">${SUBJ.map(x => `<option value="${x.id}" ${x.id === sid ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label>`
      : '');

  const markHtml = t ? `
    <details class="vesp-mark"${!topics.length ? ' open' : ''}>
      <summary>${marked.length ? `✏️ Temas do teste (${marked.length}) — mudar` : '✏️ Escolher os temas que saem neste teste'}</summary>
      <div class="vesp-mark-list">
        ${s.t.map((name, i) => `<label><input type="checkbox" data-vpick="${i}" ${marked.includes(i) ? 'checked' : ''}> ${esc(name)}</label>`).join('')}
      </div>
    </details>` : '';

  if (!topics.length) {
    box.innerHTML = `${testPickerHtml}${markHtml}<div class="panel" style="text-align:center;padding:18px"><p style="margin:0 0 10px;font-weight:700">Ainda não marcaste matéria dada de ${esc(s.n)}.</p><button type="button" class="go" data-vgomateria="${sid}">✅ Ir marcar matéria dada →</button></div>`;
    return;
  }

  const topicErrs = getValidErrors().filter(x => x.sid === sid && topics.includes(x.ti));
  const errAlertHtml = topicErrs.length
    ? `<div class="vesp-err-alert"><b>📓 Atenção: tens ${topicErrs.length} ${topicErrs.length === 1 ? 'erro' : 'erros'} nestes temas!</b><span>As perguntas do Passo 2 vão incluir estes erros primeiro.</span></div>`
    : '';

  const sheetsHtml = topics.map(ti => {
    const r = (R[sid] || [])[ti];
    const d = (D[sid] || [])[ti];
    const pts = r && r[0] ? r[0] : [];
    const errs = d && d.e ? d.e : [];
    return `<div class="vesp-topic">
      <div class="vesp-topic-head">
        <b>${esc(s.t[ti])}</b>
        <button type="button" class="tts-btn" data-vtts="${sid}-${ti}" title="Ouvir resumo">🔊 Ouvir</button>
      </div>
      ${pts.length ? `<ul class="vesp-pts">${pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      ${errs.length ? `<div class="vesp-bad"><b>⚠️ Cuidado no teste:</b><ul>${errs.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
    </div>`;
  }).join('');

  const fm = FORMULAS[sid];
  const fmHtml = fm ? `
    <details class="vesp-fm">
      <summary>📐 Fórmulas de ${esc(s.n)}</summary>
      <div class="fm-grid" style="margin-top:8px">${fm.items.map(x => `<div class="fm-box"><b>${esc(x[0])}</b><code>${esc(x[1])}</code><span>${esc(x[2])}</span></div>`).join('')}</div>
    </details>` : '';

  const qCount = Math.min(10, topics.reduce((acc, ti) => acc + ((QZ[sid] && QZ[sid][ti]) ? QZ[sid][ti].length : 0), 0));

  box.innerHTML = `
    <div class="vesp-banner" style="--c:${s.c}">
      <div>
        <span class="tag" style="background:${s.c}">${esc(s.n)}</span>
        ${t ? `<span class="cd${dd <= 3 ? ' now' : ' soon'}" style="margin-left:6px">${fmtD(t.d)} · ${cdTxt}</span>` : ''}
        <p class="note" style="margin:6px 0 0"><b>1.</b> Lê o resumo rápido → <b>2.</b> Faz ${qCount} perguntas só destes temas.</p>
      </div>
      <button type="button" class="go" data-vquiz="1" style="flex:none;min-height:46px;font-size:15px">⚡ Fazer ${qCount} perguntas →</button>
    </div>
    ${testPickerHtml}
    ${markHtml}
    ${errAlertHtml}
    <div class="vesp-sheets">${sheetsHtml}</div>
    ${fmHtml}
    <div class="row" style="margin-top:16px;justify-content:space-between;flex-wrap:wrap;gap:8px">
      <button type="button" class="small" data-vclose="1" style="flex:none">Fechar</button>
      <button type="button" class="go" data-vquiz="1" style="flex:1 1 240px;min-height:48px;font-size:16px">⚡ Passo 2: Fazer ${qCount} perguntas →</button>
    </div>`;
}

if ($('vesperaModal')) {
  $('vesperaModal').addEventListener('change', e => {
    if (e.target.id === 'vespTestSel') { vespKey = e.target.value; stopSpeech(); renderVespera(); return; }
    if (e.target.id === 'vespSubSel') { vespSubFallback = e.target.value; stopSpeech(); renderVespera(); return; }
    if (e.target.dataset && e.target.dataset.vpick !== undefined && vespKey) {
      const ti = +e.target.dataset.vpick;
      S.tm = S.tm || {};
      const cur = new Set(tmOf(vespKey) || []);
      if (e.target.checked) cur.add(ti); else cur.delete(ti);
      S.tm[vespKey] = [...cur].sort((a, b) => a - b);
      save(); renderTests(); renderMT(); renderVespera();
    }
  });
  $('vesperaModal').onclick = e => {
    if (e.target === $('vesperaModal')) { stopSpeech(); $('vesperaModal').hidden = true; document.body.style.overflow = ''; return; }
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'vespX' || b.dataset.vclose) { stopSpeech(); $('vesperaModal').hidden = true; document.body.style.overflow = ''; return; }
    if (b.dataset.vgomateria) {
      stopSpeech(); $('vesperaModal').hidden = true; document.body.style.overflow = '';
      openMateriaTab(b.dataset.vgomateria); return;
    }
    if (b.dataset.vtts) {
      const [sid, tiStr] = b.dataset.vtts.split('-'), ti = +tiStr;
      const r = (R[sid] || [])[ti], d = (D[sid] || [])[ti];
      const txt = [subOf(sid).t[ti] + '.']
        .concat(r && r[0] ? r[0] : [])
        .concat(d && d.e ? ['Cuidado no teste:'].concat(d.e) : [])
        .join(' ');
      speakText(txt, sid, b);
      return;
    }
    if (b.dataset.vquiz) {
      stopSpeech();
      const tests = allTests();
      const t = vespKey ? tests.find(x => x.k === vespKey) : null;
      const sid = t ? t.s : vespSubFallback;
      const topics = topicsForVespera(t, sid);
      $('vesperaModal').hidden = true;
      document.body.style.overflow = '';
      startQuiz('vespera', t ? t.k : sid, topics);
    }
  };
}

/* === 15. SEPARADOR DEDICADO «MATÉRIA QUE JÁ DEI» === */
let matActiveSub = 'mat';

function openMateriaTab(sid) {
  if (sid && subOf(sid)) matActiveSub = sid;
  showView('materia', true);
  renderMateria();
}

function renderMateria() {
  if (!$('matSubTabs') || !$('matBody')) return;
  const totalTopics = SUBJ.reduce((acc, s) => acc + taughtTopicsOf(s.id).length, 0);
  const totalQ = SUBJ.reduce((acc, s) => acc + qAll(s.id).length, 0);
  const totalFc = allCards().length;

  if ($('matSummary')) {
    $('matSummary').innerHTML = `
      <div class="mat-summary">
        <span>✅ <b>${totalTopics}</b> temas marcados</span>
        <span>📝 <b>${totalQ}</b> perguntas</span>
        <span>🃏 <b>${totalFc}</b> cartões</span>
      </div>`;
  }

  $('matSubTabs').innerHTML = SUBJ.map(s => {
    const cnt = taughtTopicsOf(s.id).length;
    const active = s.id === matActiveSub;
    return `<button type="button" role="tab" data-msub="${s.id}" aria-selected="${active}" style="--c:${s.c}">${esc(s.n)} <span class="ms-cnt">${cnt}/${s.t.length}</span></button>`;
  }).join('');

  const s = subOf(matActiveSub) || SUBJ[0];
  const taughtList = taughtTopicsOf(s.id);
  const rawCards = allCardsRaw();
  const customList = (S.myTopics && S.myTopics[s.id]) || [];

  const rowsHtml = s.t.map((name, i) => {
    const on = isTopicTaught(s.id, i);
    const qCnt = (QZ[s.id] && QZ[s.id][i]) ? QZ[s.id][i].length : 0;
    const fcCnt = rawCards.filter(c => !c.custom && c.s === s.id && c.ti === i).length;
    const meta = [qCnt ? `${qCnt} perg.` : '', fcCnt ? `${fcCnt} cartões` : ''].filter(Boolean).join(' · ');
    return `<li class="mat-row${on ? ' on' : ''}">
      <label class="mat-check">
        <input type="checkbox" data-mtog="${s.id}-${i}" ${on ? 'checked' : ''}>
        <div>
          <b>${esc(name)}</b>
          <span class="note">${meta}${s.p1.includes(i) ? (meta ? ' · ' : '') + '1.º Período' : ''}</span>
        </div>
      </label>
      <div class="mat-row-r">
        ${on ? '<span class="mat-pill">✓ Já dei</span>' : ''}
        <button type="button" class="small" data-mstudy="${s.id}-${i}">Estudar</button>
      </div>
    </li>`;
  }).join('');

  const customHtml = customList.length
    ? `<ul class="mat-custom-list">${customList.map(x => `<li><span>📌 ${esc(x.t)}</span><button type="button" class="small red" data-mdelcustom="${s.id}-${x.id}" aria-label="Apagar">×</button></li>`).join('')}</ul>`
    : '';

  $('matBody').innerHTML = `
    <div class="panel mat-card" style="--c:${s.c}">
      <div class="mat-card-head">
        <div>
          <h3 style="margin:0">${esc(s.n)}</h3>
          <span class="note">${taughtList.length} de ${s.t.length} temas marcados como já dados</span>
        </div>
        <div class="mat-quick">
          <button type="button" class="small" data-mact="p1">Só 1.º Período</button>
          <button type="button" class="small" data-mact="all">Marcar todos</button>
          <button type="button" class="small" data-mact="none">Limpar</button>
        </div>
      </div>
      <ul class="mat-list">${rowsHtml}</ul>
      <div class="mat-add-box">
        <b>+ Adicionar outro tema dado nas aulas (opcional)</b>
        <form id="matAddForm" class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px">
          <input type="text" id="matAddIn" placeholder="Ex.: Ficha de revisão da página 42" style="flex:1 1 200px" autocomplete="off">
          <button type="submit" class="small go" style="flex:none">Adicionar</button>
        </form>
        ${customHtml}
      </div>
    </div>`;

  if ($('matAddForm')) {
    $('matAddForm').onsubmit = e => {
      e.preventDefault();
      const val = ($('matAddIn').value || '').trim();
      if (!val) return;
      S.myTopics = S.myTopics || {};
      S.myTopics[s.id] = S.myTopics[s.id] || [];
      S.myTopics[s.id].push({ id: Date.now(), t: val.slice(0, 120) });
      save();
      renderMateria();
      showToast('Tema adicionado!');
    };
  }
}

if ($('matSubTabs')) $('matSubTabs').onclick = e => {
  const b = e.target.closest('button[data-msub]');
  if (!b) return;
  matActiveSub = b.dataset.msub;
  renderMateria();
};
if ($('matBody')) {
  $('matBody').addEventListener('change', e => {
    const k = e.target.dataset && e.target.dataset.mtog;
    if (!k) return;
    const [sid, tiStr] = k.split('-');
    setTopicTaught(sid, +tiStr, e.target.checked);
    save();
    renderMateria(); renderMT(); renderFlashcards(false); renderMission();
    showToast(e.target.checked ? 'Marcado! Já entra nos testes e cartões.' : 'Retirado dos testes e cartões.');
  });
  $('matBody').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const s = subOf(matActiveSub);
    if (b.dataset.mact && s) {
      if (b.dataset.mact === 'all') s.t.forEach((_, i) => setTopicTaught(s.id, i, true));
      else if (b.dataset.mact === 'none') s.t.forEach((_, i) => setTopicTaught(s.id, i, false));
      else if (b.dataset.mact === 'p1') s.t.forEach((_, i) => setTopicTaught(s.id, i, s.p1.includes(i)));
      save(); renderMateria(); renderMT(); renderFlashcards(false); renderMission();
      showToast('Matéria atualizada!');
      return;
    }
    if (b.dataset.mstudy && !run) {
      const [sid, ti] = b.dataset.mstudy.split('-');
      selSub.value = sid; fillTopics(); selTopic.value = ti; newTopic(); goStudy();
      return;
    }
    if (b.dataset.mdelcustom) {
      const [sid, idStr] = b.dataset.mdelcustom.split('-');
      if (S.myTopics && S.myTopics[sid]) {
        S.myTopics[sid] = S.myTopics[sid].filter(x => x.id !== +idStr);
        save(); renderMateria(); showToast('Apagado.');
      }
    }
  });
}

/* Quando os pais marcam um tema em "Nas aulas agora", marcar também como já dado */
if ($('aulasGrid')) $('aulasGrid').addEventListener('change', e => {
  const el = e.target;
  if (el && el.tagName === 'SELECT' && el.dataset && el.dataset.cur && el.value !== '') {
    setTopicTaught(el.dataset.cur, +el.value, true);
    save();
    renderMateria(); renderMT(); renderFlashcards(false);
  }
});

if ($('btnQuickVesp')) $('btnQuickVesp').onclick = () => { if (!run) openVespera(); };
if ($('btnQuickMat')) $('btnQuickMat').onclick = () => { if (!run) openMateriaTab(); };
if ($('quiz')) $('quiz').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b && (b.dataset.qz === 'close' || b.id === 'qzX')) setTimeout(() => { renderErrBook(); renderMission(); }, 0);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if ($('vesperaModal') && !$('vesperaModal').hidden) { stopSpeech(); $('vesperaModal').hidden = true; document.body.style.overflow = ''; }
  if ($('formulasModal') && !$('formulasModal').hidden) { $('formulasModal').hidden = true; document.body.style.overflow = ''; }
});

/* Override renderAll para manter tudo sincronizado */
const _origRenderAll = renderAll;
renderAll = function() {
  ensureV2State();
  _origRenderAll();
  syncHomePickers();
  renderMateria();
  renderErrBook();
  renderNotasSummary();
  renderWeeklyChallenges();
  renderProvaFinal();
  renderFlashcards(false);
  renderRewardsStudent();
  renderCloudSync();
  if (paisUnlocked) renderPaisConfig();
  syncPaisLock();
  syncZenBar();
};
setEstudarMode('home', false);
