const hero = document.querySelector(".hero--japan");

if (hero) {
  document.body.classList.add("home-page");

  const layers = Array.from(document.querySelectorAll("[data-parallax-layer]"));
  const transitionLayer = document.querySelector("[data-transition-parallax]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canUseParallax =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !reduceMotion.matches;

  if (canUseParallax && layers.length) {
    const maxOffsetX = 18;
    const maxOffsetY = 12;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frameId = null;

    const render = () => {
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;

      layers.forEach((layer) => {
        const depth = Number(layer.dataset.depth) || 1;
        layer.style.setProperty("--parallax-x", `${currentX * depth}px`);
        layer.style.setProperty("--parallax-y", `${currentY * depth}px`);
      });

      const isMoving =
        Math.abs(targetX - currentX) > 0.02 ||
        Math.abs(targetY - currentY) > 0.02;

      frameId = isMoving ? window.requestAnimationFrame(render) : null;
    };

    const requestRender = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(render);
      }
    };

    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      const normalizedX = (event.clientX - rect.left) / rect.width - 0.5;
      const normalizedY = (event.clientY - rect.top) / rect.height - 0.5;

      targetX = normalizedX * maxOffsetX * -2;
      targetY = normalizedY * maxOffsetY * -2;
      requestRender();
    });

    hero.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      requestRender();
    });
  }

  if (transitionLayer && !reduceMotion.matches) {
    let scrollFrameId = null;

    const updateTransitionScroll = () => {
      const rect = hero.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / rect.height, 0), 1);

      transitionLayer.style.setProperty(
        "--transition-scroll-y",
        `${(progress * 34).toFixed(2)}px`,
      );
      scrollFrameId = null;
    };

    const requestTransitionScroll = () => {
      if (scrollFrameId === null) {
        scrollFrameId = window.requestAnimationFrame(updateTransitionScroll);
      }
    };

    updateTransitionScroll();
    window.addEventListener("scroll", requestTransitionScroll, {
      passive: true,
    });
  }
}
