document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  const revealSelector = [
    ".reveal",
    ".hero__title",
    ".hero__subtitle",
    ".hero__buttons",
    ".hj-intro-manifest__header",
    ".hj-intro-tab",
    ".hj-intro-panel",
    ".route-mixer__shell",
    ".cooperation__header",
    ".cooperation-step",
    ".route-of-month",
    ".projects__header",
    ".projects-lab-card",
    ".route-control__main",
    ".route-control-card",
    ".route-control__checklist article",
    ".reviews__header",
    ".review-card",
    ".routes-hero__content",
    ".routes-hero__meta",
    ".routes-catalog__header",
    ".routes-filter",
    ".route-featured",
    ".route-card",
    ".routes-atmosphere__content",
    ".routes-atmosphere__cards",
    ".routes-cta__panel",
    ".route-hero__content",
    ".route-intro__copy",
    ".route-intro__artifact",
    ".route-section-heading",
    ".route-fact",
    ".route-day",
    ".route-map__scheme",
    ".route-gallery__item",
    ".route-includes__panel",
    ".route-fit__grid article",
    ".route-price__card",
    ".route-similar__grid article",
    ".route-final__panel",
  ].join(",");

  const revealItems = Array.from(
    document.querySelectorAll(revealSelector)
  ).filter((el) => !el.closest(".modal-overlay"));

  revealItems.forEach((el) => {
    el.classList.add("ui-reveal");
  });

  const showElement = (el, options = {}) => {
    if (options.instant) {
      el.classList.add("ui-reveal--instant");
    }

    el.classList.add("show", "ui-reveal--shown");
  };

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach(showElement);
  } else {
    const isInViewport = (el) => {
      const rect = el.getBoundingClientRect();

      return rect.bottom >= 0 && rect.top <= window.innerHeight;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            showElement(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0,
      }
    );

    revealItems.forEach((el) => observer.observe(el));

    const showVisibleItems = () => {
      revealItems.forEach((el) => {
        if (!el.classList.contains("ui-reveal--shown") && isInViewport(el)) {
          showElement(el, { instant: true });
          observer.unobserve(el);
        }
      });
    };

    requestAnimationFrame(showVisibleItems);
    window.addEventListener("load", () => requestAnimationFrame(showVisibleItems), {
      once: true,
    });
    window.setTimeout(showVisibleItems, 160);
  }

  const pointerCardSelector = [
    ".hj-intro-tab",
    ".route-mixer-chip",
    ".route-mixer-result",
    ".cooperation-step",
    ".route-of-month",
    ".projects-lab-card",
    ".route-control-card",
    ".review-card",
    ".route-featured",
    ".route-card",
    ".routes-cta__panel",
    ".route-final__panel",
    ".route-fact",
    ".route-day",
    ".route-gallery__item",
    ".route-fit__grid article",
    ".route-price__card",
    ".route-similar__grid article",
  ].join(",");

  document.querySelectorAll(pointerCardSelector).forEach((card) => {
    card.classList.add("ui-pointer-card");

    if (!finePointer.matches) return;

    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;

      card.style.setProperty("--ui-cursor-x", `${x}%`);
      card.style.setProperty("--ui-cursor-y", `${y}%`);
    });
  });
});
