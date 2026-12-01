/* Florencia Velazques A. · Abogada — comportamiento del sitio */
(function () {
  'use strict';

  var WA_NUMBER = '5493876570793';
  document.documentElement.classList.add('js');

  /* ---------- Origen de la visita (para medir de dónde llegan las consultas) ----------
     Prioridad: parámetros UTM > referrer > "directo". Se guarda durante la sesión.
     Link recomendado para la bio de Instagram:
       https://abogadaflorenciavelazques.com.ar/?utm_source=instagram&utm_medium=bio      */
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

  /* ---------- Links de WhatsApp con mensaje prearmado ---------- */
  document.querySelectorAll('[data-wa]').forEach(function (el) {
    var area = el.getAttribute('data-area');
    var text = 'Hola Florencia, te escribo desde tu página web.' +
      (area ? ' Quisiera hacer una consulta sobre ' + area + '.' : ' Quisiera hacer una consulta.');
    el.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
    el.target = '_blank';
    el.rel = 'noopener';
    el.addEventListener('click', function () {
      track('generate_lead', { method: 'whatsapp', ubicacion: el.getAttribute('data-wa'), area: area || '' });
    });
  });

  document.querySelectorAll('[data-track]').forEach(function (el) {
    el.addEventListener('click', function () {
      track('click_contacto', { canal: el.getAttribute('data-track') });
    });
  });
  document.querySelectorAll('.reel').forEach(function (el) {
    el.addEventListener('click', function () { track('ver_reel', { url: el.href }); });
  });

  /* ---------- Menú móvil ---------- */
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

  /* ---------- Navbar con borde al hacer scroll + sección activa ---------- */
  var nav = document.getElementById('nav');
  var waFloat = document.querySelector('.wa-float');
  var contacto = document.getElementById('contacto');
  function onScroll() {
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
    if (waFloat && contacto) {
      var r = contacto.getBoundingClientRect();
      // Ocultar el botón flotante en el hero y cuando la sección de contacto está en pantalla
      var inContact = r.top < window.innerHeight * 0.6 && r.bottom > 0;
      waFloat.classList.toggle('is-hidden', window.scrollY < 300 || inContact);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    var links = {};
    document.querySelectorAll('.nav__menu a[href^="#"]:not(.btn)').forEach(function (a) {
      links[a.getAttribute('href').slice(1)] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var link = links[en.target.id];
        if (link && en.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('is-active'); });
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spy.observe(s);
    });

    /* Aparición suave de elementos */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Formulario (Netlify Forms) ---------- */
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
      if (!validate()) { var bad = form.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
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
      }).catch(function () {
        status.className = 'form__status err';
        status.textContent = 'No se pudo enviar. Probá de nuevo o escribime por WhatsApp.';
      }).finally(function () { btn.disabled = false; });
    });
  }

  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
