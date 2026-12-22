#!/usr/bin/env python3
"""Builds Estudo do Simão v2.5 (Zero-Confusion Redesign) from src/base.html + modular upgrades."""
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

# 1. Clean head & add PWA metadata
old_head = '<style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>'
new_head = (
    '<title>Estudo do Simão — 9.º Ano</title>'
    '<meta name="description" content="App de estudo gamificada para o 9.º ano: missão diária inteligente, lições interativas, Pomodoro, flashcards SM-2, simulador de testes, GIAE e área dos pais.">'
    '<meta name="theme-color" content="#2f45ff">'
    '<meta name="mobile-web-app-capable" content="yes">'
    '<meta name="apple-mobile-web-app-capable" content="yes">'
    '<meta name="apple-mobile-web-app-status-bar-style" content="default">'
    '<meta name="apple-mobile-web-app-title" content="Estudo Simão">'
    '<link rel="manifest" href="./manifest.webmanifest">'
    '<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">'
    '<link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png">'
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

# 3. Clean Top Nav (just Theme + PWA install; Focus Mode lives inside Study view!) + Zen HUD bar
nav_end_marker = '</button>\n</nav>'
assert nav_end_marker in html, "Could not locate </nav>"
nav_insert = '''</button>
</nav>
<div class="nav-utils" id="navUtils">
  <button type="button" class="nav-util pwa-btn" id="btnInstall" title="Instalar como app no telemóvel ou computador">📲 <span class="u-lbl">Instalar</span></button>
  <button type="button" class="nav-util" id="btnTheme" title="Alternar tema claro/escuro">🌙 <span class="u-lbl">Escuro</span></button>
</div>
<div class="quiz" id="installModal" hidden><div class="panel qzcard" role="dialog" aria-modal="true" aria-labelledby="instTitle" style="max-width:460px">
  <div class="qzhead"><b id="instTitle">📲 Instalar o Estudo do Simão</b><button type="button" id="instX" class="small">Fechar</button></div>
  <div id="instBody"></div>
</div></div>
<div class="quiz" id="formulasModal" hidden><div class="panel qzcard" role="dialog" aria-modal="true" aria-labelledby="fmTitle" style="max-width:780px">
  <div class="qzhead"><b id="fmTitle">📐 Fórmulas & Regras Rápidas (9.º Ano)</b><button type="button" id="fmX" class="small">Fechar</button></div>
  <div class="fm-tabs" id="fmTabs" role="tablist"></div>
  <div id="fmBody"></div>
</div></div>
<div class="quiz" id="vesperaModal" hidden><div class="panel qzcard" id="vespCard" role="dialog" aria-modal="true" aria-labelledby="vespTitle" style="max-width:820px">
  <div class="qzhead"><b id="vespTitle">⚡ Modo Véspera de Teste</b><button type="button" id="vespX" class="small">Fechar</button></div>
  <div id="vespBody"></div>
</div></div>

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

# 4. Redesign Estudar section: Calm Home (#estudarHome) + Clean Focused Study View (.focus)
old_estudar_start = '''<section class="band" data-view="estudar"><div class="wrap">
  <div class="panel mission hideable" id="mission"></div>

  <div class="focus">'''
new_estudar_start = '''<section class="band" data-view="estudar"><div class="wrap estudar-wrap">
  <div id="estudarHome">
    <div class="home-welcome" id="homeWelcome">
      <p><b>Como funciona:</b> 1. Carrega em <b>Começar</b> na Missão de hoje · 2. Segue <b>Ler → Lembrar → Testar</b> · 3. Ganha pontos para trocar por recompensas!</p>
      <button type="button" class="small" id="btnHideWelcome">Entendi ✓</button>
    </div>
    <div class="panel mission hideable" id="mission"></div>
    <div id="wkChalHome"></div>
    <div class="panel quick-pick">
      <h3>Queres estudar outra matéria?</h3>
      <div class="quick-pick-row">
        <label class="f">Disciplina<select id="homeSub"></select></label>
        <label class="f">Tema<select id="homeTopic"></select></label>
        <button type="button" class="go" id="btnOpenLesson" style="min-height:46px;font-size:16px">Abrir lição →</button>
      </div>
      <div class="quick-links">
        <button type="button" class="small hl" id="btnQuickVesp">⚡ Véspera de Teste</button>
        <button type="button" class="small" id="btnQuickErr">📓 Caderno de Erros</button>
        <button type="button" class="small" id="btnQuickFormulas">📐 Fórmulas & Regras</button>
        <button type="button" class="small" id="btnQuickFc">🃏 Flashcards</button>
        <button type="button" class="small" id="btnQuickCal">📅 Testes</button>
        <button type="button" class="small" id="btnQuickDuv">❓ Dúvidas</button>
      </div>
    </div>
  </div>

  <div class="focus">
    <div class="study-topbar" style="grid-column:1/-1">
      <div class="study-topbar-left">
        <button type="button" class="small" id="btnBackHome">← Voltar ao início</button>
      </div>
      <div class="study-topbar-right">
        <button type="button" class="small" id="btnStudyFormulas">📐 Fórmulas</button>
        <button type="button" class="small hl" id="btnZen">🎯 Ecrã inteiro (Foco)</button>
      </div>
    </div>'''
assert old_estudar_start in html, "Could not locate Estudar start"
html = html.replace(old_estudar_start, new_estudar_start, 1)

# 4b. Add TTS Audio button right next to lesson title
old_lesson_head = '''      <span class="tag" id="lSub"></span>
      <h2 id="lTitle"></h2>'''
new_lesson_head = '''      <div class="lesson-head-row">
        <div><span class="tag" id="lSub"></span><h2 id="lTitle" style="margin-top:4px"></h2></div>
        <button type="button" class="tts-btn" id="btnLessonTts" title="Ouvir esta lição em voz alta">🔊 Ouvir</button>
      </div>'''
assert old_lesson_head in html, "Could not locate lesson header"
html = html.replace(old_lesson_head, new_lesson_head, 1)

# 5. Wrap .side (Checklist + Distrações) and .ask (Dúvidas) inside a clean collapsible Support Drawer (.study-tools)
old_side_ask_start = '''    <div class="panel side">
      <div class="prep">
        <h2 style="font-size:20px">Antes de começar</h2>
        <div class="check" id="checklist"></div>
      </div>'''
new_side_ask_start = '''    <div class="study-tools">
      <details class="tools-acc" id="toolsAcc">
        <summary><span>🧰 Ferramentas de apoio <span class="note" style="font-weight:500">(Checklist · Distrações · Tirar dúvidas)</span></span></summary>
        <div class="tools-grid">
    <div class="panel side">
      <details class="prep prep-acc">
        <summary><span>Antes de começar</span><span class="prep-pill" id="prepPill">0/4 prontos</span></summary>
        <div class="check" id="checklist"></div>
      </details>'''
assert old_side_ask_start in html, "Could not locate .side block"
html = html.replace(old_side_ask_start, new_side_ask_start, 1)

old_ask_end = '''      <div class="row" id="duvBtns" style="margin-top:8px"><button type="button" class="small" id="duvCopy" style="flex:none">Copiar dúvidas para enviar</button><span class="note" id="duvMsg" role="status"></span></div>
    </div>
  </div>
</div></section>'''
new_ask_end = '''      <div class="row" id="duvBtns" style="margin-top:8px"><button type="button" class="small" id="duvCopy" style="flex:none">Copiar dúvidas para enviar</button><span class="note" id="duvMsg" role="status"></span></div>
    </div>
        </div>
      </details>
    </div>
  </div>
</div></section>'''
assert old_ask_end in html, "Could not locate .ask closing block"
html = html.replace(old_ask_end, new_ask_end, 1)

# 6. Add Sub-tab bar for Testes right before #minitestes + tag #minitestes with data-subview + #pfBox + #errBookBox + #mtScopeBar
old_mt = '<section class="band hideable" id="minitestes" data-view="testes"><div class="wrap">'
new_mt = '''<div class="subtabs-wrap" id="subtabsTestes" data-view="testes" hidden>
  <div class="subtabs" role="tablist" aria-label="Secções de Testes">
    <button type="button" role="tab" data-st="testes:mt" aria-selected="true">📝 Mini-testes & Exame</button>
    <button type="button" role="tab" data-st="testes:fc" aria-selected="false">🃏 Flashcards <span class="st-badge" id="fcTabBadge">55</span></button>
    <button type="button" role="tab" data-st="testes:cal" aria-selected="false">📅 Calendário & Simulador</button>
  </div>
</div>
<section class="band hideable" id="minitestes" data-view="testes" data-subview="testes:mt"><div class="wrap">
  <div id="pfBox"></div>'''
assert old_mt in html, "Could not locate #minitestes"
html = html.replace(old_mt, new_mt, 1)
html = html.replace(
    '<div class="mtsubs" id="mtSubs"></div>',
    '<div id="errBookBox"></div>\n  <div class="mt-scope-bar" id="mtScopeBar"></div>\n  <div class="mtsubs" id="mtSubs"></div>',
    1
)

# 7. Add Exam Simulator modal right after #quiz
quiz_close = '''  <div id="qzBody"></div>
</div></div>'''
sim_modal = quiz_close + '''

<div class="quiz" id="simModal" hidden><div class="panel qzcard" id="simCard" role="dialog" aria-modal="true" aria-labelledby="simTitle">
  <div class="sim-head"><b id="simTitle">Simulação de Teste</b><span class="sim-timer" id="simTimer">15:00</span><button type="button" id="simX" class="small" aria-label="Fechar">Fechar</button></div>
  <div id="simBody"></div>
</div></div>'''
assert quiz_close in html, "Could not locate #quiz modal"
html = html.replace(quiz_close, sim_modal, 1)

# 8. Tag #testes with data-subview="testes:cal" & replace <input type="date"> with PT Date picker
html = html.replace(
    '<section class="band hideable" id="testes" data-view="testes">',
    '<section class="band hideable" id="testes" data-view="testes" data-subview="testes:cal">',
    1
)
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

# 9. Replace hidden flashcards placeholder with SM-2 3D Flashcards section (data-subview="testes:fc")
old_hidden_cards = '<div hidden><div id="cardFilter"></div><div id="card"></div><button id="btnShow"></button><button id="btnKnew"></button><button id="btnNot"></button></div>'
new_cards_sec = '''<div hidden><div id="cardFilter"></div><div id="card"></div><button id="btnShow"></button><button id="btnKnew"></button><button id="btnNot"></button></div>

<section class="band hideable" id="flashcardsSec" data-view="testes" data-subview="testes:fc"><div class="wrap">
  <h2>Cartões de memória (Repetição Espaçada)</h2>
  <p class="lead">Tenta responder de cabeça antes de virar o cartão. O algoritmo SM-2 agenda automaticamente os cartões mais difíceis para voltarem mais cedo.</p>
  <div class="fc-wrap">
    <div class="fc-top">
      <div class="chips" id="fcFilter"></div>
      <div class="fc-due" id="fcDueInfo"></div>
    </div>
    <div class="fc-goal" id="fcGoalBar"></div>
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

# 10. Progresso sub-tabs: Resumo & Medalhas | Programa 9.º ano | Recompensas & Cópia
# Separate Backup panel from Heatmap panel cleanly so Backup lives under "Recompensas & Cópia" and Heatmap under "Resumo & Medalhas"
old_prog_two = '''<section class="band hideable" data-view="progresso"><div class="wrap two">
  <div class="panel bk">
    <h2 style="font-size:22px">Cópia de segurança</h2>'''
new_prog_two = '''<div class="subtabs-wrap" id="subtabsProgresso" data-view="progresso" hidden>
  <div class="subtabs" role="tablist" aria-label="Secções de Progresso">
    <button type="button" role="tab" data-st="progresso:res" aria-selected="true">📊 Resumo & Medalhas</button>
    <button type="button" role="tab" data-st="progresso:mat" aria-selected="false">📚 Programa 9.º ano</button>
    <button type="button" role="tab" data-st="progresso:rew" aria-selected="false">🎁 Recompensas & Cópia</button>
  </div>
</div>
<section class="band hideable" id="progBackup" data-view="progresso" data-subview="progresso:rew"><div class="wrap" style="max-width:760px">
  <div class="panel bk">
    <h2 style="font-size:22px">Cópia de segurança</h2>'''
assert old_prog_two in html, "Could not locate Progresso two-col section"
html = html.replace(old_prog_two, new_prog_two, 1)

old_bk_split = '''    </details>
  </div>
  <div>
    <h2>Os teus dias de estudo</h2>'''
new_bk_split = '''    </details>
  </div>
</div></section>
<section class="band hideable" id="progResumo" data-view="progresso" data-subview="progresso:res"><div class="wrap" style="max-width:860px">
  <div class="panel">
    <h2>Os teus dias de estudo</h2>'''
assert old_bk_split in html, "Could not locate Backup/Heatmap split"
html = html.replace(old_bk_split, new_bk_split, 1)

# Add JSON file backup/restore inside Cópia de segurança
old_bk = '<button type="button" class="go" id="bkMake">Criar código de cópia</button>'
new_bk = '''<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:6px;align-items:center">
      <button type="button" class="go" id="bkMake" style="flex:1 1 180px">Criar código (WhatsApp)</button>
      <button type="button" class="small" id="bkJsonExp" style="flex:none">Guardar .json</button>
      <label class="small" style="flex:none;width:auto;display:inline-flex;align-items:center;cursor:pointer;border:2px solid var(--edge);border-radius:14px;padding:6px 14px;min-height:38px;background:var(--panel);font-weight:700;box-shadow:3px 3px 0 var(--edge)">Carregar .json<input type="file" id="bkJsonImp" accept=".json,application/json" hidden></label>
    </div>'''
assert old_bk in html, "Could not locate #bkMake"
html = html.replace(old_bk, new_bk, 1)

# Tag Conquistas under progresso:res
html = html.replace(
    '<section class="band hideable" data-view="progresso"><div class="wrap">\n  <h2>Conquistas</h2>',
    '<section class="band hideable" id="progBadges" data-view="progresso" data-subview="progresso:res"><div class="wrap">\n  <h2>Conquistas</h2>',
    1
)

# Add Rewards Store (progresso:rew) + Tag Matérias do 9.º ano (progresso:mat) + Subject Filter Pills
old_subj_sec = '''<section class="band hideable" data-view="progresso"><div class="wrap">
  <h2>Matérias do 9.º ano</h2>
  <p class="lead">Marca um tema quando o conseguires explicar sem olhar para o caderno. "Estudar" abre-o no temporizador. Os temas com <em class="p1">1.º P</em> costumam ser dados no 1.º período: revê esses primeiro.</p>
  <div class="subjects" id="subjects"></div>'''
new_subj_sec = '''<section class="band hideable" id="recompensasSec" data-view="progresso" data-subview="progresso:rew" style="padding-bottom:0"><div class="wrap">
  <h2>Recompensas</h2>
  <p class="lead">Troca os pontos que ganhaste por prémios combinados com os pais. O teu nível e as tuas medalhas nunca descem!</p>
  <div id="rewStudent"></div>
</div></section>

<section class="band hideable" id="progMaterias" data-view="progresso" data-subview="progresso:mat"><div class="wrap">
  <h2>Matérias do 9.º ano</h2>
  <p class="lead">Carrega numa disciplina para abrir os temas. Marca o que já dominas ou carrega em «Estudar» para abrir a lição.</p>
  <div class="subj-filter" id="subjFilter"></div>
  <div class="subjects" id="subjects"></div>'''
assert old_subj_sec in html, "Could not locate Matérias do 9.º ano section"
html = html.replace(old_subj_sec, new_subj_sec, 1)

# 11. Parent PIN Gate + Unlocked Bar + Sub-tabs for Pais!
old_aulas = '<section class="band hideable" id="aulas" data-view="pais"><div class="wrap">'
new_aulas = '''<section class="band" id="paisGate" hidden><div class="wrap">
  <div class="panel pin-gate">
    <h2 style="margin:0">Área dos Pais protegida</h2>
    <p class="note" style="margin:0">Introduz o PIN de 4 algarismos para ver o resumo, atualizar sumários do GIAE e aprovar recompensas.</p>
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
    <button type="button" class="small red" id="btnLockPais">🔒 Bloquear</button>
  </div>
</div></section>

<div class="subtabs-wrap" id="subtabsPais" hidden>
  <div class="subtabs" role="tablist" aria-label="Secções dos Pais">
    <button type="button" role="tab" data-st="pais:res" aria-selected="true">📈 Resumo & Plano</button>
    <button type="button" role="tab" data-st="pais:giae" aria-selected="false">🏫 Aulas & GIAE</button>
    <button type="button" role="tab" data-st="pais:cfg" aria-selected="false">⚙️ Recompensas & Definições</button>
  </div>
</div>

<section class="band hideable" id="aulas" data-view="pais" data-subview="pais:giae"><div class="wrap">'''
assert old_aulas in html, "Could not locate #aulas"
html = html.replace(old_aulas, new_aulas, 1)
html = html.replace(
    '<div class="aulas" id="aulasGrid"></div>',
    '<div id="notasSummary"></div>\n  <div class="aulas" id="aulasGrid"></div>',
    1
)

# Tag #semana and Plano da semana under pais:res
html = html.replace(
    '<section class="band hideable" id="semana" data-view="pais">',
    '<section class="band hideable" id="semana" data-view="pais" data-subview="pais:res">',
    1
)
html = html.replace(
    '<section class="band hideable" data-view="pais"><div class="wrap">\n  <h2>Plano da semana</h2>',
    '<section class="band hideable" id="paisPlano" data-view="pais" data-subview="pais:res"><div class="wrap">\n  <h2>Plano da semana</h2>',
    1
)

# 12. GIAE demo button + WhatsApp button
old_sumgo = '<button type="button" class="go" id="sumGo" style="margin-top:8px">Analisar sumários</button>'
new_sumgo = '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button type="button" class="go" id="sumGo" style="flex:none">Analisar sumários</button><button type="button" class="small" id="sumDemo" style="flex:none">Testar com exemplo do GIAE</button></div>'
assert old_sumgo in html, "Could not locate #sumGo"
html = html.replace(old_sumgo, new_sumgo, 1)

old_wkcopy = '<button type="button" class="small" id="wkCopy">Copiar resumo</button> <span class="note" id="wkCopied" role="status"></span>'
new_wkcopy = '<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center"><button type="button" class="small" id="wkCopy" style="flex:none">Copiar resumo</button><button type="button" class="small wa-btn" id="wkWa" style="flex:none">Enviar por WhatsApp</button><span class="note" id="wkCopied" role="status"></span></div>'
assert old_wkcopy in html, "Could not locate #wkCopy"
html = html.replace(old_wkcopy, new_wkcopy, 1)

# 13. Add Parent Rewards & Settings section under pais:cfg
old_plano_end = '''  <div class="week" id="week"></div>
</div></section>'''
new_plano_end = old_plano_end + '''

<section class="band hideable" id="paisCfgSec" data-view="pais" data-subview="pais:cfg"><div class="wrap">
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

# 14. Toast container
script_tag = "\n<script>\n{"
assert script_tag in html, "Could not locate <script> block"
html = html.replace(script_tag, '\n<div class="v2-toast" id="v2Toast" role="status" aria-live="polite"></div>' + script_tag, 1)

# 15. Inject extra-content.js and upgrades.js right before startup block
startup_marker = "/* arranque: sugere a matéria de hoje */"
assert startup_marker in html, "Could not locate startup marker"
injected_js = "\n" + extra_js + "\n" + up_js + "\n\n" + startup_marker
html = html.replace(startup_marker, injected_js, 1)

# 15b. Inject Cloud Sync card containers (in Progresso Backup and Pais top bar) + ES module script
html = html.replace(
    '<h2 style="font-size:22px">Cópia de segurança</h2>',
    '<div id="cloudSyncBox"></div>\n    <h2 style="font-size:22px">Cópia de segurança manual</h2>',
    1
)
html = html.replace(
    '<button type="button" class="small red" id="btnLockPais">🔒 Bloquear</button>',
    '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span id="cloudSyncPais"></span><button type="button" class="small red" id="btnLockPais">🔒 Bloquear</button></div>',
    1
)
cloud_js = (ROOT / "src" / "cloud-sync.js").read_text(encoding="utf-8")
html = html.replace("</body>", f'\n<script type="module">\n{cloud_js}\n</script>\n</body>', 1)

out_path = ROOT / "index.html"
out_path.write_text(html, encoding="utf-8")
print(f"Built {out_path} ({len(html):,} bytes)")

# 16. Syntax check extracted main JS with node --check
m = re.search(r"<script>([\s\S]*?)</script>", html)
assert m, "No script tag found"
tmp_js = ROOT / "scripts" / "_check.js"
tmp_js.write_text(m.group(1), encoding="utf-8")
res = subprocess.run(["node", "--check", str(tmp_js)], capture_output=True, text=True)
tmp_js.unlink(missing_ok=True)
if res.returncode != 0:
    print("JS SYNTAX ERROR:\n", res.stderr, file=sys.stderr)
    sys.exit(1)
# Syntax check ES module cloud-sync.js too
tmp_mjs = ROOT / "scripts" / "_check.mjs"
tmp_mjs.write_text(cloud_js, encoding="utf-8")
res2 = subprocess.run(["node", "--check", str(tmp_mjs)], capture_output=True, text=True)
tmp_mjs.unlink(missing_ok=True)
if res2.returncode != 0:
    print("CLOUD MODULE SYNTAX ERROR:\n", res2.stderr, file=sys.stderr)
    sys.exit(1)
print("JS syntax check: OK!")
