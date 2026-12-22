/* === Estudo do Simão v2 — Conteúdo Enriquecido, Geradores FQ e Laboratórios Interativos === */

/* Mapeamento exato dos 69 cartões originais (CARDS) para o índice do tema (ti) no programa SUBJ */
const BASE_CARD_TI = [
  0,0,1,1,5,4,0,0,0,1,1,1,3,6,5, // por (0..14)
  2,2,0,5,7,6,3,2,1,1,5,5,7,8,0,4, // mat (15..30)
  5,2,4,7,8,6, // fq (31..36)
  2,1,3,4,5,5, // cn (37..42)
  1,2,4,5,9,10,7, // his (43..49)
  1,0,4,5,6, // geo (50..54)
  0,1,2,3,2, // ing (55..59)
  1,2,2,4,5, // le2 (60..64)
  0,0,2,1 // tic (65..68)
];

/* Cartões extra (cada entrada: [subId, pergunta, resposta, topicIndex]) */
const EXTRA_CARDS = [
  // Português (reforço 1.º P)
  ['por','Quais são os elementos essenciais de um texto narrativo?','Ação, personagens, espaço, tempo e narrador.',2],
  ['por','Como se distingue complemento direto de complemento indireto?','O direto substitui-se por o/a/os/as (responde a «o quê?/quem?»); o indireto substitui-se por lhe/lhes (responde a «a quem?»).',4],
  // Matemática (reforço 1.º P)
  ['mat','O que significa A ∩ B e A ∪ B em intervalos?','A ∩ B é a interseção (só os números comuns aos dois); A ∪ B é a reunião (todos os números de A ou de B).',0],
  ['mat','Como é o gráfico de uma função de proporcionalidade inversa y = k/x?','É uma hipérbole (duas curvas simétricas que nunca tocam nos eixos x e y).',3],
  ['mat','Em proporcionalidade inversa, o que acontece a y quando x duplica?','y reduz-se para metade (o produto x × y = k é sempre constante).',3],
  // Físico-Química
  ['fq','Como se passa de km/h para m/s e de m/s para km/h?','De km/h para m/s divide-se por 3,6; de m/s para km/h multiplica-se por 3,6.',0],
  ['fq','O que indica uma reta horizontal num gráfico posição-tempo (x-t)?','Que o corpo está em repouso (posição constante, velocidade zero).',0],
  ['fq','Fórmula da aceleração média e unidade SI?','aₘ = Δv / Δt = (v_f − v_i) / Δt, em m/s².',1],
  ['fq','O que diz a 1.ª Lei de Newton (Lei da Inércia)?','Se a força resultante for nula, um corpo em repouso fica em repouso e um corpo em movimento mantém velocidade constante.',2],
  ['fq','Como se calcula a impulsão a partir do peso real e do peso aparente?','I = P_real − P_aparente (e segundo Arquimedes, é igual ao peso do fluido deslocado).',3],
  ['fq','Em que direção e sentido atua sempre a força de atrito?','Na mesma direção do movimento, mas em sentido contrário (opõe-se ao movimento).',3],
  ['fq','Fórmula da Lei de Ohm e unidade da resistência?','U = R × I (ou R = U / I); a resistência mede-se em ohm (Ω).',5],
  ['fq','Diferença entre circuito em série e em paralelo?','Em série a corrente é igual em todo o circuito; em paralelo a tensão é igual em cada ramo e se uma lâmpada fundir as outras continuam acesas.',4],
  ['fq','Como se calcula o número de neutrões de um átomo?','N = A − Z (número de massa menos número atómico).',7],
  ['fq','O que é uma ligação covalente?','Partilha de pares de eletrões de valência entre átomos de não-metais.',9],

  // Ciências Naturais
  ['cn','Qual é a diferença entre esperança média de vida e anos de vida saudável?','Esperança média de vida é o total de anos esperados; anos de vida saudável são os vividos sem doença grave ou incapacidade.',0],
  ['cn','Onde ocorre a maior parte da absorção de nutrientes no sistema digestivo?','No intestino delgado, através das vilosidades intestinais.',1],
  ['cn','O que é a hematose pulmonar?','Troca gasosa nos alvéolos pulmonares: o O₂ passa para o sangue e o CO₂ sai do sangue para o ar expirado.',3],
  ['cn','Diferença entre artérias e veias?','Artérias levam sangue do coração para o corpo (paredes espessas); veias trazem sangue de volta ao coração (têm válvulas).',2],
  ['cn','Qual é a unidade funcional do rim?','O nefrónio, responsável pela filtração do sangue e formação da urina.',4],
  ['cn','Diferença entre resposta nervosa e resposta hormonal?','A nervosa é rápida e de curta duração (impulsos elétricos); a hormonal é mais lenta e duradoura (hormonas no sangue).',5],

  // História
  ['his','O que foi o imperialismo europeu no início do século XX?','A disputa entre potências europeias pelo domínio de colónias em África e na Ásia, aumentando tensões até à I Guerra.',0],
  ['his','O que aconteceu na Revolução Russa de outubro de 1917?','Os bolcheviques liderados por Lenine tomaram o poder, pondo fim ao regime czarista e criando mais tarde a URSS.',3],
  ['his','Em que data foi implantada a República em Portugal?','5 de outubro de 1910.',2],
  ['his','O que foi o Tratado de Versalhes (1919)?','O tratado que pôs fim à I Guerra Mundial e impôs pesadas indemnizações e perdas territoriais à Alemanha.',1],
  ['his','Quais foram os três pilares do Estado Novo de Salazar?','Autoritarismo (partido único), censura/PIDE e propaganda/corporativismo ("Deus, Pátria e Família").',5],
  ['his','O que foi o "Dia D" (6 de junho de 1944)?','O desembarque dos Aliados na Normandia, decisivo para libertar a Europa Ocidental do nazismo.',6],
  ['his','Em que ano aderiu Portugal à CEE (atual União Europeia)?','1 de janeiro de 1986.',10],

  // Geografia
  ['geo','Que três dimensões entram no cálculo do IDH?','Saúde (esperança de vida), Educação (anos de escolaridade) e Rendimento (RNB per capita).',1],
  ['geo','Dá duas características dos países em desenvolvimento (PED).','PIB per capita e IDH mais baixos, maior peso da agricultura e menor acesso a cuidados de saúde/educação.',2],
  ['geo','O que é o efeito de estufa?','Fenómeno natural em que gases da atmosfera retêm parte do calor emitido pela Terra; o excesso de CO₂ intensifica-o e aquece o planeta.',5],
  ['geo','Dá dois exemplos de riscos naturais (geológicos ou climáticos).','Sismos e vulcões (geológicos); ondas de calor, secas ou furacões (climáticos).',3],
  ['geo','O que significa a regra dos 3 R (ou 5 R) na sustentabilidade?','Reduzir, Reutilizar e Reciclar (mais Repensar e Recusar).',6],
  ['geo','Qual é a diferença entre PIB e PIB per capita?','PIB é a riqueza total produzida num país num ano; PIB per capita é o PIB dividido pelo número de habitantes.',1],
  ['geo','Porque é que as cheias em zonas urbanas são consideradas riscos mistos?','Porque juntam chuva intensa (natural) com impermeabilização do solo e construção em leitos de cheia (humano).',4],

  // Inglês
  ['ing','Passive voice (Present Simple): "Students use tablets every day."','Tablets are used by students every day.',0],
  ['ing','Passive voice (Past Simple): "Someone stole my backpack."','My backpack was stolen.',0],
  ['ing','How do we form the Passive Voice in English?','Verb "to be" (in the right tense) + Past Participle (3rd column / -ed).',0],
  ['ing','What is the difference between "borrow" and "lend"?','"Borrow" = pedir emprestado (receber); "lend" = emprestar (dar temporariamente).',5],
  ['ing','When do we use the 1st Conditional? Give an example.','Real/likely future situations: "If it rains, I will stay at home." (If + Present Simple, will + infinitive).',2],
  ['ing','Difference between "mustn\'t" and "don\'t have to"?','"Mustn\'t" = prohibition (proibido); "don\'t have to" = no obligation (não precisas).',4],
  ['ing','Reported speech: "I will call you tomorrow," he said.','He said (that) he would call me the next day / the following day.',1],
  ['ing','Which relative pronoun shows possession?','Whose (e.g. "The boy whose bike was stolen").',3],
  ['ing','Useful linkers for an opinion essay in English?','Firstly, Moreover / In addition, However / On the other hand, In conclusion.',6],

  // Espanhol
  ['le2','Diferencia entre pretérito indefinido e imperfecto?','Indefinido: ação pontual acabada (Ayer comí); Imperfecto: hábito ou descrição no passado (Antes comía todos los días).',3],
  ['le2','Pretérito imperfecto de "ir" e "ser" (yo)?','Iba (ir) e Era (ser) — dois dos três únicos irregulares do imperfecto (com ver: veía).',3],
  ['le2','Completa com ser ou estar: "Madrid ___ en España" / "Mi hermano ___ alto."','Madrid está en España (localização); Mi hermano es alto (característica).',4],
  ['le2','Condicional de "poder" e "hacer" (yo)?','Podría e Haría.',5],
  ['le2','Como se diz "pequeno-almoço", "almoço" e "jantar" em espanhol?','El desayuno, la comida (o el almuerzo) y la cena.',0],
  ['le2','Presente de "tener" (yo, tú, él)?','Tengo, tienes, tiene.',1],

  // TIC
  ['tic','O que é a autenticação de dois fatores (2FA)?','Uma segunda verificação além da palavra-passe (ex.: código por SMS ou app) para proteger a conta.',0],
  ['tic','Na folha de cálculo, qual a diferença entre referência relativa (A1) e absoluta ($A$1)?','A1 ajusta-se quando copias a fórmula; $A$1 fica fixa na mesma célula.',2],
  ['tic','Fórmula para calcular a média de B2 até B10 em português?','=MÉDIA(B2:B10)',2],
  ['tic','O que é um algoritmo na programação por blocos?','Uma sequência ordenada e finita de instruções para resolver um problema.',5],
  ['tic','O que significa a licença Creative Commons BY-NC?','Podes usar a obra indicando o autor (BY), mas sem fins comerciais (NC).',1],
  ['tic','Dá duas dicas para fazer uma boa apresentação multimédia.','Pouco texto por diapositivo (ideias-chave), alto contraste de cores e imagens nítidas sem poluição visual.',3]
];
const BASE_CARD_COUNT = CARDS.length;
EXTRA_CARDS.forEach(c => CARDS.push(c));

