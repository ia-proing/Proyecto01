/* Página Herramientas: 8 herramientas interactivas (autodiagnóstico, calculadora,
   clasificador de datos, matriz de riesgo, árbol de decisión, antes y después,
   constructor de prompt RCCF y checklist de verificación).
   Todo corre en el navegador; no se envía ni guarda información. */
(function () {
  'use strict';
  var WA = 'https://wa.me/56987642331?text=';

  // ---------- Autodiagnóstico ----------
  var preguntas = [
    ['¿Tu equipo usa hoy alguna herramienta de IA (ChatGPT, Copilot, Claude) en el trabajo?',
      ['No, nadie', 'Algunos, por su cuenta', 'Sí, con reglas definidas']],
    ['¿Tienen identificadas las tareas que más tiempo consumen?',
      ['No', 'Más o menos', 'Sí, y sabemos cuánto tiempo toman']],
    ['¿Sus procesos están documentados (procedimientos, plantillas, formatos)?',
      ['Casi nada', 'Parcialmente', 'Sí, la mayoría']],
    ['¿Existen reglas sobre qué información se puede ingresar a una IA?',
      ['No', 'Informales', 'Sí, escritas y conocidas']],
    ['¿Alguien del equipo recibió formación práctica en IA?',
      ['Nadie', 'Una o dos personas', 'Buena parte del equipo']],
    ['¿Han automatizado alguna tarea (con o sin IA) y medido el resultado?',
      ['Nunca', 'Sí, pero sin medir', 'Sí, y medimos el ahorro']]
  ];
  var niveles = [
    { max: 3, nombre: 'Nivel 1 · Exploración',
      texto: 'La IA todavía no es parte del trabajo. El primer paso no es comprar herramientas: es formar al equipo y definir reglas básicas de uso seguro.' },
    { max: 6, nombre: 'Nivel 2 · Uso individual',
      texto: 'Hay uso, pero disperso y sin reglas. Es el momento de ordenar: acordar qué datos se pueden usar y elegir 2 o 3 tareas repetitivas para estandarizar.' },
    { max: 9, nombre: 'Nivel 3 · Uso ordenado',
      texto: 'Tienen bases. Un diagnóstico de procesos permite priorizar qué automatizar primero y medir el ahorro de tiempo real.' },
    { max: 12, nombre: 'Nivel 4 · Listos para automatizar',
      texto: 'Su equipo está preparado para implementar automatizaciones o agentes a medida sobre procesos concretos, con indicadores de ahorro.' }
  ];

  var form = document.getElementById('diag-form');
  if (form) {
    preguntas.forEach(function (p, i) {
      var fs = document.createElement('fieldset');
      var html = '<legend class="text-sm font-medium text-[#F5F7FB] mb-2">' + (i + 1) + '. ' + p[0] + '</legend><div class="flex flex-wrap gap-2">';
      p[1].forEach(function (op, v) {
        html += '<label class="cursor-pointer"><input type="radio" name="q' + i + '" value="' + v + '" class="peer sr-only">' +
          '<span class="inline-block px-3 py-1.5 rounded-full text-xs border border-white/15 text-[#94A3B8] peer-checked:border-[#35C6BC] peer-checked:text-[#0B1220] peer-checked:bg-[#35C6BC] hover:border-white/40 transition">' + op + '</span></label>';
      });
      fs.innerHTML = html + '</div>';
      form.appendChild(fs);
    });
    form.addEventListener('change', function () {
      var total = 0, resp = 0;
      preguntas.forEach(function (_, i) {
        var r = form.querySelector('input[name="q' + i + '"]:checked');
        if (r) { resp++; total += +r.value; }
      });
      if (resp < preguntas.length) return;
      var n = niveles.filter(function (x) { return total <= x.max; })[0];
      document.getElementById('diag-result').classList.remove('hidden');
      document.getElementById('diag-level').textContent = n.nombre;
      document.getElementById('diag-text').textContent = n.texto;
      document.getElementById('diag-bar').style.width = Math.max(8, total / 12 * 100) + '%';
      document.getElementById('diag-cta').href = WA + encodeURIComponent(
        'Hola Claudio, hice el autodiagnóstico de IA en tu sitio y quedé en ' + n.nombre + ' (' + total + '/12). Me gustaría conversar.');
    });
  }

  // ---------- Calculadora ----------
  var $ = function (id) { return document.getElementById(id); };
  if ($('c-personas')) {
    var clp = function (n) { return '$' + Math.round(n).toLocaleString('es-CL'); };
    var calc = function () {
      var p = +$('c-personas').value, h = +$('c-horas').value, c = +$('c-costo').value, pct = +$('c-pct').value;
      $('o-personas').textContent = p; $('o-horas').textContent = h;
      $('o-costo').textContent = clp(c); $('o-pct').textContent = pct + ' %';
      var horas = p * h * 4.3 * pct / 100;
      $('r-horas').textContent = Math.round(horas).toLocaleString('es-CL');
      $('r-clp').textContent = clp(horas * c);
      $('calc-cta').href = WA + encodeURIComponent(
        'Hola Claudio, según la calculadora de tu sitio mi equipo podría recuperar ~' + Math.round(horas) + ' horas al mes. Me gustaría confirmarlo con un diagnóstico.');
    };
    ['c-personas', 'c-horas', 'c-costo', 'c-pct'].forEach(function (id) { $(id).addEventListener('input', calc); });
    calc();
  }

  // Utilidad: escapa texto antes de insertarlo como HTML
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- 3. Clasificador de datos ----------
  var CLS = { pub: ['Público', 'emerald'], int: ['Interno', 'amber'], conf: ['Confidencial', 'rose'] };
  var datos = [
    ['Catálogo técnico público de un fabricante de motores', 'pub', 'Ya está publicado por el fabricante: puedes usarlo en cualquier herramienta.'],
    ['Resumen de una norma técnica de acceso público', 'pub', 'Información pública. Igual verifica que la versión citada esté vigente.'],
    ['Procedimiento interno de tu empresa, sin datos de clientes', 'int', 'Es conocimiento de tu empresa: úsalo solo en la IA corporativa aprobada.'],
    ['Plantilla vacía de informe semanal', 'int', 'No tiene datos sensibles, pero es formato propio de tu empresa: herramienta corporativa.'],
    ['Oferta económica de un proveedor, con precios', 'conf', 'Precios y condiciones comerciales: no se ingresan a ninguna IA externa.'],
    ['Planos o cuadro de cargas de la planta de un cliente', 'conf', 'Es información del cliente. Sin autorización expresa, no se ingresa.'],
    ['Correo con RUT y datos personales de un trabajador', 'conf', 'Datos personales: nunca. Si necesitas ayuda con el texto, reemplaza los datos por marcadores.'],
    ['Borrador de especificación con el nombre del cliente y del proyecto', 'conf', 'Anonimiza primero: reemplaza nombres por [CLIENTE] y [PROYECTO] y recién ahí trabaja con la IA.']
  ];
  var clsList = document.getElementById('cls-list');
  if (clsList) {
    var aciertos = {};
    datos.forEach(function (d, i) {
      var row = document.createElement('div');
      row.className = 'p-4 rounded-xl bg-white/5 border border-white/10';
      var btns = Object.keys(CLS).map(function (k) {
        return '<button type="button" data-i="' + i + '" data-k="' + k + '" class="cls-btn px-3 py-1.5 rounded-full text-xs font-semibold border border-white/15 text-[#94A3B8] hover:border-white/40 transition">' + CLS[k][0] + '</button>';
      }).join('');
      row.innerHTML = '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div class="text-sm text-[#F5F7FB] font-medium">' + esc(d[0]) + '</div><div class="flex gap-2 flex-wrap shrink-0">' + btns + '</div></div><div class="cls-fb hidden mt-3 text-xs leading-relaxed"></div>';
      clsList.appendChild(row);
    });
    clsList.addEventListener('click', function (e) {
      var b = e.target.closest('.cls-btn'); if (!b) return;
      var i = +b.dataset.i, k = b.dataset.k, d = datos[i], row = b.closest('div.p-4');
      row.querySelectorAll('.cls-btn').forEach(function (x) { x.className = 'cls-btn px-3 py-1.5 rounded-full text-xs font-semibold border border-white/15 text-[#94A3B8] hover:border-white/40 transition'; });
      var c = CLS[d[1]][1];
      b.className = 'cls-btn px-3 py-1.5 rounded-full text-xs font-semibold border border-' + CLS[k][1] + '-400 text-' + CLS[k][1] + '-300 bg-' + CLS[k][1] + '-400/10';
      var ok = k === d[1]; aciertos[i] = ok;
      var fb = row.querySelector('.cls-fb'); fb.classList.remove('hidden');
      fb.innerHTML = '<span class="font-semibold text-' + c + '-300">' + (ok ? '✓ Correcto: ' : 'Recomendación: ') + CLS[d[1]][0] + '.</span> <span class="text-[#94A3B8]">' + esc(d[2]) + '</span>';
      var n = Object.keys(aciertos).length, a = Object.keys(aciertos).filter(function (x) { return aciertos[x]; }).length;
      document.getElementById('cls-score').textContent = a + ' de ' + n + ' coinciden con la recomendación' + (n === datos.length ? ' · ¡Listo!' : '');
    });
  }

  // ---------- 4. Matriz de riesgo ----------
  var riesgos = [
    { id: 'alu', n: 'Respuesta inventada', p: 4, i: 4, m: 'La IA completa vacíos con datos que suenan correctos. Mitigación: pide que indique la fuente de cada dato y que escriba «sin información» cuando no sepa.' },
    { id: 'norma', n: 'Norma derogada o mal citada', p: 3, i: 4, m: 'Puede citar versiones antiguas o artículos inexistentes. Mitigación: verifica siempre la norma vigente en la fuente oficial antes de incluirla.' },
    { id: 'datos', n: 'Fuga de datos confidenciales', p: 3, i: 5, m: 'Ocurre al pegar información de clientes en herramientas no aprobadas. Mitigación: clasifica el dato antes (herramienta 3) y anonimiza.' },
    { id: 'confianza', n: 'Exceso de confianza', p: 4, i: 5, m: 'La respuesta suena tan bien que no se cuestiona. Mitigación: la IA es el redactor, tú el aprobador; usa el checklist (herramienta 8).' },
    { id: 'calculo', n: 'Cálculos o valores erróneos', p: 3, i: 4, m: 'Fórmulas y valores numéricos pueden venir mal. Mitigación: recalcula los valores críticos en planilla o con criterio de ingeniería.' },
    { id: 'razon', n: 'Te da la razón en todo', p: 4, i: 3, m: 'Algunos modelos tienden a complacer. Mitigación: agrega la restricción «sé objetivo y cuestióname si ves errores».' }
  ];
  var rmGrid = document.getElementById('rm-grid');
  if (rmGrid) {
    var sel = null;
    var nivel = function (p, i) { var v = p * i; return v >= 15 ? ['Alto', 'bg-rose-500/30 border-rose-400/40'] : v >= 8 ? ['Medio', 'bg-amber-400/20 border-amber-400/30'] : ['Bajo', 'bg-emerald-400/15 border-emerald-400/25']; };
    var drawRM = function () {
      var h = '';
      for (var p = 5; p >= 1; p--) for (var i = 1; i <= 5; i++) {
        var here = riesgos.filter(function (r) { return r.p === p && r.i === i; });
        h += '<button type="button" data-p="' + p + '" data-i="' + i + '" class="rm-cell aspect-square rounded-md border ' + nivel(p, i)[1] + ' p-1 flex flex-wrap content-start gap-1" aria-label="Probabilidad ' + p + ', impacto ' + i + '">' +
          here.map(function (r) { return '<span class="w-3 h-3 rounded-full ' + (sel === r.id ? 'bg-white ring-2 ring-[#35C6BC]' : 'bg-[#F5F7FB]') + '" title="' + esc(r.n) + '"></span>'; }).join('') + '</button>';
      }
      rmGrid.innerHTML = h;
      document.getElementById('rm-list').innerHTML = riesgos.map(function (r) {
        return '<button type="button" data-r="' + r.id + '" class="rm-chip px-3 py-1.5 rounded-full text-xs font-semibold border ' + (sel === r.id ? 'border-[#35C6BC] bg-[#35C6BC] text-[#0B1220]' : 'border-white/15 text-[#94A3B8] hover:border-white/40') + '">' + esc(r.n) + '</button>';
      }).join('');
      if (sel) {
        var r = riesgos.filter(function (x) { return x.id === sel; })[0], nv = nivel(r.p, r.i)[0];
        document.getElementById('rm-detail').innerHTML = '<div class="text-[#F5F7FB] font-bold text-base mb-1">' + esc(r.n) + '</div><div class="text-xs text-[#35C6BC] mb-3">Probabilidad ' + r.p + ' × Impacto ' + r.i + ' = riesgo ' + nv.toLowerCase() + '</div><p>' + esc(r.m) + '</p><p class="text-xs text-[#64748B] mt-3">Toca otra celda de la matriz para moverlo según la realidad de tu equipo.</p>';
      }
    };
    document.getElementById('rm-list').addEventListener('click', function (e) { var b = e.target.closest('.rm-chip'); if (b) { sel = b.dataset.r; drawRM(); } });
    rmGrid.addEventListener('click', function (e) {
      var c = e.target.closest('.rm-cell'); if (!c) return;
      if (!sel) { var first = riesgos.filter(function (r) { return r.p === +c.dataset.p && r.i === +c.dataset.i; })[0]; if (first) sel = first.id; drawRM(); return; }
      var r = riesgos.filter(function (x) { return x.id === sel; })[0]; r.p = +c.dataset.p; r.i = +c.dataset.i; drawRM();
    });
    drawRM();
  }

  // ---------- 5. Árbol de decisión ----------
  var arbol = {
    q1: { q: '¿La tarea se repite al menos una vez por semana?', si: 'q2', no: 'r_no' },
    q2: { q: '¿Sigue siempre los mismos pasos y reglas fijas, sin tener que interpretar texto?', si: 'r_trad', no: 'q3' },
    q3: { q: '¿Implica leer, redactar, resumir o revisar textos o documentos?', si: 'q4', no: 'r_std' },
    q4: { q: '¿Usa datos confidenciales del cliente o de personas?', si: 'r_conf', no: 'q5' },
    q5: { q: '¿Una persona revisa el resultado antes de usarlo o enviarlo?', si: 'r_ia', no: 'r_ctrl' },
    r_no: { r: 'Todavía no conviene automatizarla', t: 'Si se repite poco, el esfuerzo no se recupera. Hazla bien una vez y deja una plantilla o un prompt guardado.', c: 'slate' },
    r_trad: { r: 'Automatización tradicional', t: 'Macros, fórmulas, Power Automate o un script. Es más barata, predecible y no necesita IA.', c: 'sky' },
    r_std: { r: 'Primero estandariza el proceso', t: 'Si no hay texto que interpretar ni reglas claras, el problema es de proceso. Documéntalo y vuelve a evaluar.', c: 'slate' },
    r_conf: { r: 'IA solo en entorno aprobado y con datos anonimizados', t: 'Usa la herramienta corporativa autorizada y reemplaza nombres y datos sensibles por marcadores antes de trabajar.', c: 'amber' },
    r_ia: { r: 'Automatización con IA, con revisión humana', t: 'Buena candidata: borradores, resúmenes, revisión de documentos o respuestas tipo. Usa el método RCCF y el checklist.', c: 'emerald' },
    r_ctrl: { r: 'IA sí, pero agrega un control', t: 'Antes de automatizar, define quién revisa el resultado. Sin revisión, el riesgo de error llega directo al cliente.', c: 'amber' }
  };
  var dtBox = document.getElementById('dt-box');
  if (dtBox) {
    var camino = [];
    var showDT = function (k) {
      var n = arbol[k];
      document.getElementById('dt-path').innerHTML = camino.map(function (c, i) { return '<li>' + (i + 1) + '. ' + esc(arbol[c[0]].q) + ' → <span class="text-[#94A3B8]">' + c[1] + '</span></li>'; }).join('');
      if (n.q) {
        dtBox.innerHTML = '<div class="text-xs text-[#64748B] mb-2">Pregunta ' + (camino.length + 1) + '</div><div class="text-lg sm:text-xl font-bold text-[#F5F7FB] mb-6">' + esc(n.q) + '</div><div class="flex gap-3"><button type="button" data-a="si" class="btn-primary"><span>Sí</span></button><button type="button" data-a="no" class="btn-secondary"><span>No</span></button></div>';
        dtBox.onclick = function (e) { var b = e.target.closest('[data-a]'); if (!b) return; camino.push([k, b.dataset.a === 'si' ? 'Sí' : 'No']); showDT(n[b.dataset.a]); };
      } else {
        dtBox.innerHTML = '<div class="text-xs font-semibold uppercase tracking-wider text-' + n.c + '-300 mb-2">Recomendación</div><div class="text-xl sm:text-2xl font-extrabold text-[#F5F7FB] mb-3">' + esc(n.r) + '</div><p class="text-sm text-[#94A3B8] leading-relaxed mb-6">' + esc(n.t) + '</p><button type="button" data-a="reset" class="btn-secondary"><span>Evaluar otra tarea</span></button>';
        dtBox.onclick = function (e) { if (e.target.closest('[data-a="reset"]')) { camino = []; showDT('q1'); } };
      }
    };
    showDT('q1');
  }

  // ---------- 6. Antes y después ----------
  var ad = {
    antes: { p: 'Revisa este documento.', r: '<p class="mb-2">Un resumen general del documento, con comentarios de forma (redacción, orden de capítulos) y sugerencias genéricas como «verificar normativa aplicable» o «revisar consistencia».</p><p class="text-[#64748B]">No sabe qué es importante para ti, qué normas aplican ni cómo quieres la respuesta. Hay que preguntar de nuevo varias veces.</p>' },
    despues: { p: '[ROL] Actúa como ingeniero de proyectos con 10 años de experiencia en revisión de especificaciones técnicas para la minería en Chile.\n\n[CONTEXTO] Reviso el alcance de una especificación de suministro de bombas centrífugas para una planta de proceso, en etapa de ingeniería de detalle. Quiero detectar ambigüedades o vacíos que generen errores de oferta.\n\n[RESTRICCIONES] No inventes normas ni valores. Si falta un dato, escribe [COMPLETAR]. Sé objetivo y ejecutivo.\n\n[FORMATO] Tabla con columnas: Sección | Frase exacta | Observación | Riesgo (alto/medio/bajo).', r: '<p class="mb-2">Una tabla ordenada por sección, con la frase exacta de cada problema, la observación técnica y su nivel de riesgo. Marca [COMPLETAR] donde falta información, en vez de inventarla.</p><p class="text-[#64748B]">Igual se revisa (la IA puede equivocarse), pero el trabajo de partida baja de horas a minutos.</p>' }
  };
  var adTabs = document.querySelectorAll('.ad-tab');
  if (adTabs.length) {
    var showAD = function (k) {
      adTabs.forEach(function (t) { var on = t.dataset.ad === k; t.className = 'ad-tab px-4 py-2 rounded-full text-sm font-semibold ' + (on ? 'bg-[#35C6BC] text-[#0B1220]' : 'text-[#94A3B8] hover:text-[#F5F7FB]'); t.setAttribute('aria-selected', on); });
      document.getElementById('ad-prompt').textContent = ad[k].p;
      document.getElementById('ad-result').innerHTML = ad[k].r;
    };
    adTabs.forEach(function (t) { t.addEventListener('click', function () { showAD(t.dataset.ad); }); });
    showAD('antes');
  }

  // ---------- 7. Constructor RCCF ----------
  var rccf = [
    ['rol', 'R · Rol', '#E11D48', 'Quién debe ser la IA', 'Actúa como ingeniero de proyectos con 10 años de experiencia en contratos de ingeniería para la minería en Chile.'],
    ['ctx', 'C · Contexto', '#F97316', 'Dónde estás, qué se sabe y qué necesitas', 'Debo redactar el acta de constitución (project charter) de un proyecto de mejora en una planta de proceso. Objetivo: [describir]. Alcance preliminar: [listar].'],
    ['res', 'C · Restricciones', '#EAB308', 'Lo que NO debe hacer', 'No inventes plazos, presupuestos ni nombres. Donde falte un dato, escribe [COMPLETAR]. Sé objetivo y ejecutivo.'],
    ['fmt', 'F · Formato', '#94A3B8', 'Cómo quieres la respuesta', 'Documento con secciones: Objetivo, Alcance, Entregables, Supuestos, Riesgos y Partes interesadas. Primero muéstramelo aquí; luego lo pasamos a Word.']
  ];
  var rf = document.getElementById('rccf-form');
  if (rf) {
    rf.innerHTML = rccf.map(function (r) {
      return '<label class="block"><span class="flex items-center gap-2 text-sm font-semibold text-[#F5F7FB] mb-1"><span class="w-2.5 h-2.5 rounded-full" style="background:' + r[2] + '"></span>' + r[1] + ' <span class="font-normal text-xs text-[#64748B]">— ' + r[3] + '</span></span><textarea id="rccf-' + r[0] + '" rows="3" class="w-full rounded-xl bg-[#07101B] border border-white/10 focus:border-[#35C6BC] focus:outline-none p-3 text-sm text-[#F5F7FB]">' + esc(r[4]) + '</textarea></label>';
    }).join('');
    var out = document.getElementById('rccf-out');
    var build = function () {
      out.innerHTML = rccf.map(function (r) { var v = document.getElementById('rccf-' + r[0]).value.trim(); return v ? '<p class="mb-3" style="color:' + (r[0] === 'fmt' ? '#CBD5E1' : r[2]) + '">' + esc(v) + '</p>' : ''; }).join('') || '<p class="text-[#64748B]">Completa los campos.</p>';
    };
    rf.addEventListener('input', build); build();
    document.getElementById('rccf-copy').addEventListener('click', function () {
      var txt = rccf.map(function (r) { return document.getElementById('rccf-' + r[0]).value.trim(); }).filter(Boolean).join('\n\n');
      var b = this;
      try { navigator.clipboard.writeText(txt).then(function () { b.textContent = '¡Copiado!'; setTimeout(function () { b.textContent = 'Copiar'; }, 1800); }); } catch (e) { b.textContent = 'Selecciona y copia'; }
    });
  }

  // ---------- 8. Checklist ----------
  var checks = [
    'Las normas citadas existen y están vigentes (verificadas en la fuente oficial).',
    'Los valores numéricos y fórmulas críticas los recalculé o validé.',
    'No hay datos inventados: cada dato tiene un origen conocido.',
    'La respuesta corresponde a lo que pedí (alcance, formato y nivel de detalle).',
    'Revisé omisiones: lo que la IA no mencionó también importa.',
    'No incluí información confidencial en la herramienta.',
    'El tono y la terminología son los de mi especialidad y mi empresa.',
    'Un profesional con criterio técnico (yo) aprueba el resultado final.'
  ];
  var ckList = document.getElementById('ck-list');
  if (ckList) {
    ckList.innerHTML = checks.map(function (c, i) {
      return '<label class="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:border-white/25"><input type="checkbox" class="ck mt-0.5 w-5 h-5 accent-[#35C6BC] shrink-0"><span class="text-sm text-[#F5F7FB]">' + esc(c) + '</span></label>';
    }).join('');
    var upd = function () {
      var n = ckList.querySelectorAll('.ck:checked').length, t = checks.length;
      document.getElementById('ck-bar').style.width = (n / t * 100) + '%';
      document.getElementById('ck-verdict').textContent = n === t ? '✓ Lista para usar, con tu firma.' : n >= 6 ? 'Casi: revisa los puntos pendientes (' + n + '/' + t + ').' : n + ' de ' + t + ' revisados. Todavía no la uses.';
    };
    ckList.addEventListener('change', upd);
    document.getElementById('ck-reset').addEventListener('click', function () { ckList.querySelectorAll('.ck').forEach(function (c) { c.checked = false; }); upd(); });
    upd();
  }
})();
