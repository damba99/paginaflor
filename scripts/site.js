/* Florencia Velazques A. · Abogada — comportamiento y efectos del sitio */
(function () {
  'use strict';

  var WA_NUMBER = '5493876570793';
  var root = document.documentElement;
  root.classList.add('js');
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* =========================================================
     Origen de la visita (para medir de dónde llegan las consultas)
     Link recomendado para la bio de Instagram:
       https://abgflorencia.com.ar/?utm_source=instagram&utm_medium=bio
     ========================================================= */
  function detectOrigin() {
    var saved;
    try { saved = sessionStorage.getItem('fv_origen'); } catch (e) {}
    if (saved) return saved;
    var params = new URLSearchParams(location.search);
    var src = params.get('utm_source');
    var origin;
    if (src) {
      origin = [src, params.get('utm_medium'), params.get('utm_campaign')].filter(Boolean).join(' / ');
    } else {
      var ref = document.referrer || '';
      var ua = navigator.userAgent || '';
      if (/instagram/i.test(ref) || /Instagram/.test(ua)) origin = 'instagram';
      else if (/facebook|fb\./i.test(ref) || /FBAN|FBAV/.test(ua)) origin = 'facebook';
      else if (/tiktok/i.test(ref)) origin = 'tiktok';
      else if (/google\./i.test(ref)) origin = 'google';
      else if (ref && ref.indexOf(location.host) === -1) {
        try { origin = new URL(ref).hostname; } catch (e) { origin = 'otro'; }
      } else origin = 'directo';
    }
    try { sessionStorage.setItem('fv_origen', origin); } catch (e) {}
    return origin;
  }
  var ORIGEN = detectOrigin();

  function track(name, params) {
    if (typeof window.gtag === 'function') {
      params = params || {};
      params.origen = ORIGEN;
      window.gtag('event', name, params);
    }
  }

  function waLink(text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }

  /* ---------- Links de WhatsApp con mensaje prearmado ---------- */
  document.querySelectorAll('[data-wa]').forEach(function (el) {
    var area = el.getAttribute('data-area');
    el.href = waLink('Hola Florencia, te escribo desde tu página web.' +
      (area ? ' Quisiera hacer una consulta sobre ' + area + '.' : ' Quisiera hacer una consulta.'));
    el.target = '_blank';
    el.rel = 'noopener';
    el.addEventListener('click', function () {
      track('generate_lead', { method: 'whatsapp', ubicacion: el.getAttribute('data-wa'), area: area || '' });
    });
  });
  document.querySelectorAll('[data-track]').forEach(function (el) {
    el.addEventListener('click', function () { track('click_contacto', { canal: el.getAttribute('data-track') }); });
  });
  document.querySelectorAll('.reel').forEach(function (el) {
    el.addEventListener('click', function () { track('ver_reel', { url: el.href }); });
  });

  /* =========================================================
     Intro con el monograma (una vez por sesión)
     ========================================================= */
  var introTime = 0;
  if (root.classList.contains('js-intro')) {
    introTime = 1500;
    var intro = document.querySelector('.intro');
    setTimeout(function () {
      intro.classList.add('is-done');
      setTimeout(function () { root.classList.remove('js-intro'); }, 850);
    }, introTime);
    try { sessionStorage.setItem('fv_intro', '1'); } catch (e) {}
  }

  /* =========================================================
     Menú móvil
     ========================================================= */
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.getElementById('menu');
  function closeMenu() {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* =========================================================
     Títulos que aparecen palabra por palabra
     ========================================================= */
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            w.className = 'w';
            var inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--i', i++);
            w.appendChild(inner);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    })(el);
    el.classList.add('split');
  }
  document.querySelectorAll('.section__head h2, .about__copy h2, .contact h2, .faq__head h3').forEach(function (h) {
    splitWords(h);
    if (!h.classList.contains('reveal')) h.classList.add('reveal');
  });

  /* Checks en cascada */
  document.querySelectorAll('.checks').forEach(function (ul) {
    ul.querySelectorAll('li').forEach(function (li, i) { li.style.setProperty('--i', i); });
  });

  /* =========================================================
     Aparición al hacer scroll
     ========================================================= */
  function startReveals() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el, i) {
      // Los elementos del inicio esperan a que termine la intro
      var extra = (introTime && el.closest('.hero')) ? introTime + 250 : 0;
      if (!el.classList.contains('split')) el.style.transitionDelay = (extra + (i % 4) * 70) + 'ms';
      io.observe(el);
    });

    /* Línea de "Cómo trabajo" */
    var steps = document.querySelector('.steps');
    if (steps) {
      var so = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { steps.classList.add('is-drawn'); so.disconnect(); }
      }, { threshold: .4 });
      so.observe(steps);
    }
  }
  startReveals();

  /* =========================================================
     Palabra que rota en el título
     ========================================================= */
  var rot = document.querySelector('.rotator');
  if (rot) {
    var words = rot.getAttribute('data-words').split('|');
    var span = rot.querySelector('span');
    var wi = 0;
    setInterval(function () {
      rot.classList.add('is-out');
      setTimeout(function () {
        wi = (wi + 1) % words.length;
        span.textContent = words[wi];
        rot.classList.remove('is-out');
        rot.classList.add('is-in');
        void rot.offsetWidth; // reinicia la transición
        rot.classList.remove('is-in');
      }, 450);
    }, 2800);
  }

  /* =========================================================
     Scroll: navbar, progreso, franja, frase, volver arriba
     ========================================================= */
  var nav = document.getElementById('nav');
  var bar = document.querySelector('.progress span');
  var waFloat = document.querySelector('.wa-float');
  var contacto = document.getElementById('contacto');
  var toTop = document.querySelector('.to-top');
  var ring = document.querySelector('.to-top__ring');

  /* Franja: se mueve sola y acelera / cambia de sentido con el scroll */
  var ticker = document.querySelector('.ticker');
  var track = ticker && ticker.querySelector('.ticker__track');
  var tickX = 0, tickBoost = 0, tickDir = 1, tickPaused = false, lastY = window.scrollY;
  if (track) {
    ticker.classList.add('ticker--js');
    ticker.addEventListener('mouseenter', function () { tickPaused = true; });
    ticker.addEventListener('mouseleave', function () { tickPaused = false; });
    (function loop() {
      var half = track.scrollWidth / 2;
      var speed = tickPaused ? 0.15 : 0.6;
      tickX -= (speed + tickBoost) * tickDir;
      tickBoost *= 0.92;
      if (tickX <= -half) tickX += half;
      if (tickX > 0) tickX -= half;
      track.style.transform = 'translate3d(' + tickX + 'px,0,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* Frase que se pinta palabra por palabra */
  var paint = document.querySelector('[data-paint]');
  var paintWords = [];
  if (paint) {
    (function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'pw';
            s.textContent = part;
            frag.appendChild(s);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) wrap(child);
      });
    })(paint);
    paintWords = paint.querySelectorAll('.pw');
  }

  var navLinks = {};
  document.querySelectorAll('.nav__menu a[href^="#"]:not(.btn)').forEach(function (a) {
    navLinks[a.getAttribute('href').slice(1)] = a;
  });

  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? y / max : 0;

    nav.classList.toggle('is-scrolled', y > 8);
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (ring) ring.style.strokeDashoffset = 132 - 132 * p;
    if (toTop) toTop.classList.toggle('is-on', y > 700);

    var dy = y - lastY;
    if (track && dy !== 0) {
      tickDir = dy > 0 ? 1 : -1;
      tickBoost = Math.min(Math.abs(dy) * 0.35, 14);
    }
    lastY = y;

    if (waFloat && contacto) {
      var r = contacto.getBoundingClientRect();
      var inContact = r.top < window.innerHeight * 0.6 && r.bottom > 0;
      waFloat.classList.toggle('is-hidden', y < 300 || inContact);
    }

    if (paintWords.length) {
      var pr = paint.getBoundingClientRect();
      var start = window.innerHeight * 0.85, end = window.innerHeight * 0.35;
      var prog = (start - pr.top) / (start - end + pr.height * 0.6);
      prog = Math.max(0, Math.min(1, prog));
      var lit = Math.round(prog * paintWords.length);
      for (var i = 0; i < paintWords.length; i++) paintWords[i].classList.toggle('on', i < lit);
    }

    // Sección activa en el menú
    var current = null;
    Object.keys(navLinks).forEach(function (id) {
      var s = document.getElementById(id);
      if (s && s.getBoundingClientRect().top < window.innerHeight * 0.45) current = id;
    });
    Object.keys(navLinks).forEach(function (id) { navLinks[id].classList.toggle('is-active', id === current); });

    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* =========================================================
     Efectos con el mouse (solo en computadora)
     ========================================================= */
  if (canHover) {
    /* Luz que sigue al mouse */
    document.querySelectorAll('.pillar, .diag__card, .values li').forEach(function (el) {
      el.classList.add('glow');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--gx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--gy', (e.clientY - r.top) + 'px');
      });
    });

    /* Inclinación 3D de la foto principal */
    var photo = document.querySelector('[data-tilt]');
    if (photo) {
      var frame = photo.querySelector('.frame');
      photo.addEventListener('pointermove', function (e) {
        var r = photo.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        frame.style.transform = 'rotateY(' + ((x - .5) * 10) + 'deg) rotateX(' + ((.5 - y) * 10) + 'deg)';
        frame.style.setProperty('--mx', x * 100 + '%');
        frame.style.setProperty('--my', y * 100 + '%');
      });
      photo.addEventListener('pointerleave', function () { frame.style.transform = ''; });
    }

    /* Inclinación de las tarjetas de reels */
    document.querySelectorAll('.reel').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = 'perspective(700px) rotateY(' + ((x - .5) * 14) + 'deg) rotateX(' + ((.5 - y) * 14) + 'deg) translateY(-6px)';
        card.style.setProperty('--gx', x * 100 + '%');
        card.style.setProperty('--gy', y * 100 + '%');
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });

    /* Botones magnéticos */
    document.querySelectorAll('.btn--solid, .btn--light, .wa-float, .wa-card').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        btn.style.transform = 'translate(' + x * 0.18 + 'px,' + y * 0.28 + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  /* =========================================================
     Diagnóstico rápido
     ========================================================= */
  var SITUACIONES = [
    { area: 'Derecho tributario', urg: 90, nivel: 'Urgencia alta',
      title: 'No dejes correr los plazos.',
      text: 'Las intimaciones de ARCA o de la DGR (Rentas) tienen plazos cortos. Antes de responder o pagar, revisemos si el reclamo es correcto y qué defensa tenés.',
      msg: 'me llegó una intimación de ARCA o de la DGR (Rentas)' },
    { area: 'Derecho tributario', urg: 65, nivel: 'Urgencia media',
      title: 'Hay salida, con estrategia.',
      text: 'Analizamos la deuda y las alternativas de regularización antes de adherir a cualquier plan, para no reconocer montos que podrían discutirse.',
      msg: 'tengo deudas impositivas y quiero regularizarlas' },
    { area: 'Tributario · Emprendedores', urg: 45, nivel: 'Prevención',
      title: 'Vendé tranquilo, en regla.',
      text: 'Si vendés por redes o cobrás con billeteras virtuales, el fisco ve tus movimientos. Ordenamos tu situación antes de que llegue un reclamo.',
      msg: 'vendo online y quiero saber qué obligaciones tributarias tengo' },
    { area: 'Derecho societario', urg: 35, nivel: 'Planificación',
      title: 'Empezá con la estructura correcta.',
      text: 'Elegimos juntos el tipo societario (SAS, SRL o SA) y dejamos por escrito acuerdos claros entre socios desde el día uno.',
      msg: 'quiero formar una sociedad' },
    { area: 'Derecho societario', urg: 70, nivel: 'Urgencia media',
      title: 'Un conflicto entre socios se resuelve mejor temprano.',
      text: 'Revisamos el estatuto y los acuerdos vigentes para proteger tu participación y buscar una salida antes de que escale.',
      msg: 'tengo un conflicto con un socio' },
    { area: 'Derecho laboral · Empleadores', urg: 95, nivel: 'Urgencia alta',
      title: 'Lo que respondas ahora importa.',
      text: 'Un telegrama laboral tiene plazos y efectos legales. Respondé en tiempo y forma, con asesoramiento, antes de enviar cualquier carta.',
      msg: 'recibí un telegrama de un empleado' },
    { area: 'Derecho laboral · Empleadores', urg: 55, nivel: 'Prevención',
      title: 'Desvincular bien evita juicios.',
      text: 'Antes de despedir o acordar una salida, revisamos la registración, la documentación y la forma de comunicarlo para minimizar riesgos.',
      msg: 'voy a desvincular a un empleado y quiero hacerlo bien' }
  ];
  var diag = document.querySelector('.diag');
  if (diag) {
    var card = diag.querySelector('.diag__card');
    var chips = diag.querySelectorAll('.chip');
    var dBtn = card.querySelector('.diag__btn');
    function showSit(i) {
      var s = SITUACIONES[i];
      chips.forEach(function (c, j) {
        c.classList.toggle('is-active', j === i);
        c.setAttribute('aria-selected', String(j === i));
      });
      card.querySelector('.diag__area').textContent = s.area;
      card.querySelector('.diag__urg span').textContent = s.nivel;
      card.querySelector('.diag__urg b').style.setProperty('--lvl', s.urg + '%');
      card.querySelector('.diag__title').textContent = s.title;
      card.querySelector('.diag__text').textContent = s.text;
      dBtn.href = waLink('Hola Florencia, te escribo desde tu página web: ' + s.msg + '. ¿Podemos coordinar una consulta?');
      dBtn.dataset.sit = i;
      card.classList.remove('is-swap');
      void card.offsetWidth;
      card.classList.add('is-swap');
    }
    chips.forEach(function (c) {
      c.addEventListener('click', function () { showSit(+c.getAttribute('data-sit')); });
    });
    dBtn.addEventListener('click', function () {
      track('generate_lead', { method: 'whatsapp', ubicacion: 'diagnostico', area: SITUACIONES[+dBtn.dataset.sit || 0].area });
    });
    showSit(0);
    card.classList.remove('is-swap');
  }

  /* =========================================================
     Preguntas frecuentes con apertura animada
     ========================================================= */
  document.querySelectorAll('.faq__list details, .others details').forEach(function (d) {
    var summary = d.querySelector('summary');
    var body = d.querySelector('p');
    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (d.open) {
        var h = body.offsetHeight;
        body.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 280, easing: 'ease-in' })
          .onfinish = function () { d.open = false; };
      } else {
        d.open = true;
        var h2 = body.offsetHeight;
        body.animate([{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
    });
  });

  /* =========================================================
     Aviso flotante
     ========================================================= */
  var toast = document.querySelector('.toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 4200);
  }

  /* =========================================================
     Formulario (Netlify Forms)
     ========================================================= */
  var form = document.querySelector('form[name="contacto"]');
  if (form) {
    form.elements.origen.value = ORIGEN;
    var status = form.querySelector('.form__status');

    function setError(input, msg) {
      var field = input.closest('.field');
      var old = field.querySelector('.error-msg');
      if (old) old.remove();
      field.classList.toggle('has-error', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) {
        var s = document.createElement('small');
        s.className = 'error-msg';
        s.textContent = msg;
        field.appendChild(s);
      }
    }

    function validate() {
      var ok = true;
      var n = form.elements.nombre, t = form.elements.telefono, e = form.elements.email, m = form.elements.mensaje;
      if (n.value.trim().length < 2) { setError(n, 'Ingresá tu nombre.'); ok = false; } else setError(n);
      if (!/^[0-9+()\s-]{7,}$/.test(t.value.trim())) { setError(t, 'Ingresá un número válido (solo números).'); ok = false; } else setError(t);
      if (e.value && !e.checkValidity()) { setError(e, 'Revisá el email.'); ok = false; } else setError(e);
      if (m.value.trim().length < 5) { setError(m, 'Contame brevemente tu consulta.'); ok = false; } else setError(m);
      return ok;
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!validate()) {
        var bad = form.querySelector('[aria-invalid="true"]');
        if (bad) bad.focus();
        form.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300 });
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      status.className = 'form__status';
      status.textContent = 'Enviando…';

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (res) {
        if (!res.ok) throw new Error(res.status);
        track('generate_lead', { method: 'formulario', area: form.elements.area.value, perfil: form.elements.perfil.value });
        form.reset();
        form.elements.origen.value = ORIGEN;
        status.className = 'form__status ok';
        status.textContent = '¡Gracias! Recibí tu consulta y te respondo a la brevedad.';
        showToast('✓ Consulta enviada. Te respondo a la brevedad.');
      }).catch(function () {
        status.className = 'form__status err';
        status.textContent = 'No se pudo enviar. Probá de nuevo o escribime por WhatsApp.';
      }).finally(function () { btn.disabled = false; });
    });
  }

  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
