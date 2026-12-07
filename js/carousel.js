(() => {
  'use strict';
  const root = document.querySelector('[data-carousel]');
  if (!root) return;
  const slides = [...root.querySelectorAll('[data-slide]')];
  if (slides.length < 2) return;
  const prevBtn = root.querySelector('[data-prev]');
  const nextBtn = root.querySelector('[data-next]');
  const dotsWrap = root.querySelector('[data-dots]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const INTERVAL = 3500;
  let index = 0;
  let paused = motion.matches;
  let hovered = false;
  let keyFocused = false;
  let timer;
  let touchStartX = null;

  const dots = [];
  if (dotsWrap) {
    slides.forEach((slide, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'carousel-dot';
      const img = slide.querySelector('img');
      btn.setAttribute('aria-label', (img && img.alt) ? img.alt : String(i + 1));
      btn.addEventListener('click', () => { show(i); schedule(); });
      dotsWrap.appendChild(btn);
      dots.push(btn);
    });
  }

  function warm(i) {
    const img = slides[(i + slides.length) % slides.length].querySelector('img');
    if (img && img.loading === 'lazy') img.loading = 'eager';
  }

  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    warm(index);
    warm(index + 1);
  }

  function schedule() {
    clearTimeout(timer);
    if (!paused && !hovered && !keyFocused && !document.hidden) {
      timer = setTimeout(() => { show(index + 1); schedule(); }, INTERVAL);
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { show(index - 1); schedule(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { show(index + 1); schedule(); });

  root.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const forward = event.key === (document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
    show(index + (forward ? 1 : -1));
    schedule();
  });

  root.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  root.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  root.addEventListener('focusin', (event) => {
    keyFocused = Boolean(event.target && event.target.matches && event.target.matches(':focus-visible'));
    schedule();
  });
  root.addEventListener('focusout', () => {
    requestAnimationFrame(() => {
      const active = document.activeElement;
      keyFocused = Boolean(root.contains(active) && active && active.matches && active.matches(':focus-visible'));
      schedule();
    });
  });

  root.addEventListener('touchstart', (event) => {
    if (event.touches.length === 1) touchStartX = event.touches[0].clientX;
  }, { passive: true });
  root.addEventListener('touchend', (event) => {
    if (touchStartX === null || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) < 40) return;
    const rtl = document.documentElement.dir === 'rtl';
    const forward = rtl ? dx > 0 : dx < 0;
    show(index + (forward ? 1 : -1));
    schedule();
  }, { passive: true });

  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { paused = motion.matches; schedule(); });
  show(0);
  schedule();
})();