/* === TREINO INFINITO DE FÍSICO-QUÍMICA (mesmo formato {q, s:[passos], a} do GEN de Matemática) === */
const GEN_FQ = {
  0: () => {
    if (Math.random() < 0.5) {
      const kmh = pick([18, 36, 54, 72, 90, 108, 126, 144]);
      const ms = kmh / 3.6;
      if (Math.random() < 0.5) {
        return {
          q: `Converte uma rapidez de ${kmh} km/h para m/s.`,
          s: ['Para passar de km/h para m/s divide-se por 3,6', `${kmh} ÷ 3,6 = ${nf(ms)}`],
          a: `${nf(ms)} m/s`
        };
      }
      return {
        q: `Converte uma rapidez de ${nf(ms)} m/s para km/h.`,
        s: ['Para passar de m/s para km/h multiplica-se por 3,6', `${nf(ms)} × 3,6 = ${kmh}`],
        a: `${kmh} km/h`
      };
    }
    const v = pick([4, 5, 6, 8, 10, 12, 15, 20]);
    const t = pick([10, 15, 20, 25, 30, 40]);
    const dist = v * t;
    return {
      q: `Um atleta percorre ${dist} m em ${t} s. Qual é a sua rapidez média em m/s e em km/h?`,
      s: [`rₘ = s ÷ Δt = ${dist} ÷ ${t} = ${v} m/s`, `Em km/h: ${v} × 3,6 = ${nf(v * 3.6)} km/h`],
      a: `${v} m/s (ou ${nf(v * 3.6)} km/h)`
    };
  },
  1: () => {
    const vi = pick([0, 4, 6, 8, 10, 12]);
    const a = pick([1.5, 2, 2.5, 3, 4, -2, -3]);
    const dt = pick([2, 4, 5, 6]);
    const vf = Math.max(0, vi + a * dt);
    const areal = (vf - vi) / dt;
    return {
      q: `Um corpo passa de ${vi} m/s para ${nf(vf)} m/s num intervalo de ${dt} s. Calcula a aceleração média e indica se o movimento é acelerado ou retardado.`,
      s: [
        'aₘ = (v_f − v_i) ÷ Δt',
        `aₘ = (${nf(vf)} − ${vi}) ÷ ${dt} = ${nf(vf - vi)} ÷ ${dt} = ${nf(areal)} m/s²`,
        areal > 0 ? 'Como a velocidade aumentou (a > 0), o movimento é acelerado.' : areal < 0 ? 'Como a velocidade diminuiu (a < 0), o movimento é retardado.' : 'Velocidade constante: movimento uniforme.'
      ],
      a: `${nf(areal)} m/s² (${areal > 0 ? 'acelerado' : areal < 0 ? 'retardado' : 'uniforme'})`
    };
  },
  2: () => {
    if (Math.random() < 0.5) {
      const m = ri(2, 25), a = pick([1.5, 2, 3, 4, 5]);
      return {
        q: `Um carrinho de massa ${m} kg move-se com aceleração de ${nf(a)} m/s². Qual é o valor da força resultante?`,
        s: ['Pela 2.ª Lei de Newton: F_R = m × a', `F_R = ${m} × ${nf(a)} = ${nf(m * a)} N`],
        a: `${nf(m * a)} N`
      };
    }
    const m = ri(5, 80);
    return {
      q: `Calcula o peso na Terra (g = 9,8 m/s²) de um corpo com massa ${m} kg.`,
      s: ['P = m × g', `P = ${m} × 9,8 = ${nf(m * 9.8)} N`],
      a: `${nf(m * 9.8)} N`
    };
  },
  3: () => {
    const pReal = ri(12, 40), imp = ri(3, 10), pAp = pReal - imp;
    return {
      q: `Um objeto tem peso real de ${pReal} N no ar. Mergulhado em água, o dinamómetro marca ${pAp} N (peso aparente). Qual é o valor da impulsão?`,
      s: ['I = P_real − P_aparente', `I = ${pReal} − ${pAp} = ${imp} N`],
      a: `${imp} N`
    };
  },
  5: () => {
    const Rval = pick([4, 5, 8, 10, 12, 15, 20, 25]);
    const Ival = pick([0.5, 1, 1.5, 2, 2.5, 3]);
    const Uval = Rval * Ival;
    if (Math.random() < 0.5) {
      return {
        q: `Uma resistência de ${Rval} Ω é ligada a uma fonte de ${nf(Uval)} V. Qual é a intensidade de corrente que a atravessa?`,
        s: ['Lei de Ohm: U = R × I ⇒ I = U ÷ R', `I = ${nf(Uval)} ÷ ${Rval} = ${nf(Ival)} A`],
        a: `${nf(Ival)} A`
      };
    }
    return {
      q: `Aos terminais de um condutor óhmico mede-se ${nf(Uval)} V quando passa uma corrente de ${nf(Ival)} A. Qual é a sua resistência elétrica?`,
      s: ['R = U ÷ I', `R = ${nf(Uval)} ÷ ${nf(Ival)} = ${Rval} Ω`],
      a: `${Rval} Ω`
    };
  },
  6: () => {
    const P = pick([100, 200, 500, 1000, 1500, 2000]);
    const h = pick([0.5, 1, 2, 3, 4]);
    const kwh = (P / 1000) * h;
    return {
      q: `Um aparelho elétrico tem potência de ${P} W e funciona durante ${nf(h)} h. Quanta energia elétrica consome em kWh?`,
      s: [`Passa a potência para kW: ${P} W = ${nf(P / 1000)} kW`, `E = P × Δt = ${nf(P / 1000)} × ${nf(h)} = ${nf(kwh)} kWh`],
      a: `${nf(kwh)} kWh`
    };
  }
};

