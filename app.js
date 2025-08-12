
// ===== Configuración del test (puedes adaptar a otros instrumentos) =====
const TEST = {
  title: "Mini-Mental State Examination (MMSE)",
  sections: [
    { title: "Orientación - Tiempo (5)", items: [
      "¿En qué año estamos?", "¿En qué estación?", "¿En qué mes?",
      "¿Qué día del mes?", "¿Qué día de la semana?"
    ]},
    { title: "Orientación - Lugar (5)", items: [
      "¿En qué país estamos?", "¿En qué región/ciudad?",
      "¿En qué comuna o barrio?", "¿En qué lugar (clínica/casa)?", "¿En qué piso/sala?"
    ]},
    { title: "Registro (3)", items: [
      "Registro: palabra 1", "Registro: palabra 2", "Registro: palabra 3"
    ]},
    { title: "Atención y cálculo (5)", items: [
      "Restar 7s desde 100 — acierto 1", "Acierto 2", "Acierto 3", "Acierto 4", "Acierto 5"
    ]},
    { title: "Recuerdo (3)", items: [
      "Recuerdo palabra 1", "Recuerdo palabra 2", "Recuerdo palabra 3"
    ]},
    { title: "Lenguaje y construcción (9)", items: [
      "Nombrar objeto 1", "Nombrar objeto 2", "Repetir una frase",
      "Órdenes (3 pasos) — paso 1", "Órdenes — paso 2", "Órdenes — paso 3",
      "Leer y obedecer 'Cierra los ojos'",
      "Escribir una frase con sentido",
      "Copiar figura (dos pentágonos)"
    ]}
  ],
  thresholds: { normal: 30, border: 24, moderate: 18, severe: 0 }
};

// ===== Estado =====
let answers = []; // 1/0 por ítem
let flat = [];    // lista aplanada de {sec, idx, text}
let cursor = 0;   // pregunta actual
const view = document.getElementById('view');

function flatten(){
  flat = [];
  TEST.sections.forEach((s,si)=> s.items.forEach((q,qi)=> flat.push({sec:si, idx:qi, text:q})));
  answers = Array(flat.length).fill(null);
}

function totalScore(){ return answers.reduce((a,v)=> a + (v?1:0), 0); }
function maxScore(){ return flat.length; }
function progress(){ return (answers.filter(v=> v!==null).length) / maxScore(); }

function badgeFor(score){
  const {border, moderate} = TEST.thresholds;
  if(score >= border) return {txt:"Normal / Dentro de rango configurado", cls:"ok"};
  if(score >= moderate) return {txt:"Límite / Observación", cls:"warn"};
  return {txt:"Bajo / Derivar o ampliar estudio", cls:"bad"};
}

// ===== Vistas =====
function showHome(){
  view.innerHTML = `
    <div class="section center">
      <div class="big"> ${TEST.title} — Flujo guiado </div>
      <div class="flex" style="justify-content:center">
        <span class="badge">Registro rápido y cálculo automático</span>
        <span class="badge">Uso profesional</span>
      </div>
      <div class="grid2">
        <div class="section">
          <h3>¿Cómo funciona?</h3>
          <ol>
            <li>Presiona <b>Iniciar test</b>.</li>
            <li>Responde cada ítem (botón o teclado: <span class="kbd">1</span>/<span class="kbd">0</span>).</li>
            <li>Avanza con <span class="kbd">Enter</span> o <span class="kbd">→</span>. Retrocede con <span class="kbd">←</span>.</li>
            <li>Al terminar, verás el puntaje total, categoría e impresión para PDF.</li>
          </ol>
        </div>
        <div class="section">
          <h3>Configuración de interpretación</h3>
          <div class="flex">
            <label>Normal máx→ <input id="thr-normal" type="number" min="0" max="30" value="${TEST.thresholds.normal}"></label>
            <label>Límite ≥ <input id="thr-border" type="number" min="0" max="30" value="${TEST.thresholds.border}"></label>
            <label>Moderado ≥ <input id="thr-moderate" type="number" min="0" max="30" value="${TEST.thresholds.moderate}"></label>
            <label>Severo ≥ <input id="thr-severe" type="number" min="0" max="30" value="${TEST.thresholds.severe}"></label>
          </div>
          <div class="flex" style="margin-top:6px">
            <span class="badge ok">Normal</span>
            <span class="badge warn">Límite</span>
            <span class="badge bad">Bajo</span>
          </div>
        </div>
      </div>
      <div class="flex">
        <button id="btn-start">Iniciar test</button>
      </div>
      <div class="flex" style="color:#aaa;font-size:12px;max-width:700px;text-align:center">
        Este recurso es educativo y para uso del profesional. No almacena datos en servidor ni reemplaza la evaluación clínica completa.
      </div>
    </div>`;

  ['thr-normal','thr-border','thr-moderate','thr-severe'].forEach(id=>{
    const el = document.getElementById(id);
    el && el.addEventListener('input',()=>{
      TEST.thresholds.normal = parseInt(document.getElementById('thr-normal').value || '30');
      TEST.thresholds.border = parseInt(document.getElementById('thr-border').value || '24');
      TEST.thresholds.moderate = parseInt(document.getElementById('thr-moderate').value || '18');
      TEST.thresholds.severe = parseInt(document.getElementById('thr-severe').value || '0');
    });
  });

  document.getElementById('btn-start').onclick = ()=> { cursor = 0; showQA(); };
}

