#!/usr/bin/env python3
"""Builds Estudo do Simão v2 from src/base.html + modular upgrades."""
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
base = (ROOT / "src" / "base.html").read_text(encoding="utf-8")
css_up = (ROOT / "src" / "upgrades.css").read_text(encoding="utf-8")
extra_js = (ROOT / "src" / "extra-content.js").read_text(encoding="utf-8")
up_js = (ROOT / "src" / "upgrades.js").read_text(encoding="utf-8")

html = base

# 1. Clean head & add PWA metadata (remove forced color-scheme:light in wrapper)
old_head = '<style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>'
new_head = (
    '<title>Estudo do Simão — 9.º Ano</title>'
    '<meta name="description" content="App de estudo gamificada para o 9.º ano: lições interativas, Pomodoro com Modo Foco, flashcards SM-2, simulador de testes, GIAE e área dos pais.">'
    '<meta name="theme-color" content="#2f45ff">'
    '<link rel="manifest" href="./manifest.webmanifest">'
    '<link rel="icon" href="./icon.svg" type="image/svg+xml">'
    '<style>:root{box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style>'
    '</head><body>'
)
assert old_head in html, "Could not locate wrapper head"
html = html.replace(old_head, new_head, 1)

# 2. Append upgrades.css right before the main </style>
style_close_idx = html.find("</style>", html.find("/* VOICE everyday"))
assert style_close_idx != -1, "Could not locate main </style>"
html = html[:style_close_idx] + "\n" + css_up + "\n" + html[style_close_idx:]

# 3. Add utility controls to #nav + Zen Focus HUD bar right after </nav>
nav_end_marker = '</button>\n</nav>'
assert nav_end_marker in html, "Could not locate </nav>"
nav_insert = '''</button>
  <div class="nav-utils">
    <button type="button" class="nav-util focus-btn" id="btnZen" title="Entrar em Modo Foco sem distrações">🎯 <span class="u-lbl">Modo Foco</span></button>
    <button type="button" class="nav-util" id="btnTheme" title="Alternar tema claro/escuro">🌙 <span class="u-lbl">Escuro</span></button>
    <button type="button" class="nav-util pwa-btn" id="btnInstall" hidden title="Instalar app no dispositivo">📲 <span class="u-lbl">Instalar</span></button>
  </div>
</nav>

<div class="zen-bar" id="zenBar" aria-label="Barra do Modo Foco">
  <div class="zen-left">
    <div class="zen-clock" id="zenClock">25:00</div>
    <div class="zen-meta"><b id="zenTopic">Estudar</b><span id="zenSub">Modo Foco ativo</span></div>
  </div>
  <div class="zen-acts">
    <form class="zen-park" id="zenParkForm"><input type="text" id="zenParkIn" placeholder="Anotar distração..." autocomplete="off"><button type="submit" class="small">Guardar</button></form>
    <button type="button" class="small go" id="zenStart">Começar</button>
    <button type="button" class="small" id="zenPause" hidden>Pausa</button>
    <button type="button" class="small red" id="zenStop" hidden>Terminar</button>
    <button type="button" class="small" id="zenMute" title="Silenciar/Ativar som">🔊</button>
    <button type="button" class="small hl" id="zenExit">Sair do Foco</button>
  </div>
</div>'''
html = html.replace(nav_end_marker, nav_insert, 1)

# 4. Make "Antes de começar" collapsible with live readiness badge
old_prep = '''      <div class="prep">
        <h2 style="font-size:20px">Antes de começar</h2>
        <div class="check" id="checklist"></div>
      </div>'''
new_prep = '''      <details class="prep prep-acc">
        <summary><span>Antes de começar</span><span class="prep-pill" id="prepPill">0/4 prontos</span></summary>
        <div class="check" id="checklist"></div>
      </details>'''
assert old_prep in html, "Could not locate Antes de começar block"
html = html.replace(old_prep, new_prep, 1)

# 5. Add Exam Simulator modal right after #quiz
quiz_close = '''  <div id="qzBody"></div>
</div></div>'''
sim_modal = quiz_close + '''

<div class="quiz" id="simModal" hidden><div class="panel qzcard" id="simCard" role="dialog" aria-modal="true" aria-labelledby="simTitle">
  <div class="sim-head"><b id="simTitle">Simulação de Teste</b><span class="sim-timer" id="simTimer">15:00</span><button type="button" id="simX" class="small" aria-label="Fechar">Fechar</button></div>
  <div id="simBody"></div>
</div></div>'''
assert quiz_close in html, "Could not locate #quiz modal"
html = html.replace(quiz_close, sim_modal, 1)

