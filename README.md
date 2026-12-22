# Estudo do Simão — 9.º Ano (v2.0)

Aplicação de estudo gamificada para o 9.º ano (Aprendizagens Essenciais DGE, Escola Pintor José de Brito), evoluída em cima do código original preservando 100% das 76 lições, 39 esquemas SVG, 380 perguntas, datas do GIAE e compatibilidade com o progresso guardado (`estudo-simao-v1` e códigos `EZ1`).

## Principais melhorias incluídas na v2.0

1. **Modo Foco Real + Tema Claro/Escuro + PWA Offline**
   - Botão **🎯 Modo Foco** na barra superior: ecrã limpo sem distrações com temporizador Pomodoro flutuante, controlo de som, pausa e caixa rápida para anotar distrações.
   - Botão **🌙 Escuro / ☀️ Claro** persistido no dispositivo.
   - Secção **Antes de começar** colapsável com indicador de preparação (`0/4 prontos`).
   - Manifest PWA (`manifest.webmanifest`), ícone vetorial (`icon.svg`) e Service Worker (`sw.js`) para instalação e uso offline.

2. **Flashcards 3D com Repetição Espaçada Real (SM-2) + 124 Cartões**
   - Desbloqueados os 69 cartões originais e adicionados **+55 novos cartões** (mínimo 10 por disciplina nas 9 disciplinas).
   - Cartão interativo 3D (clique ou tecla `Espaço`), classificação SM-2 (`Não sabia`, `Difícil`, `Bom`, `Fácil`, teclas `1`–`4`), contagem de cartões para rever hoje e criação de **cartões próprios do Simão**.

3. **Simulador de Teste Real + Plano de Revisão Automático + Datas PT**
   - Botão **Simular teste** em cada teste do GIAE: prova cronometrada focada nos temas marcados, navegação por pergunta com marcação «Rever depois», cotação **0–100%** + **Nível português (1 a 5)** e diagnóstico por tema com ligação direta à lição.
   - **Plano de revisão automático** (`D−10`, `D−7`, `D−3`, `D−1`) com datas exatas e checklist guardada em cada teste.
   - Formulário de adicionar teste com seletores em formato português (`Dia / Mês / Ano` + hora opcional) e opção para ver todos os 12 testes.

4. **4 Laboratórios Interativos + Treino Infinito de Físico-Química**
   - Simuladores SVG ao vivo dentro das lições: Gráfico Posição–Tempo ($x\text{-}t$), Bancada da Lei de Ohm ($U = R \cdot I$), Explorador da Parábola & Fórmula Resolvente ($\Delta$) e Triângulo Retângulo ($\text{sen}, \cos, \tan$).
   - Gerador infinito de exercícios passo a passo para **Físico-Química** (além de Matemática).

5. **Área dos Pais Protegida por PIN + Recompensas + GIAE Melhorado + WhatsApp**
   - Proteção por **PIN de 4 dígitos** (PIN inicial: `1234`, alterável dentro da área dos pais) + botão de bloqueio rápido.
   - **Sistema de Recompensas**: os pais configuram prémios em pontos, o Simão pede resgates em **Progresso** (sem perder o nível/XP!) e os pais aprovam na área **Pais**.
   - **Meta diária configurável** (20–90 min/dia).
   - **Partilha 1-clique por WhatsApp** do resumo semanal + botão **Testar com exemplo do GIAE** e **Confirmar todos** no parser de sumários.
   - Cópia de segurança tanto por **código compactado** (WhatsApp) como por **ficheiro `.json`**, com `firebase-sync.example.js` pronto para ligar ao Firestore/Google Cloud.

## Como recompilar após editar `src/`

```bash
python3 scripts/build.py
```