function showQA(){
  const q = flat[cursor];
  const answered = answers[cursor];
  const secTitle = TEST.sections[q.sec].title;
  const pct = Math.round(progress()*100);
  const score = totalScore();
  const badge = badgeFor(score);
  view.innerHTML = `
    <div class="section">
      <div class="flex" style="justify-content:space-between;align-items:center">
        <div class="flex">
          <div class="badge">${secTitle}</div>
          <div class="badge">Ítem ${cursor+1} de ${maxScore()}</div>
        </div>
        <div class="flex">
          <div class="badge ${badge.cls}" title="Categoría provisional según respuestas actuales">
            ${score} / ${maxScore()} — ${badge.txt}
          </div>
        </div>
      </div>
      <div class="progress" style="margin:10px 0 14px 0"><div class="fill" style="width:${pct}%"></div></div>
      <div class="qa">
        <div class="q">${q.text}</div>
        <div class="flex">
          <button id="btn-correct">✔ Correcto (1)</button>
          <button id="btn-wrong">✖ Incorrecto (0)</button>
          <span class="badge" id="ans-badge">${answered===null?'—':answered}</span>
        </div>
        <hr class="sep">
        <div class="flex" style="justify-content:space-between">
          <div class="flex">
            <button id="btn-prev">← Anterior</button>
            <button id="btn-next">Siguiente →</button>
          </div>
          <div class="flex">
            <button id="btn-finish">Finalizar test</button>
          </div>
        </div>
      </div>
    </div>`;

  document.getElementById('btn-correct').onclick = ()=> { answers[cursor] = 1; showQA(); setTimeout(next, 60); };
  document.getElementById('btn-wrong').onclick   = ()=> { answers[cursor] = 0; showQA(); setTimeout(next, 60); };
  document.getElementById('btn-prev').onclick    = prev;
  document.getElementById('btn-next').onclick    = next;
  document.getElementById('btn-finish').onclick  = showResults;
}

