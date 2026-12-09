/* LAYON FILMS · interações */
(() => {
  'use strict';

  // Número oficial (apresentação comercial): (31) 9 9293 2034
  const WHATSAPP = '5531992932034';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isDesktop = () => innerWidth > 960;

  root.classList.remove('no-js');
  root.classList.add('js');

  /* ---------------------------------------------------------- WhatsApp */
  $$('[data-wa]').forEach(a => {
    a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}`;
  });

  /* ---------------------------------------------------------- Conversão Google Ads: clique em qualquer link do WhatsApp */
  // Delegação: cobre os links criados no HTML, o botão flutuante, o do player e o da montagem da cobertura
  document.addEventListener('click', e => {
    const link = e.target.closest && e.target.closest('a[href*="wa.me"]');
    if (!link) return;
    try {
      // Sem URL: só registra a conversão; o link abre normalmente em outra aba
      if (typeof gtag_report_conversion === 'function') gtag_report_conversion();
    } catch (err) { /* a medição nunca deve impedir o contato */ }
  });

  /* ---------------------------------------------------------- Abertura */
  const intro = $('#intro');
  const start = () => {
    document.body.classList.add('is-ready');
    if (intro) {
      intro.classList.add('is-done');
      setTimeout(() => intro.remove(), 1400);
    }
  };
  if (reduceMotion || !intro) start();
  else {
    let done = false;
    const go = () => { if (!done) { done = true; start(); } };
    // Mostra a marca por um instante, sem prender o visitante
    window.addEventListener('load', () => setTimeout(go, 600), { once: true });
    setTimeout(go, 2200);
  }

  /* ---------------------------------------------------------- Divisão de títulos em palavras */
  const splitWords = el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            const inner = document.createElement('span');
            inner.style.setProperty('--i', i++);
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(el);
  };
  $$('[data-split]').forEach(splitWords);

  /* ---------------------------------------------------------- Revelações na rolagem */
  const revealTargets = $$('[data-reveal], [data-reveal-group], [data-split], [data-stack], .timeline li, .cta');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    revealTargets.forEach(el => io.observe(el));

    // Pequeno atraso em cascata para itens irmãos da galeria
    $$('.spread').forEach(s => $$('[data-reveal]', s).forEach((el, i) => el.style.setProperty('--rd', `${i * 0.12}s`)));
    $$('.timeline li').forEach((el, i) => el.style.setProperty('--rd', `${(i % 3) * 0.1}s`));
  } else {
    revealTargets.forEach(el => el.classList.add('is-in'));
  }

  /* ---------------------------------------------------------- Cabeçalho, progresso, botão flutuante, parallax */
  const header = $('#header');
  const bar = $('#progress-bar');
  const fab = $('#fab');
  const hero = $('#inicio');
  const cta = $('#contato');
  const timeline = $('#timeline');
  const parallax = reduceMotion ? [] : $$('[data-parallax]');
  let lastY = scrollY;
  let ticking = false;

  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    header.classList.toggle('is-scrolled', y > 40);
    const menuOpen = document.body.classList.contains('is-locked');
    header.classList.toggle('is-hidden', !menuOpen && y > innerHeight * 0.9 && y > lastY + 4);
    if (y < lastY - 4) header.classList.remove('is-hidden');
    lastY = y;

    if (fab && hero) {
      const heroBottom = hero.offsetTop + hero.offsetHeight * 0.75;
      const ctaRect = cta ? cta.getBoundingClientRect() : { top: Infinity, bottom: 0 };
      const ctaVisible = ctaRect.top < innerHeight * 0.8 && ctaRect.bottom > 0;
      fab.classList.toggle('is-visible', y > heroBottom && !ctaVisible);
    }

    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / (r.height || 1)));
      timeline.style.setProperty('--fill', p.toFixed(3));
    }

    parallax.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const center = r.top + r.height / 2 - innerHeight / 2;
      el.style.transform = `translate3d(0, ${(center * parseFloat(el.dataset.parallax)).toFixed(1)}px, 0)`;
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // Item ativo do menu
  const navLinks = $$('.nav a[href^="#"]');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${e.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => spy.observe(s));
  }

  /* ---------------------------------------------------------- Menu mobile */
  const burger = $('#burger');
  const menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('is-locked', open);
    header.classList.remove('is-hidden');
    if (open) header.classList.add('is-scrolled'); else onScroll();
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });
  addEventListener('resize', () => { if (isDesktop() && menu.classList.contains('is-open')) setMenu(false); });

  /* ---------------------------------------------------------- Vídeo da home */
  const heroVideo = $('#hero-video');
  const heroTc = $('#hero-tc');
  const ambient = $('#hero-ambient');
  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  if (heroVideo) {
    heroVideo.addEventListener('error', () => heroVideo.parentElement.classList.add('media-error'), true);
    heroVideo.addEventListener('timeupdate', () => { heroTc.textContent = fmt(heroVideo.currentTime); });

    if (!reduceMotion && !saveData) {
      heroVideo.preload = 'auto';
      const tryPlay = () => heroVideo.play().catch(() => {});
      tryPlay();
      // Pausa quando a home sai da tela, para poupar bateria
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => { e.isIntersecting ? tryPlay() : heroVideo.pause(); }, { threshold: 0.05 }).observe(hero);
      }
    }

    // Luz ambiente: o próprio vídeo, desfocado, banha o fundo no desktop
    if (ambient && !reduceMotion) {
      const ctx = ambient.getContext('2d', { alpha: false });
      ambient.width = 48; ambient.height = 27;
      let last = 0;
      const draw = t => {
        if (!heroVideo.paused && isDesktop() && t - last > 80) {
          last = t;
          try {
            ctx.drawImage(heroVideo, 0, 0, ambient.width, ambient.height);
            ambient.classList.add('is-on');
          } catch (err) { /* quadro ainda indisponível */ }
        }
        requestAnimationFrame(draw);
      };
      heroVideo.addEventListener('playing', () => requestAnimationFrame(draw), { once: true });
    }
  }

  /* ---------------------------------------------------------- Filmes: prévia e carrossel */
  const cards = $$('.film-card');
  const loadPreview = v => { if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.preload = 'metadata'; } };
  const startPreview = card => {
    if (reduceMotion || saveData) return;
    const v = $('video', card);
    loadPreview(v);
    v.play().then(() => card.classList.add('is-previewing')).catch(() => {});
  };
  const stopPreview = card => {
    const v = $('video', card);
    v.pause();
    card.classList.remove('is-previewing');
  };

  cards.forEach(card => {
    const v = $('video', card);
    v.addEventListener('error', () => card.classList.add('media-error'));
    if (canHover) {
      card.addEventListener('mouseenter', () => startPreview(card));
      card.addEventListener('mouseleave', () => stopPreview(card));
    }
    card.addEventListener('click', () => openFilm(card));
  });

  // No celular, o filme centralizado no carrossel toca em silêncio
  const rails = $$('.film-rail');
  if (!canHover && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        const card = $('.film-card', e.target);
        if (e.intersectionRatio > 0.75) startPreview(card); else stopPreview(card);
      });
    }, { threshold: [0, 0.75, 1] });
    $$('.film').forEach(f => io.observe(f));
  }
  rails.forEach(rail => {
    const railBar = $('.rail-progress span', rail.parentElement);
    if (!railBar) return;
    rail.addEventListener('scroll', () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const p = max > 0 ? rail.scrollLeft / max : 0;
      railBar.style.transform = `translateX(${p * 199}%)`;
    }, { passive: true });
  });

  /* ---------------------------------------------------------- Drone em tela cheia */
  const drone = $('#drone');
  const droneVideo = $('#drone-video');
  if (drone && droneVideo) {
    const conn = navigator.connection || {};
    const slow = saveData || /(^|-)2g|3g/.test(conn.effectiveType || '');
    const longSide = Math.max(innerWidth, innerHeight) * (devicePixelRatio || 1);
    const pick = () => (slow || longSide < 1300) ? droneVideo.dataset.srcSd : droneVideo.dataset.srcHd;
    const load = () => { if (!droneVideo.getAttribute('src')) { droneVideo.src = pick(); droneVideo.preload = 'auto'; } };
    const play = () => { load(); droneVideo.play().then(() => droneVideo.classList.add('is-playing')).catch(() => {}); };
    droneVideo.addEventListener('playing', () => droneVideo.classList.add('is-playing'));
    droneVideo.addEventListener('error', () => droneVideo.classList.remove('is-playing'));
    if ('IntersectionObserver' in window) {
      // Carrega um pouco antes de chegar e só toca enquanto está na tela
      new IntersectionObserver(([e]) => { if (e.isIntersecting) load(); }, { rootMargin: '600px 0px' }).observe(drone);
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !reduceMotion && !saveData) play(); else droneVideo.pause();
      }, { threshold: 0.2 }).observe(drone);
    } else if (!reduceMotion && !saveData) play();

    const full = $('#drone-full');
    if (full) full.addEventListener('click', () => {
      // Tela cheia sempre na versão em alta
      if (droneVideo.dataset.srcHd && !droneVideo.src.endsWith(droneVideo.dataset.srcHd)) {
        const t = droneVideo.currentTime || 0;
        droneVideo.src = droneVideo.dataset.srcHd;
        droneVideo.addEventListener('loadedmetadata', () => { droneVideo.currentTime = t; }, { once: true });
      }
      droneVideo.play().then(() => droneVideo.classList.add('is-playing')).catch(() => {});
      const fs = droneVideo.requestFullscreen || droneVideo.webkitRequestFullscreen || droneVideo.webkitEnterFullscreen;
      const fallback = () => window.open(droneVideo.dataset.srcHd, '_blank', 'noopener');
      if (fs) { try { const r = fs.call(droneVideo); if (r && r.catch) r.catch(fallback); } catch (err) { fallback(); } } else fallback();
      if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
    });
  }

  /* ---------------------------------------------------------- Modais (base) */
  let lastFocus = null;
  const openModal = m => {
    lastFocus = document.activeElement;
    m.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => m.classList.add('is-open'));
    $('[data-close]', m).focus({ preventScroll: true });
  };
  const closeModal = m => {
    m.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => { m.hidden = true; }, 400);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  const trapFocus = (m, e) => {
    const f = $$('button, video, [href]', m).filter(el => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const swipe = (el, onLeft, onRight) => {
    let x0 = null, y0 = null;
    el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) (dx < 0 ? onLeft : onRight)();
      x0 = null;
    }, { passive: true });
  };

  /* ---------------------------------------------------------- Player de filmes */
  const filmModal = $('#film-modal');
  const modalVideo = $('#modal-video');
  const modalCaption = $('#modal-caption');
  let films = [];
  let filmIndex = 0;

  function setFilm(i) {
    filmIndex = (i + films.length) % films.length;
    const card = films[filmIndex];
    const v = $('video', card);
    modalVideo.poster = v.poster;
    modalVideo.src = v.dataset.src;
    modalCaption.textContent = card.dataset.title;
    modalVideo.muted = false;
    modalVideo.play().catch(() => {});
  }
  // Anterior e próximo navegam apenas entre os filmes da mesma fileira
  function openFilm(card) {
    films = $$('.film-card', card.closest('.film-rail'));
    cards.forEach(stopPreview);
    if (heroVideo) heroVideo.pause();
    if (droneVideo) droneVideo.pause();
    openModal(filmModal);
    setFilm(films.indexOf(card));
  }
  const closeFilm = () => {
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideo.load();
    closeModal(filmModal);
  };
  modalVideo.addEventListener('error', () => { if (modalVideo.getAttribute('src')) modalCaption.textContent = 'Não foi possível carregar este filme agora.'; });
  $('[data-close]', filmModal).addEventListener('click', closeFilm);
  $('[data-prev]', filmModal).addEventListener('click', () => setFilm(filmIndex - 1));
  $('[data-next]', filmModal).addEventListener('click', () => setFilm(filmIndex + 1));
  filmModal.addEventListener('click', e => { if (e.target === filmModal) closeFilm(); });
  swipe(filmModal, () => setFilm(filmIndex + 1), () => setFilm(filmIndex - 1));

  /* ---------------------------------------------------------- Visualizador de fotos */
  const lightbox = $('#lightbox');
  const lbImg = $('#lightbox-img');
  const lbCount = $('#lightbox-count');
  let photos = [];
  let photoIndex = 0;

  const setPhoto = i => {
    photoIndex = (i + photos.length) % photos.length;
    const p = photos[photoIndex];
    lbImg.style.opacity = '0';
    const src = p.currentSrc && p.currentSrc.includes('/full/') ? p.currentSrc : p.src;
    const show = () => { lbImg.style.transition = 'opacity .5s'; lbImg.style.opacity = '1'; };
    lbImg.onload = show;
    lbImg.onerror = show;
    lbImg.src = src;
    lbImg.alt = p.alt;
    lbCount.textContent = `${String(photoIndex + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
    // Pré-carrega a próxima
    const next = new Image(); next.src = photos[(photoIndex + 1) % photos.length].src;
  };
  $$('[data-lightbox]').forEach(img => {
    const fig = img.closest('figure');
    fig.setAttribute('tabindex', '0');
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', `Ampliar fotografia: ${img.alt}`);
    const open = () => {
      photos = $$('[data-lightbox]', img.closest('section'));
      openModal(lightbox);
      setPhoto(photos.indexOf(img));
    };
    fig.addEventListener('click', open);
    fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  $('[data-close]', lightbox).addEventListener('click', () => closeModal(lightbox));
  $('[data-prev]', lightbox).addEventListener('click', () => setPhoto(photoIndex - 1));
  $('[data-next]', lightbox).addEventListener('click', () => setPhoto(photoIndex + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox || e.target.classList.contains('modal-stage')) closeModal(lightbox); });
  swipe(lightbox, () => setPhoto(photoIndex + 1), () => setPhoto(photoIndex - 1));

  addEventListener('keydown', e => {
    const m = [filmModal, lightbox].find(x => !x.hidden);
    if (!m) return;
    if (e.key === 'Escape') m === filmModal ? closeFilm() : closeModal(lightbox);
    if (e.key === 'Tab') trapFocus(m, e);
    if (m === lightbox && e.key === 'ArrowRight') setPhoto(photoIndex + 1);
    if (m === lightbox && e.key === 'ArrowLeft') setPhoto(photoIndex - 1);
  });

  /* ---------------------------------------------------------- Galeria: ver mais */
  const moreBtn = $('#gallery-toggle');
  const more = $('#gallery-more');
  if (moreBtn && more) {
    moreBtn.addEventListener('click', () => {
      const open = more.classList.toggle('is-open');
      moreBtn.setAttribute('aria-expanded', String(open));
      moreBtn.textContent = open ? 'Ver menos fotos' : 'Ver mais fotos';
      if (!open) moreBtn.scrollIntoView({ block: 'center' });
      onScroll();
    });
  }

  /* ---------------------------------------------------------- Monte a sua cobertura */
  const build = $('#cobertura-form');
  if (build) {
    const cta = $('#b-cta');
    const summary = $('#b-summary');
    const dateEl = $('#b-date');
    const placeEl = $('#b-place');
    const emptyText = 'Marque o que você gostaria de ter. Se ainda não sabe, sem problema, conversamos.';
    const list = arr => arr.length < 2 ? arr.join('') : `${arr.slice(0, -1).join(', ')} e ${arr[arr.length - 1]}`;
    const esc = t => t.replace(/[<>&"]/g, '');
    const fmtDate = v => { const [y, m, d] = v.split('-'); return y && m && d ? `${d}/${m}/${y}` : ''; };
    const now = new Date();
    dateEl.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const update = () => {
      const items = $$('input[name="item"]:checked', build).map(i => i.value);
      const date = dateEl.value ? fmtDate(dateEl.value) : '';
      const place = placeEl.value.trim();
      let msg = 'Olá, Layon! Montei a minha cobertura pelo site da Layon Films.';
      if (items.length) msg += ` Quero ${list(items)}.`;
      if (date) msg += ` A data do meu casamento é ${date}.`;
      if (place) msg += ` Será em ${place}.`;
      msg += ' Podemos conversar sobre o meu evento?';
      cta.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
      if (!items.length && !date && !place) { summary.textContent = emptyText; return; }
      const parts = [];
      if (items.length) parts.push(`<b>${list(items)}</b>`);
      if (date) parts.push(`data <b>${date}</b>`);
      if (place) parts.push(`local <b>${esc(place)}</b>`);
      summary.innerHTML = `Sua cobertura: ${parts.join(' · ')}.`;
    };
    build.addEventListener('input', update);
    build.addEventListener('change', update);
    build.addEventListener('submit', e => e.preventDefault());
    update();
  }

  /* ---------------------------------------------------------- Luz que acompanha o cursor nos cards */
  if (canHover && !reduceMotion) {
    $$('[data-spot]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------------------------------------------------------- Imagens ausentes */
  $$('img').forEach(img => {
    const fail = () => { const box = img.closest('figure, .arch, .why-bg, .cta-bg'); if (box) box.classList.add('media-error'); };
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) fail();
    img.addEventListener('error', fail);
  });

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
