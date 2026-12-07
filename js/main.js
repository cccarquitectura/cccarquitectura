/* CCC Arquitectura · comportamiento del sitio (sin dependencias) */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('js');

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Abrir el sitio con doble clic (file://): los enlaces a carpetas necesitan index.html --- */
  if (location.protocol === 'file:') {
    $$('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (h && !/^(https?:|mailto:|tel:|#)/.test(h) && /\/(#.*)?$/.test(h)) {
        a.setAttribute('href', h.replace(/\/(#.*)?$/, function (m, hash) { return '/index.html' + (hash || ''); }));
      }
    });
  }

  /* --- Imágenes que no se cargan desde img/: se prueba la copia de la web antigua --- */
  function fixImg(img) {
    if (img.dataset && img.dataset.wp && !img.dataset.fb) { img.dataset.fb = '1'; img.src = img.dataset.wp; }
  }
  $$('img').forEach(function (img) { if (img.complete && img.naturalWidth === 0) fixImg(img); });

  /* --- Cabecera --- */
  var hdr = $('#hdr');
  if (hdr) {
    var solidAlways = hdr.getAttribute('data-solid') === '1';
    var onScroll = function () { hdr.classList.toggle('is-solid', solidAlways || window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var burger = $('.burger', hdr);
    var setMenu = function (open) {
      hdr.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      d.body.style.overflow = open ? 'hidden' : '';
    };
    if (burger) {
      burger.addEventListener('click', function () { setMenu(!hdr.classList.contains('menu-open')); });
      $$('.nav a', hdr).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
      window.addEventListener('resize', function () { if (window.innerWidth > 1020) setMenu(false); });
    }

    $$('.sub-toggle', hdr).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var li = btn.parentNode, open = !li.classList.contains('is-open');
        li.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    d.addEventListener('click', function (e) {
      if (window.innerWidth <= 1020) return;
      $$('.has-sub.is-open', hdr).forEach(function (li) {
        if (!li.contains(e.target)) { li.classList.remove('is-open'); $('.sub-toggle', li).setAttribute('aria-expanded', 'false'); }
      });
    });
  }

  /* --- Aparición al hacer scroll --- */
  try {
    var items = $$('.reveal, .reveal--img');
    $$('[data-stagger]').forEach(function (group) {
      $$('.reveal', group).forEach(function (el, i) { el.style.setProperty('--d', (i * 0.09).toFixed(2) + 's'); });
    });
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add('is-in'); });
    }
  } catch (err) {
    $$('.reveal, .reveal--img').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* --- Pase de imágenes en la cabecera (El estudio) --- */
  $$('[data-slides]').forEach(function (box) {
    var imgs = $$('img', box);
    if (imgs.length < 2) return;
    var i = 0, timer = null;
    imgs[0].classList.add('is-on');
    function go(n) {
      var prev = imgs[i];
      i = (n + imgs.length) % imgs.length;
      if (prev === imgs[i]) return;
      imgs.forEach(function (im) { im.classList.remove('is-prev'); });
      prev.classList.remove('is-on'); prev.classList.add('is-prev');
      imgs[i].classList.add('is-on');
      if (imgs[i].loading === 'lazy') imgs[i].loading = 'eager';
      setTimeout(function () { prev.classList.remove('is-prev'); }, 1900);
    }
    function auto() { if (reduce) return; clearInterval(timer); timer = setInterval(function () { go(i + 1); }, 6500); }
    var host = box.closest('.phero') || box.parentNode;
    var p = host.querySelector('[data-prev]'), nx = host.querySelector('[data-next]');
    if (p) p.addEventListener('click', function () { go(i - 1); auto(); });
    if (nx) nx.addEventListener('click', function () { go(i + 1); auto(); });
    auto();
  });

  /* --- Paralaje suave --- */
  var para = $$('[data-parallax]');
  if (para.length && !reduce) {
    var ticking = false;
    var run = function () {
      ticking = false;
      var vh = window.innerHeight;
      para.forEach(function (el) {
        var box = el.parentNode.getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) return;
        var off = (box.top + box.height / 2 - vh / 2) * -0.12;
        var lim = box.height * 0.07;
        el.style.transform = 'translate3d(0,' + Math.max(-lim, Math.min(lim, off)).toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* --- Paneles de servicios --- */
  var svc = $('.svc');
  if (svc) {
    var panels = $$('.svc__item', svc);
    var act = function (p) { panels.forEach(function (x) { x.classList.toggle('is-active', x === p); }); };
    var desk = window.matchMedia('(min-width: 901px)');
    panels.forEach(function (p) {
      p.addEventListener('mouseenter', function () { if (desk.matches) act(p); });
      p.addEventListener('focusin', function () { act(p); });
      p.addEventListener('click', function () { if (desk.matches) act(p); });
    });
    if (!$('.svc__item.is-active', svc)) act(panels[0]);
  }

  /* --- Filtro del portafolio --- */
  var filters = $('.filters');
  if (filters) {
    var tiles = $$('.mason__i');
    $$('button', filters).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', filters).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var f = b.getAttribute('data-f');
        tiles.forEach(function (t) { t.hidden = !(f === 'all' || t.getAttribute('data-svc') === f); });
      });
    });
  }

  /* --- Lightbox --- */
  var links = $$('[data-lb]');
  if (links.length) {
    var ic = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
    var lb = d.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Galería de imágenes');
    lb.innerHTML =
      '<span class="lb__count" aria-hidden="true"></span>' +
      '<button class="lb__close" type="button" aria-label="Cerrar">' + ic('<path d="M5 5l14 14M19 5L5 19"/>') + '</button>' +
      '<button class="lb__prev" type="button" aria-label="Anterior">' + ic('<path d="M15 5l-7 7 7 7"/>') + '</button>' +
      '<button class="lb__next" type="button" aria-label="Siguiente">' + ic('<path d="M9 5l7 7-7 7"/>') + '</button>' +
      '<figure class="lb__fig"><img class="lb__img" alt=""><figcaption class="lb__cap"></figcaption></figure>';
    d.body.appendChild(lb);
    var lbImg = $('.lb__img', lb), lbCap = $('.lb__cap', lb), lbCount = $('.lb__count', lb);
    var group = [], idx = 0, opener = null;

    var load = function (a) {
      lbImg.removeAttribute('data-fb');
      lbImg.dataset.wp = a.getAttribute('data-wp') || '';
      lbImg.onerror = function () { fixImg(lbImg); };
      lbImg.src = a.getAttribute('href');
      var im = $('img', a);
      lbImg.alt = im ? im.alt : '';
      lbCap.textContent = a.getAttribute('data-cap') || '';
    };
    var show = function (i) {
      idx = (i + group.length) % group.length;
      load(group[idx]);
      lbCount.textContent = (idx + 1) + ' / ' + group.length;
      var multi = group.length > 1;
      $('.lb__prev', lb).style.display = $('.lb__next', lb).style.display = multi ? '' : 'none';
    };
    var open = function (a) {
      var g = a.closest('[data-gallery]') || d;
      group = $$('[data-lb]', g).filter(function (x) { return !x.closest('[hidden]'); });
      opener = a;
      lb.classList.add('is-open');
      d.body.style.overflow = 'hidden';
      show(group.indexOf(a));
      $('.lb__close', lb).focus();
    };
    var close = function () {
      lb.classList.remove('is-open');
      d.body.style.overflow = '';
      lbImg.removeAttribute('src');
      if (opener) opener.focus();
    };
    links.forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); open(a); });
    });
    $('.lb__close', lb).addEventListener('click', close);
    $('.lb__prev', lb).addEventListener('click', function () { show(idx - 1); });
    $('.lb__next', lb).addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    d.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'Tab') {
        var f = $$('button', lb).filter(function (b) { return b.style.display !== 'none'; });
        var i = f.indexOf(d.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
  }

  /* --- Mapa: solo se carga al pulsar (privacidad) --- */
  $$('[data-map]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('.map');
      var f = d.createElement('iframe');
      f.src = btn.getAttribute('data-map');
      f.title = 'Mapa de ubicación de CCC Arquitectura';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.allowFullscreen = true;
      box.appendChild(f);
      var ph = $('.map__ph', box);
      if (ph) ph.style.display = 'none';
    });
  });

  /* --- Formulario de contacto --- */
  var form = $('#contactForm');
  if (form) {
    var status = $('.form__status', form);
    var say = function (msg, ok) { status.textContent = msg; status.className = 'form__status ' + (ok ? 'ok' : 'ko'); };
    form.addEventListener('submit', function (e) {
      var valid = true, firstBad = null;
      $$('.fld', form).forEach(function (f) {
        var i = $('input,textarea', f), bad = !i.checkValidity();
        f.classList.toggle('is-bad', bad);
        if (bad) { valid = false; firstBad = firstBad || i; }
      });
      var consent = form.elements.consent;
      if (consent && !consent.checked) { valid = false; firstBad = firstBad || consent; }
      if (!valid) {
        e.preventDefault();
        say(consent && !consent.checked ? 'Para enviar el mensaje debes aceptar la política de privacidad.' : 'Revisa los campos marcados.', false);
        if (firstBad) firstBad.focus();
        return;
      }
      var key = form.elements.access_key ? form.elements.access_key.value : '';
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });

      // Mientras no haya clave del servicio de formularios, se abre el correo del usuario.
      if (!key || /^TU_/.test(key)) {
        e.preventDefault();
        var body = 'Nombre: ' + data.name + '\nTeléfono: ' + data.phone + '\nEmail: ' + data.email + '\n\n' + data.message;
        window.location.href = 'mailto:info@cccarquitectura.com?subject=' + encodeURIComponent('Consulta desde la web') + '&body=' + encodeURIComponent(body);
        say('Se abrirá tu programa de correo para enviar el mensaje.', true);
        return;
      }

      e.preventDefault();
      var btn = $('button[type=submit]', form);
      btn.disabled = true;
      say('Enviando…', true);
      fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j.success) throw new Error(j.message || 'error');
        say('¡Gracias! Hemos recibido tu mensaje y te responderemos lo antes posible.', true);
        form.reset();
      }).catch(function () {
        say('No hemos podido enviar el mensaje. Inténtalo de nuevo o escríbenos a info@cccarquitectura.com.', false);
      }).then(function () { btn.disabled = false; });
    });
  }

  /* --- Año del pie --- */
  $$('.y').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* --- vídeos: se reproducen al verse; los servicios aparecen al avanzar el vídeo --- */
(function () {
  var vids = [].slice.call(document.querySelectorAll('video[data-autoplay]'));
  if (!vids.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  vids.forEach(function (v) {
    v.muted = true;
    if (reduce) { v.controls = true; v.preload = 'metadata'; return; }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
          else v.pause();
        });
      }, { threshold: 0.35 }).observe(v);
    } else { v.preload = 'auto'; v.play(); }
    var list = v.dataset.seq && document.getElementById(v.dataset.seq);
    if (!list) return;
    var items = [].slice.call(list.querySelectorAll('li'));
    v.addEventListener('timeupdate', function () {
      if (!v.duration) return;
      var n = Math.ceil((v.currentTime / (v.duration * 0.8)) * items.length);
      items.forEach(function (li, i) { if (i < n) li.classList.add('is-on'); });
    });
  });
})();

/* mapa: marca el contenedor como cargado */
(function () {
  [].forEach.call(document.querySelectorAll('[data-map]'), function (b) {
    b.addEventListener('click', function () { var m = b.closest('.map'); if (m) setTimeout(function () { m.classList.add('is-loaded'); }, 50); });
  });
})();
