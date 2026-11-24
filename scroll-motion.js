'use strict';
// Independent translate/scale properties preserve the authored collage transforms.
(() => {
  const main = document.querySelector('main');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (!main || !('IntersectionObserver' in window)) return;

  const groups = '.couple-portrait, .photo-button, .keepsake-item, .closing-medallion, .reveal-frame-container';
  const selector = `${groups}, .ornament, .small-symbol, .hanging-fixture, .rsvp-seal, .dress-fan, .portrait-flower, .closing-fan, p, h1, h2, h3, h4, blockquote, .couple-and, .fine-rule, .ornamental-rule, .swatches > div, .countdown-grid > div, form > label, fieldset, form > input, form > select, form > textarea, .button, .text-link`;
  const assetSelector = `${groups}, .ornament, .keepsake-item, .hanging-fixture, .small-symbol, .rsvp-seal, .dress-fan, .portrait-flower, .closing-fan`;

  const items = [...main.querySelectorAll(selector)].filter(el => {
    const parent = el.parentElement?.closest(groups);
    return !parent && !el.closest('.guestbook-list, #gift-details');
  });

  const rootRect = main.getBoundingClientRect();
  const rootCenterX = rootRect.left + rootRect.width / 2;

  items.forEach((el, index) => {
    el.classList.add('scroll-enter');
    if (el.matches(assetSelector)) {
      const r = el.getBoundingClientRect();
      const dx = r.width ? r.left + r.width / 2 - rootCenterX : (index % 2 ? 50 : -50);
      el.style.setProperty('--enter-x', dx < -40 ? '-18px' : dx > 40 ? '18px' : '0px');
      el.style.setProperty('--enter-y', '20px');
      el.style.setProperty('--enter-scale', '.95');
    }
  });

  const revealBatch = elements => {
    elements.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      if (Math.abs(ra.top - rb.top) > 16) return ra.top - rb.top;
      return ra.left - rb.left;
    });
    elements.forEach((el, idx) => {
      const delay = Math.min(idx * 80, 480);
      el.style.setProperty('--enter-delay', `${delay}ms`);
      el.dataset.entered = 'true';
    });
  };

  const observer = new IntersectionObserver(entries => {
    const entering = [];
    entries.forEach(({target, isIntersecting, boundingClientRect}) => {
      if (isIntersecting) {
        if (target.dataset.entered !== 'true') entering.push(target);
      } else if (
        boundingClientRect.top >= innerHeight + 60 &&
        !target.matches(':focus-within') &&
        !target.matches('input, select, textarea')
      ) {
        target.style.setProperty('--enter-delay', '0ms');
        target.dataset.entered = 'false';
      }
    });
    if (entering.length) requestAnimationFrame(() => revealBatch(entering));
  }, {threshold: .05, rootMargin: '0px 0px -24px 0px'});

  function refresh() {
    observer.disconnect();
    const active = !preference.matches && !main.inert;
    main.classList.toggle('motion-enabled', active);
    // Legacy scene transitions yield to these individually observed elements.
    main.classList.add('motion-ready');
    main.querySelectorAll('.reveal, .reveal-scale').forEach(el => el.classList.add('visible'));
    document.querySelector('#keepsake-collage')?.classList.add('in-view');
    items.forEach(el => {
      const rect = el.getBoundingClientRect();
      el.dataset.entered = !active || rect.bottom < 0 ? 'true' : 'false';
      if (active) observer.observe(el);
    });
  }

  new MutationObserver(refresh).observe(main, {attributes: true, attributeFilter: ['inert']});
  preference.addEventListener('change', refresh);
  // Keyboard navigation always reveals its destination immediately.
  main.addEventListener('focusin', e => {
    const item = e.target.closest?.('.scroll-enter');
    if (item) {
      item.style.setProperty('--enter-delay', '0ms');
      item.dataset.entered = 'true';
    }
  });
  refresh();
})();
