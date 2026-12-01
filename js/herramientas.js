/* Página Herramientas: 8 herramientas interactivas (autodiagnóstico, calculadora,
   clasificador de datos, matriz de riesgo, árbol de decisión, antes y después,
   constructor de prompt RCTCF, checklist de verificación, del problema a la propuesta,
   método de contraste ChatGPT-Claude y mapa de agentes).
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
    r_ia: { r: 'Automatización con IA, con revisión humana', t: 'Buena candidata: borradores, resúmenes, revisión de documentos o respuestas tipo. Usa el método RCTCF y el checklist.', c: 'emerald' },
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
    despues: { p: '[ROL] Actúa como ingeniero de proyectos con 10 años de experiencia en revisión de especificaciones técnicas para la minería en Chile.\n\n[CONTEXTO] Estoy en la etapa de ingeniería de detalle de una planta de proceso. Adjunto la especificación de suministro de bombas centrífugas.\n\n[TAREA] Revisa el alcance y detecta ambigüedades o vacíos que puedan generar errores en las ofertas.\n\n[RESTRICCIONES] No inventes normas ni valores. Si falta un dato, escribe [COMPLETAR]. Sé objetivo y ejecutivo.\n\n[FORMATO] Tabla con columnas: Sección | Frase exacta | Observación | Riesgo (alto/medio/bajo).', r: '<p class="mb-2">Una tabla ordenada por sección, con la frase exacta de cada problema, la observación técnica y su nivel de riesgo. Marca [COMPLETAR] donde falta información, en vez de inventarla.</p><p class="text-[#64748B]">Igual se revisa (la IA puede equivocarse), pero el trabajo de partida baja de horas a minutos.</p>' }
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

  // ---------- 7. Constructor RCTCF (Rol, Contexto, Tarea, restriCciones, Formato) ----------
  var rccf = [
    ['rol', 'R · Rol', '#E11D48', 'Quién debe ser la IA', 'Actúa como ingeniero de proyectos con 10 años de experiencia en contratos de ingeniería para la minería en Chile.'],
    ['ctx', 'C · Contexto', '#F97316', 'Dónde estás y qué se sabe', 'Trabajo en un proyecto de mejora en una planta de proceso. Objetivo del proyecto: [describir]. Alcance preliminar: [listar]. Adjunto los antecedentes.'],
    ['tar', 'T · Tarea', '#35C6BC', 'Qué necesitas que haga, en una frase', 'Redacta el acta de constitución (project charter) del proyecto usando solo los antecedentes adjuntos.'],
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

  // ---------- 9. Del problema a la propuesta ----------
  var ETAPAS = ['Entender el problema', 'Alternativas', 'Comparar (trade-off)', 'Bases técnicas', 'Propuesta'];
  var casos = {
    ilum: {
      n: 'Normalizar la iluminación de una planta',
      e: [
        { yo: 'Levanto el estado actual: tipos de luminarias, fallas frecuentes, áreas sin nivel suficiente y restricciones de operación.', ia: 'Ordena el levantamiento, propone la lista de normas aplicables a verificar y redacta las preguntas que faltan responder.', p: 'Actúa como ingeniero eléctrico de proyectos industriales. Con este levantamiento [adjunto], lista los problemas por área, los datos que faltan y las normas que debo verificar. No inventes valores.', v: 'Que las normas estén vigentes y que los problemas listados existan de verdad en terreno.', out: 'Diagnóstico ordenado por área' },
        { yo: 'Defino objetivos: niveles de iluminación, eficiencia, mantenibilidad y estandarización de modelos.', ia: 'Propone alternativas (reemplazo 1:1 por LED, rediseño por área, control centralizado) con ventajas y riesgos.', p: 'Propón 3 alternativas para normalizar la iluminación según estos objetivos [lista]. Para cada una: alcance, ventajas, riesgos y supuestos. Marca [COMPLETAR] donde falten datos.', v: 'Que las alternativas sean factibles en una planta en operación (paradas, accesos, seguridad).', out: 'Ficha de 3 alternativas' },
        { yo: 'Fijo los criterios y sus pesos: costo, plazo, interferencia con la operación, mantenimiento y seguridad.', ia: 'Arma la matriz de comparación y justifica cada puntaje en una línea.', p: 'Arma una matriz de trade-off con estos criterios y pesos [tabla]. Justifica cada puntaje en una línea y destaca qué supuesto cambiaría el resultado.', v: 'Los puntajes. La IA propone; la decisión técnica es mía.', out: 'Matriz de trade-off y recomendación' },
        { yo: 'Elijo la alternativa y entrego la plantilla de bases técnicas de mi empresa.', ia: 'Redacta las bases sobre la plantilla, respetando estructura y formato, y marca lo que falta definir.', p: 'Con la alternativa elegida [resumen] y esta plantilla [adjunta], redacta las bases técnicas. Respeta estructura, numeración y estilo. No inventes normas ni cantidades: usa [COMPLETAR].', v: 'Alcance, exclusiones, normas y responsabilidades, revisados con el checklist de verificación.', out: 'Bases técnicas en Word' },
        { yo: 'Preparo la presentación para quien aprueba el presupuesto.', ia: 'Resume en una presentación ejecutiva: problema, alternativas, recomendación, riesgos y próximos pasos.', p: 'Con estas bases técnicas [adjunto], crea una presentación ejecutiva de 6 láminas para gerencia: problema, alternativas, recomendación, riesgos y próximos pasos.', v: 'Que los números y conclusiones coincidan con las bases y la matriz.', out: 'Presentación ejecutiva' }
      ]
    },
    canal: {
      n: 'Trazado de canalizaciones para trasladar cargas a una nueva sala eléctrica',
      e: [
        { yo: 'Reúno la lista de cargas a trasladar, la ubicación de la sala nueva y las restricciones de espacio y de operación.', ia: 'Organiza la información por recorrido y detecta datos faltantes (secciones de cable, cruces, interferencias).', p: 'Actúa como ingeniero eléctrico. Con esta lista de cargas y este plano descrito [adjunto], agrupa las cargas por recorrido y lista los datos que faltan para definir el trazado.', v: 'Que la lista de cargas y los recorridos correspondan a lo que existe en terreno.', out: 'Cargas agrupadas por recorrido' },
        { yo: 'Defino las restricciones: rutas existentes, cruces con otras disciplinas, accesos para montaje y continuidad operacional.', ia: 'Propone alternativas de trazado (aéreo por escalerilla, subterráneo, mixto) con pros, contras y riesgos.', p: 'Propón 3 alternativas de trazado para estas cargas, considerando estas restricciones [lista]. Para cada una: recorrido, ventajas, riesgos de interferencia y supuestos.', v: 'Interferencias y factibilidad de montaje sin detener la operación.', out: 'Ficha de alternativas de trazado' },
        { yo: 'Fijo los criterios: costo, plazo, interferencias, facilidad de montaje, mantenimiento y crecimiento futuro.', ia: 'Calcula la matriz ponderada y muestra qué supuesto cambia la recomendación.', p: 'Compara las 3 alternativas con estos criterios y pesos [tabla]. Justifica cada puntaje y haz un análisis de sensibilidad simple.', v: 'Los pesos y los puntajes, con criterio de ingeniería.', out: 'Recomendación de trazado' },
        { yo: 'Entrego la alternativa elegida y la plantilla de bases técnicas.', ia: 'Redacta las bases de ingeniería y montaje sobre la plantilla, con alcance por disciplina y exclusiones.', p: 'Redacta las bases técnicas para la ingeniería de detalle del trazado elegido [resumen], usando esta plantilla [adjunta]. Usa [COMPLETAR] donde falte información.', v: 'Alcance contractual, exclusiones y suministros del mandante.', out: 'Bases técnicas en Word' },
        { yo: 'Presento la recomendación para su aprobación.', ia: 'Prepara una presentación con el resumen técnico, el plan de ejecución y los riesgos.', p: 'Crea una presentación ejecutiva con el trazado recomendado, el plan de ejecución por etapas y los riesgos principales.', v: 'Coherencia entre la presentación, la matriz y las bases.', out: 'Presentación de aprobación' }
      ]
    }
  };
  if ($('pp-steps')) {
    var pc = 'ilum', ps = 0;
    var drawPP = function () {
      $('pp-cases').innerHTML = Object.keys(casos).map(function (k) {
        return '<button type="button" data-c="' + k + '" class="pp-case px-4 py-2 rounded-full text-sm font-semibold border ' + (k === pc ? 'border-[#35C6BC] bg-[#35C6BC] text-[#0B1220]' : 'border-white/15 text-[#94A3B8] hover:border-white/40') + '">' + esc(casos[k].n) + '</button>';
      }).join('');
      $('pp-steps').innerHTML = ETAPAS.map(function (e, i) {
        var on = i === ps, done = i < ps;
        return '<li><button type="button" data-s="' + i + '" class="pp-step w-full text-left p-2 sm:p-3 rounded-lg border ' + (on ? 'border-[#35C6BC] bg-[#35C6BC]/10' : done ? 'border-[#35C6BC]/30' : 'border-white/10') + '"><div class="text-[10px] sm:text-xs ' + (on || done ? 'text-[#35C6BC]' : 'text-[#64748B]') + ' font-semibold">Etapa ' + (i + 1) + '</div><div class="hidden sm:block text-xs text-[#F5F7FB] font-medium mt-1">' + esc(e) + '</div></button></li>';
      }).join('');
      var d = casos[pc].e[ps];
      var card = function (t, body, extra) { return '<div class="p-4 rounded-xl bg-white/5 border border-white/10 ' + (extra || '') + '"><div class="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">' + t + '</div><div class="text-sm text-[#F5F7FB] leading-relaxed">' + body + '</div></div>'; };
      $('pp-detail').innerHTML =
        '<div class="lg:col-span-2 text-lg font-bold text-[#F5F7FB]">' + (ps + 1) + '. ' + esc(ETAPAS[ps]) + '</div>' +
        card('Lo que hago yo', esc(d.yo)) + card('Lo que aporta la IA', esc(d.ia)) +
        card('Prompt de ejemplo', '<span class="text-[#CBD5E1]">' + esc(d.p) + '</span>', 'lg:col-span-2 bg-[#07101B]') +
        card('Lo que verifico', esc(d.v), 'border-amber-400/30') + card('Entregable', '<strong class="text-[#35C6BC]">' + esc(d.out) + '</strong>', 'border-[#35C6BC]/30');
      $('pp-prev').disabled = ps === 0; $('pp-prev').classList.toggle('opacity-40', ps === 0);
      $('pp-next').disabled = ps === ETAPAS.length - 1; $('pp-next').classList.toggle('opacity-40', ps === ETAPAS.length - 1);
    };
    $('pp-cases').addEventListener('click', function (e) { var b = e.target.closest('.pp-case'); if (b) { pc = b.dataset.c; ps = 0; drawPP(); } });
    $('pp-steps').addEventListener('click', function (e) { var b = e.target.closest('.pp-step'); if (b) { ps = +b.dataset.s; drawPP(); } });
    $('pp-prev').addEventListener('click', function () { if (ps > 0) { ps--; drawPP(); } });
    $('pp-next').addEventListener('click', function () { if (ps < ETAPAS.length - 1) { ps++; drawPP(); } });
    drawPP();
  }

  // ---------- 10. Método de contraste ----------
  var ctPasos = [
    ['1', 'Mismo encargo a las dos', 'El mismo prompt RCTCF y los mismos documentos en ChatGPT y en Claude.'],
    ['2', 'Claude critica a ChatGPT', 'Le paso la respuesta de ChatGPT a Claude y le pido que la evalúe con justificación.'],
    ['3', 'ChatGPT critica a Claude', 'Hago lo mismo al revés. Cada una suele ver lo que la otra omitió.'],
    ['4', 'Yo fusiono y decido', 'Me quedo con lo mejor de cada una. La decisión técnica final es mía.']
  ];
  var ctPrompts = {
    '1 · Encargo': '[ROL] Actúa como [especialidad] con experiencia en [tipo de proyecto].\n[CONTEXTO] [Situación y para qué lo necesito]. Adjunto [documentos].\n[TAREA] [Qué debe hacer, en una frase].\n[RESTRICCIONES] No inventes normas, valores ni nombres. Si falta un dato, escribe [COMPLETAR].\n[FORMATO] [Tabla / documento con secciones / lista].',
    '2 · Crítica cruzada': 'Esta es la respuesta que otra IA dio al mismo encargo [pegar respuesta].\nEvalúala con criterio técnico:\n1. Qué incluye que tú no consideraste.\n2. Qué errores, omisiones o afirmaciones sin respaldo encuentras.\n3. Qué partes son mejores en tu respuesta y por qué.\nSé objetivo: si la otra respuesta es mejor en algo, reconócelo.',
    '3 · Versión fusionada': 'Con tu respuesta y las observaciones de la otra IA, propón una versión fusionada.\nMarca con [A] lo que viene de tu respuesta, con [B] lo que viene de la otra y con [?] lo que yo debo verificar antes de usar.'
  };
  var ctFila = [
    ['Normas aplicables', 'Lista 4 normas, 1 derogada', 'Lista 3 normas vigentes y pide confirmar la edición'],
    ['Alcance de suministro', 'Completo y bien estructurado', 'Omite repuestos y documentación'],
    ['Pruebas en fábrica', 'No las menciona', 'Detalla pruebas y protocolo de aceptación'],
    ['Condiciones de sitio', 'Inventa una altitud', 'Marca [COMPLETAR] en la altitud'],
    ['Formato de entrega', 'Respeta la plantilla', 'Cambia la numeración']
  ];
  if ($('ct-steps')) {
    $('ct-steps').innerHTML = ctPasos.map(function (c) {
      return '<div class="p-4 rounded-xl bg-white/5 border border-white/10"><div class="w-8 h-8 rounded-full bg-[#35C6BC] text-[#0B1220] font-extrabold flex items-center justify-center mb-3">' + c[0] + '</div><div class="font-bold text-[#F5F7FB] mb-1">' + esc(c[1]) + '</div><div class="text-xs text-[#94A3B8] leading-relaxed">' + esc(c[2]) + '</div></div>';
    }).join('');
    var ctk = Object.keys(ctPrompts)[0];
    var drawCT = function () {
      $('ct-tabs').innerHTML = Object.keys(ctPrompts).map(function (k) { return '<button type="button" data-k="' + esc(k) + '" class="ct-tab px-3 py-1.5 rounded-full text-xs font-semibold border ' + (k === ctk ? 'border-[#35C6BC] bg-[#35C6BC] text-[#0B1220]' : 'border-white/15 text-[#94A3B8] hover:border-white/40') + '">' + esc(k) + '</button>'; }).join('');
      $('ct-prompt').textContent = ctPrompts[ctk];
    };
    $('ct-tabs').addEventListener('click', function (e) { var b = e.target.closest('.ct-tab'); if (b) { ctk = b.dataset.k; drawCT(); } });
    $('ct-copy').addEventListener('click', function () { var b = this; try { navigator.clipboard.writeText(ctPrompts[ctk]).then(function () { b.textContent = '¡Copiado!'; setTimeout(function () { b.textContent = 'Copiar prompt'; }, 1800); }); } catch (e) { b.textContent = 'Selecciona y copia'; } });
    drawCT();
    var elec = {};
    var drawTbl = function () {
      $('ct-table').innerHTML = '<div class="hidden sm:grid grid-cols-12 gap-2 text-[11px] text-[#64748B] uppercase tracking-wider px-1"><div class="col-span-3">Punto</div><div class="col-span-3">IA A</div><div class="col-span-3">IA B</div><div class="col-span-3">Tu decisión</div></div>' +
        ctFila.map(function (f, i) {
          var opt = function (v, l) { return '<button type="button" data-i="' + i + '" data-v="' + v + '" class="ct-o px-2 py-1 rounded-full text-[11px] font-semibold border ' + (elec[i] === v ? 'border-[#35C6BC] bg-[#35C6BC] text-[#0B1220]' : 'border-white/15 text-[#94A3B8]') + '">' + l + '</button>'; };
          return '<div class="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-white/5 border border-white/10 text-xs"><div class="sm:col-span-3 font-semibold text-[#F5F7FB]">' + esc(f[0]) + '</div><div class="sm:col-span-3 text-[#94A3B8]"><span class="sm:hidden text-[#64748B]">A: </span>' + esc(f[1]) + '</div><div class="sm:col-span-3 text-[#94A3B8]"><span class="sm:hidden text-[#64748B]">B: </span>' + esc(f[2]) + '</div><div class="sm:col-span-3 flex flex-wrap gap-1">' + opt('A', 'A') + opt('B', 'B') + opt('AB', 'Fusionar') + '</div></div>';
        }).join('');
      var n = Object.keys(elec).length, a = 0, b = 0, ab = 0;
      Object.keys(elec).forEach(function (k) { if (elec[k] === 'A') a++; else if (elec[k] === 'B') b++; else ab++; });
      $('ct-sum').innerHTML = n === 0 ? 'Elige para cada punto qué versión conservar.' :
        '<strong>' + n + ' de ' + ctFila.length + ' puntos decididos</strong> · de A: ' + a + ' · de B: ' + b + ' · fusionados: ' + ab + (n === ctFila.length ? '<br><span class="text-[#94A3B8]">Ninguna IA ganó en todo: por eso el contraste vale la pena. Ahora verificas los puntos marcados y el documento queda listo para tu firma.</span>' : '');
    };
    $('ct-table').addEventListener('click', function (e) { var b = e.target.closest('.ct-o'); if (b) { elec[b.dataset.i] = b.dataset.v; drawTbl(); } });
    drawTbl();
  }

  // ---------- 11. Mapa de agentes ----------
  var agentes = [
    { n: 'Documentos de entrada', t: 'entrada', d: 'Plantillas, normas, levantamientos, especificaciones y ofertas. Se clasifican antes de entrar (herramienta 3).', in: '-', outp: 'Documentos clasificados', h: 'Se define qué información puede usarse.', st: '' },
    { n: 'Lector de normas', t: 'agente', d: 'Extrae los requisitos aplicables de normas y estándares, con referencia al documento y la sección.', in: 'Normas y estándares autorizados', outp: 'Matriz de requisitos con referencias', h: 'Validación de vigencia y aplicabilidad.', st: 'Concepto' },
    { n: 'Redactor de bases técnicas', t: 'agente', d: 'Redacta las bases sobre la plantilla de la empresa, respetando estructura y marcando [COMPLETAR].', in: 'Plantilla, antecedentes, matriz de requisitos', outp: 'Bases técnicas en Word', h: 'El ingeniero revisa alcance y exclusiones.', st: 'Probado de forma manual' },
    { n: 'Revisor de entregables', t: 'agente', d: 'Revisa documentos de terceros y entrega observaciones en formato Sección / Página / frase exacta / observación.', in: 'Entregable y criterios de revisión', outp: 'Tabla de comentarios ordenada por sección', h: 'El revisor aprueba o ajusta cada comentario.', st: 'Probado de forma manual' },
    { n: 'Comparador de ofertas técnicas', t: 'agente', d: 'Contrasta cada oferta con las bases y arma un cuadro de cumplimiento por requisito.', in: 'Bases técnicas y ofertas', outp: 'Cuadro comparativo con brechas y consultas', h: 'La evaluación final la firma el ingeniero.', st: 'Concepto' },
    { n: 'Selector de equipos', t: 'agente', d: 'Propone equipos que cumplen los requisitos (por ejemplo, desconectadores) y justifica la selección.', in: 'Requisitos técnicos y catálogos', outp: 'Hoja de datos y justificación', h: 'Verificación de valores nominales y condiciones de sitio.', st: 'En desarrollo con IAProing' },
    { n: 'Aprobación humana', t: 'persona', d: 'El profesional revisa, corrige y firma. Ningún entregable sale sin esta etapa.', in: 'Salidas de los agentes', outp: 'Entregable aprobado', h: 'Responsabilidad técnica y firma.', st: '' }
  ];
  if ($('ag-map')) {
    var agSel = 2;
    var drawAgents = function () {
      $('ag-map').innerHTML = agentes.map(function (a, i) {
        var base = a.t === 'agente' ? 'border-[#35C6BC]/40 bg-[#35C6BC]/5' : a.t === 'persona' ? 'border-amber-400/40 bg-amber-400/5' : 'border-white/15 bg-white/5';
        var on = i === agSel ? ' ring-2 ring-[#35C6BC]' : '';
        var arrow = i < agentes.length - 1 ? '<div class="flex items-center justify-center text-[#35C6BC] text-lg lg:px-0.5 select-none" aria-hidden="true"><span class="lg:hidden">↓</span><span class="hidden lg:inline">→</span></div>' : '';
        return '<button type="button" data-a="' + i + '" class="ag-node flex-1 min-w-0 text-left p-3 rounded-xl border ' + base + on + ' hover:border-[#35C6BC] transition"><div class="text-[10px] uppercase tracking-wider ' + (a.t === 'agente' ? 'text-[#35C6BC]' : a.t === 'persona' ? 'text-amber-300' : 'text-[#64748B]') + ' font-semibold mb-1">' + (a.t === 'agente' ? 'Agente' : a.t === 'persona' ? 'Persona' : 'Entrada') + '</div><div class="text-sm font-bold text-[#F5F7FB] leading-snug">' + esc(a.n) + '</div></button>' + arrow;
      }).join('');
      var a = agentes[agSel];
      $('ag-detail').innerHTML = '<div class="flex flex-wrap items-center gap-3 mb-2"><span class="text-base font-bold text-[#F5F7FB]">' + esc(a.n) + '</span>' + (a.st ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-[#94A3B8]">' + esc(a.st) + '</span>' : '') + '</div><p class="mb-4">' + esc(a.d) + '</p><dl class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"><div><dt class="text-[#64748B] uppercase tracking-wider mb-1">Entra</dt><dd class="text-[#F5F7FB]">' + esc(a.in) + '</dd></div><div><dt class="text-[#64748B] uppercase tracking-wider mb-1">Sale</dt><dd class="text-[#F5F7FB]">' + esc(a.outp) + '</dd></div><div><dt class="text-[#64748B] uppercase tracking-wider mb-1">Control humano</dt><dd class="text-amber-200">' + esc(a.h) + '</dd></div></dl>';
    };
    $('ag-map').addEventListener('click', function (e) { var b = e.target.closest('.ag-node'); if (b) { agSel = +b.dataset.a; drawAgents(); } });
    drawAgents();
  }
})();