# 6. Replace <input type="date"> with PT Date selectors (dd/mm/aaaa + hora)
old_tadd = '<form class="tadd" id="tAdd"><label class="f">Disciplina<select id="tSub"></select></label><label class="f">Data<input type="date" id="tDate"></label><button type="submit">Adicionar teste</button></form>'
new_tadd = '''<form class="tadd" id="tAdd">
    <label class="f">Disciplina<select id="tSub"></select></label>
    <div class="f" style="flex:2 1 300px">Data (dd/mm/aaaa) e hora
      <div class="pt-date-row">
        <select id="ptDay" aria-label="Dia"></select>
        <select id="ptMonth" aria-label="Mês"></select>
        <select id="ptYear" aria-label="Ano"></select>
        <input type="text" id="ptHour" placeholder="10h10" aria-label="Hora (opcional)">
      </div>
    </div>
    <button type="submit">Adicionar teste</button>
  </form>'''
assert old_tadd in html, "Could not locate #tAdd form"
html = html.replace(old_tadd, new_tadd, 1)

# 7. Replace hidden flashcards block with full SM-2 3D Flashcards section (in Testes tab)
old_hidden_cards = '<div hidden><div id="cardFilter"></div><div id="card"></div><button id="btnShow"></button><button id="btnKnew"></button><button id="btnNot"></button></div>'
new_cards_sec = '''<div hidden><div id="cardFilter"></div><div id="card"></div><button id="btnShow"></button><button id="btnKnew"></button><button id="btnNot"></button></div>

<section class="band hideable" id="flashcardsSec" data-view="testes"><div class="wrap">
  <h2>Cartões de memória (Repetição Espaçada)</h2>
  <p class="lead">Tenta responder de cabeça antes de virar o cartão. O algoritmo SM-2 agenda automaticamente os cartões que te custam mais para voltarem mais cedo.</p>
  <div class="fc-wrap">
    <div class="fc-top">
      <div class="chips" id="fcFilter"></div>
      <div class="fc-due" id="fcDueInfo"></div>
    </div>
    <div class="fc-stage" id="fcStage"></div>
    <div class="fc-rates" id="fcRates" hidden>
      <button type="button" class="fc-r0" data-rate="0">Não sabia<small>hoje (1)</small></button>
      <button type="button" class="fc-r1" data-rate="1">Difícil<small>+1 dia (2)</small></button>
      <button type="button" class="fc-r2" data-rate="2">Bom<small>+3 dias (3)</small></button>
      <button type="button" class="fc-r3" data-rate="3">Fácil<small>+6 dias (4)</small></button>
    </div>
    <details class="panel fc-add">
      <summary>+ Criar cartão próprio do Simão</summary>
      <form id="fcAddForm">
        <label class="f">Disciplina<select id="fcSubIn"></select></label>
        <label class="f">Pergunta (frente)<input type="text" id="fcQIn" placeholder="Ex.: Qual é a fórmula da rapidez média?" required autocomplete="off"></label>
        <label class="f">Resposta (verso)<input type="text" id="fcAIn" placeholder="Ex.: rₘ = s ÷ Δt (em m/s)" required autocomplete="off"></label>
        <button type="submit" class="go" style="justify-self:start">Guardar cartão</button>
      </form>
    </details>
  </div>
</div></section>'''
assert old_hidden_cards in html, "Could not locate hidden cards placeholder"
html = html.replace(old_hidden_cards, new_cards_sec, 1)

# 8. Add JSON file backup/restore inside Cópia de segurança
old_bk = '<button type="button" class="go" id="bkMake">Criar código de cópia</button>'
new_bk = '''<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:6px;align-items:center">
      <button type="button" class="go" id="bkMake" style="flex:1 1 180px">Criar código (WhatsApp)</button>
      <button type="button" class="small" id="bkJsonExp" style="flex:none">Guardar .json</button>
      <label class="small" style="flex:none;width:auto;display:inline-flex;align-items:center;cursor:pointer;border:2px solid var(--edge);border-radius:14px;padding:6px 14px;min-height:38px;background:var(--panel);font-weight:700;box-shadow:3px 3px 0 var(--edge)">Carregar .json<input type="file" id="bkJsonImp" accept=".json,application/json" hidden></label>
    </div>'''