function showResults(){
  const score = totalScore();
  const max = maxScore();
  const {txt, cls} = badgeFor(score);

  // Resumen por sección
  const secRows = TEST.sections.map((s,si)=>{
    const from = TEST.sections.slice(0,si).reduce((a,x)=> a + x.items.length, 0);
    const to = from + s.items.length;
    const sc = answers.slice(from, to).reduce((a,v)=> a + (v?1:0), 0);
    return `<tr><td>${s.title}</td><td>${sc} / ${s.items.length}</td></tr>`;
  }).join("");

  view.innerHTML = `
    <div class="section">
      <h3>Resultados</h3>
      <div class="grid2">
        <div class="section">
          <div style="font-size:28px;font-weight:700;">${score} / ${max}</div>
          <div class="badge ${cls}" style="margin-top:6px">${txt}</div>
          <div style="margin-top:10px;color:#aaa;font-size:12px">
            Configuración actual — Límite ≥ ${TEST.thresholds.border} · Moderado ≥ ${TEST.thresholds.moderate}
          </div>
          <div class="flex" style="margin-top:12px">
            <button id="btn-review2">Revisar respuestas</button>
            <button id="btn-print2">Imprimir/Guardar PDF</button>
            <button id="btn-export2">Exportar JSON</button>
          </div>
        </div>
        <div class="section">
          <h3>Detalle por sección</h3>
          <table style="width:100%;border-collapse:collapse">
            <thead><tr><th style="text-align:left;padding:6px;border-bottom:1px solid #2a2a2a">Sección</th><th style="text-align:left;padding:6px;border-bottom:1px solid #2a2a2a">Puntaje</th></tr></thead>
            <tbody>
              ${secRows}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;

  document.getElementById('btn-print2').onclick = ()=> window.print();
  document.getElementById('btn-export2').onclick = exportJSON;
  document.getElementById('btn-review2').onclick = showReview;
}

function showReview(){
  // listado editable
  const rows = flat.map((q,i)=>{
    const v = answers[i];
    const tag = v===null?'—':v;
    return `<tr>
      <td>${i+1}</td>
      <td>${TEST.sections[q.sec].title}</td>
      <td>${q.text}</td>
      <td><button data-i="${i}" data-v="1">1</button> <button data-i="${i}" data-v="0">0</button></td>
      <td><span class="badge">${tag}</span></td>
    </tr>`;
  }).join("");

  view.innerHTML = `
    <div class="section">
      <h3>Revisión y edición rápida</h3>
      <div style="overflow:auto">
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <thead>
            <tr>
              <th style="text-align:left;padding:6px;border-bottom:1px solid #2a2a2a">#</th>
              <th style="text-align:left;padding:6px;border-bottom:1px solid #2a2a2a">Sección</th>
              <th style="text-align:left;padding:6px;border-bottom:1px solid #2a2a2a">Ítem</th>
              <th style="text-align:left;padding:6px;border-bottom:1px solid #2a2a2a">Marcar</th>
              <th style="text-align:left;padding:6px;border-bottom:1px solid #2a2a2a">Actual</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="flex" style="margin-top:10px">
        <button id="btn-back-qa">Volver al test</button>
        <button id="btn-finish2">Finalizar</button>
      </div>
    </div>`;

  view.querySelectorAll("button[data-i]").forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const i = parseInt(e.target.getAttribute('data-i')); const v = parseInt(e.target.getAttribute('data-v'));
      answers[i] = v; showReview();
    });
  });
  document.getElementById('btn-back-qa').onclick = ()=> showQA();
  document.getElementById('btn-finish2').onclick = showResults;
}

// ===== Navegación/acciones =====
function prev(){ cursor = Math.max(0, cursor-1); showQA(); }
function next(){ cursor = Math.min(maxScore()-1, cursor+1); showQA(); }

// Toolbar
document.getElementById('btn-home').onclick = showHome;
document.getElementById('btn-review').onclick = showReview;
document.getElementById('btn-print').onclick = ()=> window.print();
document.getElementById('btn-export').onclick = exportJSON;

// Export
function exportJSON(){
  const payload = {
    instrument: TEST.title,
    patient: document.getElementById('patient').value || null,
    date: new Date().toISOString(),
    max: maxScore(),
    scores: answers.map(v=> v===null?0:v),
    thresholds: TEST.thresholds
  };
  const blob = new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const name = `mmsepro_guided_${(payload.patient||'paciente').replace(/\s+/g,'_')}_${new Date().toISOString().slice(0,10)}.json`;
  a.download = name;
  a.click();
}

// Teclado
document.addEventListener('keydown',(e)=>{
  if(['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return;
  if(!flat.length) return;
  if(e.key==='1'){ answers[cursor]=1; next(); }
  if(e.key==='0'){ answers[cursor]=0; next(); }
  if(e.key==='ArrowRight' || e.key==='Enter'){ next(); }
  if(e.key==='ArrowLeft'){ prev(); }
});

// Init
document.getElementById('year').textContent = new Date().getFullYear();
flatten();
showHome();