/* === 4 LABORATÓRIOS INTERATIVOS NAS LIÇÕES (SVG ao vivo, zero dependências) === */
const LABS = {
  'fq-0': {
    title: 'Laboratório: Gráfico Posição–Tempo (x-t)',
    init: { x0: 10, v: 5 },
    render(st) {
      const { x0, v } = st;
      const kmh = nf(v * 3.6, 1);
      const x6 = x0 + v * 6;
      const estado = v > 0 ? 'Afasta-se (+)' : v < 0 ? 'Aproxima-se (−)' : 'Parado (repouso)';
      const toX = t => 54 + t * 52;
      const toY = x => 176 - ((x + 40) / 160) * 144; // range -40..120
      const yStart = Math.max(24, Math.min(184, toY(x0)));
      const yEnd = Math.max(24, Math.min(184, toY(x6)));
      const yZero = toY(0);
      return `
        <div class="lab-grid">
          <div class="lab-ctrl">
            <label><span>Posição inicial (x₀) <b>${x0} m</b></span><input type="range" data-lk="x0" min="0" max="40" step="5" value="${x0}"></label>
            <label><span>Velocidade (v) <b>${v} m/s</b></span><input type="range" data-lk="v" min="-10" max="15" step="1" value="${v}"></label>
            <div class="lab-stats">
              <div class="lab-stat"><b>${kmh} km/h</b><span>Rapidez em km/h</span></div>
              <div class="lab-stat"><b>${x6} m</b><span>Posição aos 6 s</span></div>
              <div class="lab-stat"><b>${estado}</b><span>Sentido</span></div>
            </div>
          </div>
          <div class="lab-svg-wrap">
            <svg viewBox="0 0 400 215" role="img" aria-label="Gráfico interativo posição-tempo">
              <line x1="54" y1="20" x2="54" y2="188" stroke="var(--ink)" stroke-width="2"/>
              <line x1="54" y1="${yZero.toFixed(1)}" x2="378" y2="${yZero.toFixed(1)}" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4"/>
              <line x1="54" y1="188" x2="378" y2="188" stroke="var(--ink)" stroke-width="2"/>
              ${[0, 2, 4, 6].map(t => `<line x1="${toX(t)}" y1="184" x2="${toX(t)}" y2="192" stroke="var(--ink)" stroke-width="1.5"/><text x="${toX(t)}" y="206" text-anchor="middle" font-size="12" fill="var(--soft)">${t}s</text>`).join('')}
              <text x="20" y="16" font-size="12" font-weight="700" fill="var(--ink)">x (m)</text>
              <text x="360" y="180" font-size="12" font-weight="700" fill="var(--ink)">t (s)</text>
              <line x1="${toX(0)}" y1="${yStart.toFixed(1)}" x2="${toX(6)}" y2="${yEnd.toFixed(1)}" stroke="#e8590c" stroke-width="4" stroke-linecap="round"/>
              <circle cx="${toX(0)}" cy="${yStart.toFixed(1)}" r="5.5" fill="#2f45ff" stroke="var(--panel)" stroke-width="2"/>
              <circle cx="${toX(6)}" cy="${yEnd.toFixed(1)}" r="6" fill="#e8590c" stroke="var(--panel)" stroke-width="2"/>
              <text x="${toX(0) + 8}" y="${Math.max(32, yStart - 8).toFixed(1)}" font-size="12" font-weight="700" fill="var(--blue)">x₀=${x0}m</text>
              <text x="${toX(6) - 42}" y="${Math.max(32, yEnd - 10).toFixed(1)}" font-size="12" font-weight="700" fill="#e8590c">x=${x6}m</text>
            </svg>
          </div>
        </div>`;
    }
  },
  'fq-5': {
    title: 'Laboratório: Bancada da Lei de Ohm (U = R × I)',
    init: { u: 12, r: 6 },
    render(st) {
      const { u, r } = st;
      const i = u / r;
      const p = u * i;
      const glow = Math.min(1, p / 60);
      return `
        <div class="lab-grid">
          <div class="lab-ctrl">
            <label><span>Tensão da pilha (U) <b>${nf(u, 1)} V</b></span><input type="range" data-lk="u" min="1.5" max="24" step="1.5" value="${u}"></label>
            <label><span>Resistência (R) <b>${r} Ω</b></span><input type="range" data-lk="r" min="2" max="40" step="2" value="${r}"></label>
            <div class="lab-stats">
              <div class="lab-stat"><b>${nf(i, 2)} A</b><span>Corrente (I = U/R)</span></div>
              <div class="lab-stat"><b>${nf(p, 1)} W</b><span>Potência (P = U×I)</span></div>
            </div>
          </div>
          <div class="lab-svg-wrap">
            <svg viewBox="0 0 380 185" role="img" aria-label="Circuito elétrico interativo Lei de Ohm">
              <rect x="44" y="34" width="292" height="116" rx="14" fill="none" stroke="var(--ink)" stroke-width="3"/>
              <!-- Pilha -->
              <rect x="28" y="68" width="32" height="48" fill="var(--panel)"/>
              <line x1="28" y1="82" x2="60" y2="82" stroke="var(--ink)" stroke-width="4"/>
              <line x1="36" y1="98" x2="52" y2="98" stroke="var(--ink)" stroke-width="2.5"/>
              <text x="68" y="96" font-size="13" font-weight="800" fill="var(--blue)">${nf(u, 1)} V</text>
              <!-- Lâmpada / Resistência -->
              <circle cx="190" cy="34" r="${(20 + glow * 16).toFixed(1)}" fill="#ffe14d" opacity="${(0.15 + glow * 0.65).toFixed(2)}"/>
              <circle cx="190" cy="34" r="18" fill="${glow > 0.2 ? '#ffe14d' : 'var(--panel)'}" stroke="var(--ink)" stroke-width="2.5"/>
              <path d="M180 24 L200 44 M200 24 L180 44" stroke="#13214f" stroke-width="2"/>
              <text x="190" y="70" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">R = ${r} Ω</text>
              <!-- Amperímetro -->
              <circle cx="190" cy="150" r="18" fill="var(--panel)" stroke="#2f45ff" stroke-width="2.5"/>
              <text x="190" y="155" text-anchor="middle" font-size="14" font-weight="800" fill="#2f45ff">A</text>
              <text x="190" y="180" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ok)">I = ${nf(i, 2)} A</text>
            </svg>
          </div>
        </div>`;
    }
  },
  'mat-2': {
    title: 'Laboratório: Fórmula Resolvente & Parábola',
    init: { a: 1, b: -2, c: -3 },
    render(st) {
      const a = st.a === 0 ? 1 : st.a, b = st.b, c = st.c;
      const delta = b * b - 4 * a * c;
      const vx = -b / (2 * a), vy = a * vx * vx + b * vx + c;
      let sols = 'Sem soluções reais (Δ < 0)';
      const roots = [];
      if (delta === 0) { const r = -b / (2 * a); sols = `1 solução: x = ${nf(r)}`; roots.push(r); }
      else if (delta > 0) {
        const r1 = (-b - Math.sqrt(delta)) / (2 * a), r2 = (-b + Math.sqrt(delta)) / (2 * a);
        sols = `x = ${nf(Math.min(r1, r2))} ou x = ${nf(Math.max(r1, r2))}`;
        roots.push(r1, r2);
      }
      const cx = 190, cy = 110, sc = 20;
      let pts = '';
      for (let x = -8; x <= 8; x += 0.25) {
        const y = a * x * x + b * x + c;
        const px = cx + x * sc, py = cy - y * sc;
        if (py > -30 && py < 250) pts += `${pts ? ' L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`;
      }
      return `
        <div class="lab-grid">
          <div class="lab-ctrl">
            <label><span>Coeficiente a (≠ 0) <b>${a}</b></span><input type="range" data-lk="a" min="-3" max="3" step="1" value="${a}"></label>
            <label><span>Coeficiente b <b>${b}</b></span><input type="range" data-lk="b" min="-6" max="6" step="1" value="${b}"></label>
            <label><span>Coeficiente c <b>${c}</b></span><input type="range" data-lk="c" min="-6" max="6" step="1" value="${c}"></label>
            <div class="lab-stats">
              <div class="lab-stat"><b>Δ = ${delta}</b><span>Binómio discriminante</span></div>
              <div class="lab-stat"><b>${sols}</b><span>Zeros da função</span></div>
            </div>
          </div>
          <div class="lab-svg-wrap">
            <svg viewBox="0 0 380 220" role="img" aria-label="Gráfico interativo da parábola">
              <line x1="16" y1="110" x2="364" y2="110" stroke="var(--ink)" stroke-width="1.5"/>
              <line x1="190" y1="10" x2="190" y2="210" stroke="var(--ink)" stroke-width="1.5"/>
              <text x="352" y="104" font-size="12" fill="var(--soft)">x</text>
              <text x="196" y="22" font-size="12" fill="var(--soft)">y</text>
              <path d="${pts}" fill="none" stroke="#2f45ff" stroke-width="3.5" stroke-linecap="round"/>
              ${roots.map(r => `<circle cx="${(cx + r * sc).toFixed(1)}" cy="110" r="5.5" fill="#d62828" stroke="#fff" stroke-width="2"/>`).join('')}
              <circle cx="${(cx + vx * sc).toFixed(1)}" cy="${Math.max(12, Math.min(208, cy - vy * sc)).toFixed(1)}" r="5" fill="#1b8a4c"/>
              <text x="14" y="22" font-size="12" font-weight="800" fill="var(--blue)">y = ${a === 1 ? '' : a === -1 ? '−' : a}x²${b ? (b > 0 ? ' + ' + b : ' − ' + (-b)) + 'x' : ''}${c ? (c > 0 ? ' + ' + c : ' − ' + (-c)) : ''}</text>
            </svg>
          </div>
        </div>`;
    }
  },
  'mat-5': {
    title: 'Laboratório: Triângulo Retângulo (sen, cos, tan)',
    init: { ang: 35, hip: 10 },
    render(st) {
      const { ang, hip } = st;
      const rad = ang * Math.PI / 180;
      const sin = Math.sin(rad), cos = Math.cos(rad), tan = Math.tan(rad);
      const op = hip * sin, adj = hip * cos;
      const maxW = 240, maxH = 140;
      const k = Math.min(maxW / Math.max(adj, 0.1), maxH / Math.max(op, 0.1));
      const xA = 46, yA = 172, xB = xA + adj * k, yB = yA, xC = xB, yC = yA - op * k;
      return `
        <div class="lab-grid">
          <div class="lab-ctrl">
            <label><span>Ângulo α <b>${ang}°</b></span><input type="range" data-lk="ang" min="15" max="75" step="5" value="${ang}"></label>
            <label><span>Hipotenusa (h) <b>${hip} cm</b></span><input type="range" data-lk="hip" min="4" max="20" step="1" value="${hip}"></label>
            <div class="lab-stats">
              <div class="lab-stat"><b>${nf(sin, 3)}</b><span>sen ${ang}°</span></div>
              <div class="lab-stat"><b>${nf(cos, 3)}</b><span>cos ${ang}°</span></div>
              <div class="lab-stat"><b>${nf(tan, 3)}</b><span>tan ${ang}°</span></div>
            </div>
          </div>
          <div class="lab-svg-wrap">
            <svg viewBox="0 0 360 205" role="img" aria-label="Triângulo retângulo interativo">
              <polygon points="${xA},${yA} ${xB.toFixed(1)},${yB} ${xC.toFixed(1)},${yC.toFixed(1)}" fill="color-mix(in srgb,#2f45ff 12%,var(--panel))" stroke="#2f45ff" stroke-width="3" stroke-linejoin="round"/>
              <rect x="${(xB - 12).toFixed(1)}" y="${yB - 12}" width="12" height="12" fill="none" stroke="var(--ink)" stroke-width="1.5"/>
              <text x="${((xA + xB) / 2).toFixed(1)}" y="${yA + 18}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ok)">Adj: ${nf(adj, 1)} cm</text>
              <text x="${(xB + 8).toFixed(1)}" y="${((yB + yC) / 2).toFixed(1)}" font-size="13" font-weight="700" fill="#e8590c">Op: ${nf(op, 1)} cm</text>
              <text x="${((xA + xC) / 2 - 20).toFixed(1)}" y="${((yA + yC) / 2 - 8).toFixed(1)}" font-size="13" font-weight="800" fill="var(--blue)">h = ${hip} cm</text>
              <text x="${xA + 22}" y="${yA - 8}" font-size="13" font-weight="800" fill="var(--ink)">${ang}°</text>
            </svg>
          </div>
        </div>`;
    }
  },
  'mat-0': {
    title: 'Laboratório: Reta Real & Intervalos (A ∩ B e A ∪ B)',
    init: { a: -2, b: 4, c: 1, d: 6 },
    render(st) {
      const a = Math.min(st.a, st.b - 1), b = Math.max(st.b, a + 1);
      const c = Math.min(st.c, st.d - 1), d = Math.max(st.d, c + 1);
      const interLo = Math.max(a, c), interHi = Math.min(b, d);
      const hasInter = interLo < interHi;
      const interTxt = hasInter ? `]${sg(interLo)}, ${sg(interHi)}[` : (interLo === interHi ? `{${sg(interLo)}}` : '∅ (vazio)');
      const disjoint = b < c || d < a;
      const unionTxt = disjoint ? `[${sg(a)}, ${sg(b)}[ ∪ ]${sg(c)}, ${sg(d)}]` : `[${sg(Math.min(a, c))}, ${sg(Math.max(b, d))}]`;
      const toX = v => 34 + ((v + 8) / 16) * 312;
      const ticks = [-8, -6, -4, -2, 0, 2, 4, 6, 8];
      return `
        <div class="lab-grid">
          <div class="lab-ctrl">
            <label><span>Intervalo A = [${sg(a)}, ${sg(b)}[</span>
              <span style="gap:6px"><input type="range" data-lk="a" min="-7" max="5" step="1" value="${a}" aria-label="Início de A"><input type="range" data-lk="b" min="-5" max="7" step="1" value="${b}" aria-label="Fim de A"></span>
            </label>
            <label><span>Intervalo B = ]${sg(c)}, ${sg(d)}]</span>
              <span style="gap:6px"><input type="range" data-lk="c" min="-7" max="5" step="1" value="${c}" aria-label="Início de B"><input type="range" data-lk="d" min="-5" max="7" step="1" value="${d}" aria-label="Fim de B"></span>
            </label>
            <div class="lab-stats">
              <div class="lab-stat"><b>${interTxt}</b><span>Interseção (A ∩ B)</span></div>
              <div class="lab-stat"><b>${unionTxt}</b><span>Reunião (A ∪ B)</span></div>
            </div>
          </div>
          <div class="lab-svg-wrap">
            <svg viewBox="0 0 380 185" role="img" aria-label="Reta real interativa com intervalos A e B">
              <!-- Eixo real -->
              <line x1="20" y1="138" x2="360" y2="138" stroke="var(--ink)" stroke-width="2"/>
              ${ticks.map(v => `<line x1="${toX(v).toFixed(1)}" y1="133" x2="${toX(v).toFixed(1)}" y2="143" stroke="var(--ink)" stroke-width="1.5"/><text x="${toX(v).toFixed(1)}" y="160" text-anchor="middle" font-size="11.5" fill="var(--soft)">${sg(v)}</text>`).join('')}
              <!-- Interseção sombreada -->
              ${hasInter ? `<rect x="${toX(interLo).toFixed(1)}" y="34" width="${(toX(interHi) - toX(interLo)).toFixed(1)}" height="104" fill="#c8f560" opacity="0.45"/>` : ''}
              <!-- Intervalo A (azul) -->
              <line x1="${toX(a).toFixed(1)}" y1="54" x2="${toX(b).toFixed(1)}" y2="54" stroke="#2f45ff" stroke-width="5"/>
              <circle cx="${toX(a).toFixed(1)}" cy="54" r="6" fill="#2f45ff"/>
              <circle cx="${toX(b).toFixed(1)}" cy="54" r="6" fill="var(--panel)" stroke="#2f45ff" stroke-width="3"/>
              <text x="${toX(a).toFixed(1)}" y="40" font-size="12" font-weight="800" fill="#2f45ff">A</text>
              <!-- Intervalo B (laranja) -->
              <line x1="${toX(c).toFixed(1)}" y1="96" x2="${toX(d).toFixed(1)}" y2="96" stroke="#e8590c" stroke-width="5"/>
              <circle cx="${toX(c).toFixed(1)}" cy="96" r="6" fill="var(--panel)" stroke="#e8590c" stroke-width="3"/>
              <circle cx="${toX(d).toFixed(1)}" cy="96" r="6" fill="#e8590c"/>
              <text x="${toX(d).toFixed(1) - 10}" y="82" font-size="12" font-weight="800" fill="#e8590c">B</text>
              <text x="20" y="20" font-size="11.5" fill="var(--soft)">● fechado (incluído) · ○ aberto (excluído) · verde = A ∩ B</text>
            </svg>
          </div>
        </div>`;
    }
  },
  'fq-7': {
    title: 'Laboratório: Construtor de Átomos (Z, A e Iões)',
    init: { z: 6, n: 6, e: 6 },
    render(st) {
      const EL = [
        ['', ''], ['H', 'Hidrogénio'], ['He', 'Hélio'], ['Li', 'Lítio'], ['Be', 'Berílio'],
        ['B', 'Boro'], ['C', 'Carbono'], ['N', 'Azoto'], ['O', 'Oxigénio'], ['F', 'Flúor'],
        ['Ne', 'Néon'], ['Na', 'Sódio'], ['Mg', 'Magnésio'], ['Al', 'Alumínio'], ['Si', 'Silício'],
        ['P', 'Fósforo'], ['S', 'Enxofre'], ['Cl', 'Cloro'], ['Ar', 'Árgon']
      ];
      const z = Math.max(1, Math.min(18, Math.round(st.z)));
      const n = Math.max(0, Math.min(22, Math.round(st.n)));
      const e = Math.max(0, Math.min(18, Math.round(st.e)));
      const A = z + n;
      const charge = z - e;
      const tipo = charge === 0 ? 'Átomo neutro' : charge > 0 ? `Catião (${charge === 1 ? '+' : charge + '+'})` : `Anião (${charge === -1 ? '−' : (-charge) + '−'})`;
      const s1 = Math.min(2, e), s2 = Math.min(8, Math.max(0, e - 2)), s3 = Math.max(0, e - 10);
      const conf = [s1, s2, s3].filter((v, idx) => idx === 0 || v > 0).join(' - ') || '0';
      const drawShell = (cnt, r) => Array.from({ length: cnt }, (_, i) => {
        const ang = (2 * Math.PI * i) / cnt - Math.PI / 2;
        return `<circle cx="${(140 + r * Math.cos(ang)).toFixed(1)}" cy="${(105 + r * Math.sin(ang)).toFixed(1)}" r="5" fill="#2f45ff" stroke="var(--panel)" stroke-width="1.5"/>`;
      }).join('');
      return `
        <div class="lab-grid">
          <div class="lab-ctrl">
            <label><span>Protões (Z) <b>${z} (${EL[z][0]} · ${EL[z][1]})</b></span><input type="range" data-lk="z" min="1" max="18" step="1" value="${z}"></label>
            <label><span>Neutrões (N) <b>${n}</b></span><input type="range" data-lk="n" min="0" max="22" step="1" value="${n}"></label>
            <label><span>Eletrões (e⁻) <b>${e}</b></span><input type="range" data-lk="e" min="0" max="18" step="1" value="${e}"></label>
            <div class="lab-stats">
              <div class="lab-stat"><b>A = ${A}</b><span>N.º de massa (Z+N)</span></div>
              <div class="lab-stat"><b>${conf}</b><span>Distribuição e⁻</span></div>
              <div class="lab-stat"><b>${tipo}</b><span>Carga elétrica</span></div>
            </div>
          </div>
          <div class="lab-svg-wrap">
            <svg viewBox="0 0 280 210" role="img" aria-label="Modelo atómico interativo de Bohr">
              <circle cx="140" cy="105" r="34" fill="none" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 3"/>
              ${s2 > 0 || s3 > 0 ? '<circle cx="140" cy="105" r="60" fill="none" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 3"/>' : ''}
              ${s3 > 0 ? '<circle cx="140" cy="105" r="86" fill="none" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 3"/>' : ''}
              <circle cx="140" cy="105" r="19" fill="#e8590c" stroke="var(--edge)" stroke-width="2"/>
              <text x="140" y="110" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${EL[z][0]}</text>
              ${drawShell(s1, 34)}${drawShell(s2, 60)}${drawShell(s3, 86)}
              <text x="12" y="24" font-size="13" font-weight="800" fill="var(--ink)">${A}</text>
              <text x="12" y="40" font-size="13" font-weight="800" fill="var(--blue)">${z}</text>
              <text x="32" y="34" font-size="22" font-weight="800" fill="var(--ink)">${EL[z][0]}</text>
              ${charge !== 0 ? `<text x="58" y="22" font-size="12" font-weight="800" fill="#d62828">${charge > 0 ? (charge === 1 ? '+' : charge + '+') : (charge === -1 ? '−' : (-charge) + '−')}</text>` : ''}
            </svg>
          </div>
        </div>`;
    }
  }
};
LABS['mat-1'] = LABS['mat-0'];
LABS['mat-4'] = LABS['mat-2'];
const labState = {};
function labHtml(key) {
  const lab = LABS[key];
  if (!lab) return '';
  if (!labState[key]) labState[key] = Object.assign({}, lab.init);
  return `<div class="lab-box" data-lab="${key}"><div class="lab-head"><b>🧪 ${esc(lab.title)}</b><span class="lab-badge">Interativo</span></div><div class="lab-inner">${lab.render(labState[key])}</div></div>`;
}