assert old_bk in html, "Could not locate #bkMake"
html = html.replace(old_bk, new_bk, 1)

# 9. Add Rewards Store (Progresso) + Subject Filter Pills (Progresso)
old_subj_sec = '''<section class="band hideable" data-view="progresso"><div class="wrap">
  <h2>Matérias do 9.º ano</h2>
  <p class="lead">Marca um tema quando o conseguires explicar sem olhar para o caderno. "Estudar" abre-o no temporizador. Os temas com <em class="p1">1.º P</em> costumam ser dados no 1.º período: revê esses primeiro.</p>
  <div class="subjects" id="subjects"></div>'''
new_subj_sec = '''<section class="band hideable" id="recompensasSec" data-view="progresso"><div class="wrap">
  <h2>Recompensas</h2>
  <p class="lead">Troca os pontos que ganhaste por prémios combinados com os pais. O teu nível e as tuas medalhas nunca descem!</p>
  <div id="rewStudent"></div>
</div></section>

<section class="band hideable" data-view="progresso"><div class="wrap">
  <h2>Matérias do 9.º ano</h2>
  <p class="lead">Marca um tema quando o conseguires explicar sem olhar para o caderno. "Estudar" abre-o no temporizador. Os temas com <em class="p1">1.º P</em> costumam ser dados no 1.º período: revê esses primeiro.</p>
  <div class="subj-filter" id="subjFilter"></div>
  <div class="subjects" id="subjects"></div>'''
assert old_subj_sec in html, "Could not locate Matérias do 9.º ano section"
html = html.replace(old_subj_sec, new_subj_sec, 1)

# 10. Add Parent PIN Gate + Unlocked Bar right before #aulas
old_aulas = '<section class="band hideable" id="aulas" data-view="pais"><div class="wrap">'
new_aulas = '''<section class="band" id="paisGate" hidden><div class="wrap">
  <div class="panel pin-gate">
    <h2 style="margin:0">Área dos Pais protegida</h2>
    <p class="note" style="margin:0">Introduz o PIN de 4 algarismos para editar sumários do GIAE, notas, plano semanal e aprovar recompensas.</p>
    <p class="note" id="pinHint" style="margin:0;background:var(--hl);color:var(--hlink);padding:4px 12px;border-radius:10px;font-weight:700">PIN inicial: 1234 (podes mudá-lo nas Definições lá dentro)</p>
    <div class="pin-dots" id="pinDots"></div>
    <p class="note" id="pinMsg" role="status" style="margin:0;color:var(--red);min-height:20px"></p>
    <div class="pin-pad" id="pinPad">
      <button type="button" data-d="1">1</button><button type="button" data-d="2">2</button><button type="button" data-d="3">3</button>
      <button type="button" data-d="4">4</button><button type="button" data-d="5">5</button><button type="button" data-d="6">6</button>
      <button type="button" data-d="7">7</button><button type="button" data-d="8">8</button><button type="button" data-d="9">9</button>
      <button type="button" class="small" data-act="clr">Limpar</button><button type="button" data-d="0">0</button><button type="button" class="small" data-act="bk">⌫</button>
    </div>
  </div>
</div></section>

<section class="band" id="paisBar" hidden style="padding-bottom:0"><div class="wrap">
  <div class="panel pais-bar">
    <div><b>🔓 Área dos Pais desbloqueada</b> <span class="note" id="paisBarBadge" style="margin-left:8px"></span></div>
    <button type="button" class="small red" id="btnLockPais">🔒 Bloquear área dos pais</button>
  </div>
</div></section>

<section class="band hideable" id="aulas" data-view="pais"><div class="wrap">'''
assert old_aulas in html, "Could not locate #aulas"
html = html.replace(old_aulas, new_aulas, 1)

# 11. Add GIAE demo button next to #sumGo
old_sumgo = '<button type="button" class="go" id="sumGo" style="margin-top:8px">Analisar sumários</button>'
new_sumgo = '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button type="button" class="go" id="sumGo" style="flex:none">Analisar sumários</button><button type="button" class="small" id="sumDemo" style="flex:none">Testar com exemplo do GIAE</button></div>'
assert old_sumgo in html, "Could not locate #sumGo"
html = html.replace(old_sumgo, new_sumgo, 1)

