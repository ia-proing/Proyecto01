/* Página Capacitaciones: piezas interactivas del kit de charla
   (agenda, prompt y respuesta, votación, quiz y temporizador).
   Todo corre en el navegador; no se envía ni guarda información. */
(function () {
  'use strict';
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Agenda ----------
  var agenda = [
    ['Repaso y tarea de la semana', '10 min'],
    ['Por qué fallan los prompts: 3 errores comunes', '15 min'],
    ['Método RCTCF con ejemplos de ingeniería', '30 min'],
    ['Práctica guiada y preguntas', '20 min']
  ];
  if ($('ag-list')) {
    var ag = 0;
    var drawAg = function () {
      $('ag-list').innerHTML = agenda.map(function (a, i) {
        var st = i < ag ? 'text-[#64748B] line-through' : i === ag ? 'text-[#F5F7FB] font-semibold' : 'text-[#94A3B8]';
        var dot = i < ag ? 'bg-[#35C6BC]/40' : i === ag ? 'bg-[#35C6BC]' : 'bg-white/15';
        return '<li class="flex items-center justify-between gap-3 p-3 rounded-lg ' + (i === ag ? 'bg-white/5 border border-[#35C6BC]/40' : 'border border-transparent') + '"><span class="flex items-center gap-3 text-sm ' + st + '"><span class="w-2.5 h-2.5 rounded-full ' + dot + '"></span>' + esc(a[0]) + '</span><span class="text-xs text-[#64748B] whitespace-nowrap">' + a[1] + '</span></li>';
      }).join('');
      $('ag-bar').style.width = ((ag + 1) / agenda.length * 100) + '%';
    };
    $('ag-next').addEventListener('click', function () { ag = Math.min(agenda.length - 1, ag + 1); drawAg(); });
    $('ag-prev').addEventListener('click', function () { ag = Math.max(0, ag - 1); drawAg(); });
    drawAg();
  }

  // ---------- Prompt y respuesta ----------
  var chat = [
    ['u', 'Actúa como ingeniero eléctrico con experiencia en minería. Revisa esta lista de entregables de ingeniería básica y dime qué falta. No inventes normas; si falta un dato, escribe [COMPLETAR]. Responde en una tabla.'],
    ['a', 'Entendí: revisar la lista de entregables eléctricos de ingeniería básica, detectar faltantes, sin inventar normas y en formato tabla. ¿Confirmas?'],
    ['u', 'Confirmo, adelante.'],
    ['a', 'Faltantes detectados (ejemplo ficticio): 1) Estudio de cortocircuito preliminar · 2) Diagrama unilineal general · 3) Criterios de diseño eléctrico · 4) Cuadro de cargas [COMPLETAR potencia de motores principales].'],
    ['u', '¿En qué te basaste para el punto 1?'],
    ['a', 'En la práctica habitual de ingeniería básica. Te recomiendo validarlo con el alcance de tu contrato: no tengo ese documento.']
  ];
  if ($('pr-chat')) {
    var k = 0;
    var drawChat = function () {
      $('pr-chat').innerHTML = chat.slice(0, k).map(function (m) {
        return m[0] === 'u'
          ? '<div class="flex justify-end"><div class="max-w-[85%] p-3 rounded-2xl rounded-br-sm bg-[#35C6BC] text-[#0B1220] text-sm">' + esc(m[1]) + '</div></div>'
          : '<div class="flex justify-start"><div class="max-w-[85%] p-3 rounded-2xl rounded-bl-sm bg-white/10 text-[#F5F7FB] text-sm">' + esc(m[1]) + '</div></div>';
      }).join('') || '<p class="text-sm text-[#64748B]">Toca «Siguiente mensaje» para comenzar.</p>';
      $('pr-next').disabled = k >= chat.length;
      $('pr-next').classList.toggle('opacity-40', k >= chat.length);
    };
    $('pr-next').addEventListener('click', function () { if (k < chat.length) { k++; drawChat(); } });
    $('pr-reset').addEventListener('click', function () { k = 0; drawChat(); });
    drawChat();
  }

  // ---------- Votación ----------
  var votos = [['ChatGPT', 0], ['Copilot', 0], ['Claude', 0], ['Gemini', 0], ['Ninguna todavía', 0]];
  if ($('vt-list')) {
    var drawVt = function () {
      var tot = votos.reduce(function (s, v) { return s + v[1]; }, 0);
      $('vt-list').innerHTML = votos.map(function (v, i) {
        var pct = tot ? Math.round(v[1] / tot * 100) : 0;
        return '<button type="button" data-v="' + i + '" class="vt w-full text-left"><div class="flex justify-between text-sm mb-1"><span class="text-[#F5F7FB] font-medium">' + esc(v[0]) + '</span><span class="text-[#94A3B8] tabular-nums">' + v[1] + (tot ? ' · ' + pct + ' %' : '') + '</span></div><div class="h-3 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-[#35C6BC] transition-all duration-500" style="width:' + pct + '%"></div></div></button>';
      }).join('');
    };
    $('vt-list').addEventListener('click', function (e) { var b = e.target.closest('.vt'); if (b) { votos[+b.dataset.v][1]++; drawVt(); } });
    drawVt();
  }

  // ---------- Quiz ----------
  var quiz = [
    { q: '¿Qué es la «trampa de la plausibilidad»?', o: ['Que la IA responde muy lento', 'Que la respuesta suena tan bien que no la cuestionamos', 'Que la IA no entiende español', 'Que hay que pagar para usarla'], c: 1, e: 'El peligro no es que la respuesta suene mal, sino que suena tan bien que no la cuestionamos. Por eso siempre se revisa.' },
    { q: 'En el método RCTCF, ¿qué componente reduce más el riesgo de respuestas inventadas?', o: ['Rol', 'Contexto', 'Tarea', 'Restricciones', 'Formato'], c: 3, e: 'Las restricciones («no inventes normas», «si falta un dato escribe [COMPLETAR]») son las que más reducen el error.' }
  ];
  if ($('qz-box')) {
    var qi = 0;
    var drawQz = function () {
      var q = quiz[qi];
      $('qz-box').innerHTML = '<div class="text-xs text-[#64748B] mb-2">Pregunta ' + (qi + 1) + ' de ' + quiz.length + '</div><div class="text-lg font-bold text-[#F5F7FB] mb-4">' + esc(q.q) + '</div><div class="space-y-2">' +
        q.o.map(function (o, i) { return '<button type="button" data-o="' + i + '" class="qz-o w-full text-left p-3 rounded-xl border border-white/10 bg-white/5 text-sm text-[#F5F7FB] hover:border-white/30">' + esc(o) + '</button>'; }).join('') +
        '</div><div id="qz-fb" class="hidden mt-4 text-sm leading-relaxed"></div>';
      $('qz-box').onclick = function (e) {
        var b = e.target.closest('.qz-o'); if (b && !$('qz-box').dataset.done) {
          $('qz-box').dataset.done = '1';
          var ok = +b.dataset.o === q.c;
          $('qz-box').querySelectorAll('.qz-o').forEach(function (x, i) {
            if (i === q.c) x.className = 'qz-o w-full text-left p-3 rounded-xl border border-emerald-400 bg-emerald-400/10 text-sm text-[#F5F7FB]';
            else if (x === b) x.className = 'qz-o w-full text-left p-3 rounded-xl border border-rose-400 bg-rose-400/10 text-sm text-[#F5F7FB]';
          });
          var fb = $('qz-fb'); fb.classList.remove('hidden');
          fb.innerHTML = '<strong class="' + (ok ? 'text-emerald-300' : 'text-amber-300') + '">' + (ok ? '¡Correcto!' : 'Casi.') + '</strong> <span class="text-[#94A3B8]">' + esc(q.e) + '</span>' +
            '<div class="mt-4"><button type="button" class="qz-next btn-secondary text-sm"><span>' + (qi < quiz.length - 1 ? 'Siguiente pregunta' : 'Volver a empezar') + '</span></button></div>';
          return;
        }
        if (e.target.closest('.qz-next')) { qi = (qi + 1) % quiz.length; delete $('qz-box').dataset.done; drawQz(); }
      };
    };
    drawQz();
  }

  // ---------- Temporizador ----------
  if ($('tm-display')) {
    var total = 300, left = 300, timer = null;
    var fmt = function (s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
    var draw = function () { $('tm-display').textContent = fmt(left); $('tm-display').classList.toggle('text-[#35C6BC]', left === 0); };
    var stop = function () { clearInterval(timer); timer = null; $('tm-start').innerHTML = '<span>' + (left === total || left === 0 ? 'Iniciar' : 'Continuar') + '</span>'; };
    $('tm-start').addEventListener('click', function () {
      if (timer) { stop(); return; }
      if (left === 0) left = total;
      $('tm-start').innerHTML = '<span>Pausar</span>';
      timer = setInterval(function () { left = Math.max(0, left - 1); draw(); if (left === 0) { stop(); $('tm-display').textContent = '¡Tiempo!'; } }, 1000);
    });
    $('tm-reset').addEventListener('click', function () { stop(); left = total; draw(); $('tm-start').innerHTML = '<span>Iniciar</span>'; });
    document.querySelectorAll('.tm-set').forEach(function (b) {
      b.addEventListener('click', function () { stop(); total = left = +b.dataset.min * 60; draw(); $('tm-start').innerHTML = '<span>Iniciar</span>'; });
    });
    draw();
  }
})();
