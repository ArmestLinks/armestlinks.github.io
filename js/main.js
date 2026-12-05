(function () {
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Translations ---------- */
  const i18n = {
    en: {
      role: 'IT Infra Engineer · Cloud & DevOps',
      status: 'Open to talk',
      bio: 'Passionate about finance, blockchain and technological innovation. Currently driving cloud infrastructure and systems as a multi-certified IT Infra Engineer.',
      email: 'Send me an email',
      profile: 'Professional profile',
      cv: 'Resume / CV',
      code: 'My projects on GitHub',
      tagInfra: 'Infrastructure',
      tagFinance: 'Finance',
      tagAI: 'AI',
      note: "Let's talk about investments, technology or new ideas.",
      validUntil: 'Valid until',
      skillBadges: 'Skill badges',
      allCredly: 'View all on Credly',
      notFound: 'No such file or directory',
      notFoundText: "The page you're looking for doesn't exist or was moved.",
      goHome: 'Back to home',
      langLabel: 'Cambiar a español',
      toLight: 'Switch to light mode',
      toDark: 'Switch to dark mode'
    },
    es: {
      role: 'IT Infra Engineer · Cloud y DevOps',
      status: 'Disponible para hablar',
      bio: 'Apasionado por las finanzas, blockchain y la innovación tecnológica. Actualmente impulsando infraestructura y sistemas en la nube como IT Infra Engineer con múltiples certificaciones.',
      email: 'Envíame un email',
      profile: 'Perfil profesional',
      cv: 'Currículum / CV',
      code: 'Mis proyectos en GitHub',
      tagInfra: 'Infraestructura',
      tagFinance: 'Finanzas',
      tagAI: 'IA',
      note: '¡Hablemos de inversiones, tecnología o nuevas ideas!',
      validUntil: 'Válida hasta',
      skillBadges: 'Insignias de habilidades',
      allCredly: 'Ver todas en Credly',
      notFound: 'No existe el archivo o directorio',
      notFoundText: 'La página que buscás no existe o se movió.',
      goHome: 'Volver al inicio',
      langLabel: 'Switch to English',
      toLight: 'Cambiar a modo claro',
      toDark: 'Cambiar a modo oscuro'
    }
  };

  const langBtn = document.querySelector('.lang-toggle');
  const themeBtn = document.querySelector('.theme-toggle');

  const getLang = () => root.getAttribute('data-lang') || 'en';
  const getTheme = () => root.getAttribute('data-theme') || 'dark';

  function applyLang(lang) {
    const t = i18n[lang];
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (t[key]) el.textContent = t[key];
    });
    langBtn.setAttribute('aria-label', t.langLabel);
    themeBtn.setAttribute('aria-label', getTheme() === 'dark' ? t.toLight : t.toDark);
  }

  langBtn.addEventListener('click', () => {
    const next = getLang() === 'en' ? 'es' : 'en';
    localStorage.setItem('lang', next);
    applyLang(next);
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    history.replaceState(null, '', url);
  });

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    applyLang(getLang());
    rain.refreshColors();
  }

  themeBtn.addEventListener('click', () => {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    setTheme(next);
  });

  // Follow the system theme live, until the visitor picks one with the button
  const systemLight = matchMedia('(prefers-color-scheme: light)');
  systemLight.addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) setTheme(e.matches ? 'light' : 'dark');
  });

  applyLang(getLang());

  /* ---------- Email (assembled at runtime so scrapers can't read it) ---------- */
  document.querySelectorAll('.js-mail').forEach((a) => {
    a.href = 'mailto:' + a.dataset.u + '@' + a.dataset.d;
  });

  /* ---------- 404: show the requested path ---------- */
  document.querySelectorAll('.req-path').forEach((el) => {
    let path = location.pathname;
    try { path = decodeURIComponent(path); } catch (e) { /* malformed URL: show raw */ }
    el.textContent = path.slice(0, 80);
  });

  /* ---------- Footer year ---------- */
  const year = document.querySelector('.year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Typing effect ---------- */
  document.querySelectorAll('.typed').forEach((el) => {
    const text = el.dataset.text || '';
    if (reduceMotion) { el.textContent = text; return; }
    let i = 0;
    const tick = () => {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(tick, 90);
    };
    setTimeout(tick, 400);
  });

  /* ---------- Background code rain ---------- */
  const rain = (function () {
    const canvas = document.querySelector('.rain');
    const ctx = canvas.getContext('2d');
    const glyphs = '01$#{}[]<>/=;:アイウエオカキクケコ';
    const size = 14;
    const interval = 80;
    let drops = [];
    let fade = '';
    let glyph = '';
    let bg = '';
    let last = 0;
    let running = false;

    function refreshColors() {
      const s = getComputedStyle(root);
      fade = s.getPropertyValue('--rain-fade').trim();
      glyph = s.getPropertyValue('--rain').trim();
      bg = s.getPropertyValue('--bg').trim();
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function resize() {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      drops = Array(Math.ceil(canvas.width / size)).fill(0).map(() => Math.random() * -50);
      refreshColors();
    }

    function frame(ts) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (ts - last < interval) return;
      last = ts;
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = glyph;
      ctx.font = size + 'px monospace';
      for (let i = 0; i < drops.length; i++) {
        const y = drops[i] * size;
        if (y > 0) ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * size, y);
        if (y > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    }

    function start() {
      if (reduceMotion || running) return;
      running = true;
      requestAnimationFrame(frame);
    }
    function stop() { running = false; }

    resize();
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    start();

    return { refreshColors };
  })();
})();