# 12. Add WhatsApp 1-click button next to #wkCopy
old_wkcopy = '<button type="button" class="small" id="wkCopy">Copiar resumo</button> <span class="note" id="wkCopied" role="status"></span>'
new_wkcopy = '<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center"><button type="button" class="small" id="wkCopy" style="flex:none">Copiar resumo</button><button type="button" class="small wa-btn" id="wkWa" style="flex:none">Enviar por WhatsApp</button><span class="note" id="wkCopied" role="status"></span></div>'
assert old_wkcopy in html, "Could not locate #wkCopy"
html = html.replace(old_wkcopy, new_wkcopy, 1)

# 13. Add Parent Rewards & Settings section at the end of Pais view (right after Plano da semana)
old_plano_end = '''  <div class="week" id="week"></div>
</div></section>'''
new_plano_end = old_plano_end + '''

<section class="band hideable" id="paisCfgSec" data-view="pais"><div class="wrap">
  <h2>Recompensas e Definições dos Pais</h2>
  <p class="lead">Aprova os pedidos do Simão, cria prémios personalizados, ajusta a meta diária de estudo e altera o PIN de proteção.</p>
  <div class="cfg-grid">
    <div class="panel">
      <h3 class="lh" style="margin-top:0">Pedidos do Simão</h3>
      <ul class="rew-reqs" id="paisReqs"></ul>
      <h3 class="lh">Catálogo de recompensas</h3>
      <ul class="rew-reqs" id="paisRewList"></ul>
      <form id="rewAddForm" class="row" style="margin-top:12px;flex-wrap:wrap">
        <input type="text" id="rewTitleIn" placeholder="Nova recompensa (ex.: Pizza ao sábado)" style="flex:2 1 180px" required>
        <input type="number" id="rewPtsIn" placeholder="Pts" min="10" max="5000" style="flex:0 0 88px" required>
        <button type="submit" class="small hl" style="flex:none">Adicionar</button>
      </form>
    </div>
    <div class="panel">
      <h3 class="lh" style="margin-top:0">Meta diária de estudo</h3>
      <p class="note" style="margin:0 0 10px">Define quantos minutos por dia completam o anel diário do Simão.</p>
      <label class="f" style="margin-bottom:16px"><span>Meta atual: <b id="cfgGoalVal">45 min/dia</b></span>
        <input type="range" id="cfgGoal" min="20" max="90" step="5" value="45" style="accent-color:var(--hero)">
      </label>
      <h3 class="lh">Alterar PIN dos Pais</h3>
      <p class="note" style="margin:0 0 8px">Escolhe um código de 4 algarismos para proteger esta área.</p>
      <form id="pinChangeForm" class="row" style="flex-wrap:wrap">
        <input type="password" id="pinNewIn" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="Novo PIN (4 dígitos)" style="flex:1 1 150px" required>
        <button type="submit" class="small go" style="flex:none">Guardar PIN</button>
      </form>
      <p class="note" id="pinChMsg" role="status" style="margin-top:6px"></p>
    </div>
  </div>
</div></section>'''
assert old_plano_end in html, "Could not locate Plano da semana end"
html = html.replace(old_plano_end, new_plano_end, 1)

# 14. Add Toast container right before <script>
script_tag = "\n<script>\n{"
assert script_tag in html, "Could not locate <script> block"
html = html.replace(script_tag, '\n<div class="v2-toast" id="v2Toast" role="status" aria-live="polite"></div>' + script_tag, 1)

# 15. Inject extra-content.js and upgrades.js right before startup block
startup_marker = "/* arranque: sugere a matéria de hoje */"
assert startup_marker in html, "Could not locate startup marker"
injected_js = "\n" + extra_js + "\n" + up_js + "\n\n" + startup_marker
html = html.replace(startup_marker, injected_js, 1)

out_path = ROOT / "index.html"
out_path.write_text(html, encoding="utf-8")
print(f"Built {out_path} ({len(html):,} bytes)")

# 16. Syntax check extracted JS with node --check
m = re.search(r"<script>([\s\S]*?)</script>", html)
assert m, "No script tag found"
tmp_js = ROOT / "scripts" / "_check.js"
tmp_js.write_text(m.group(1), encoding="utf-8")
res = subprocess.run(["node", "--check", str(tmp_js)], capture_output=True, text=True)
tmp_js.unlink(missing_ok=True)
if res.returncode != 0:
    print("JS SYNTAX ERROR:\n", res.stderr, file=sys.stderr)
    sys.exit(1)
print("JS syntax check: OK!")
