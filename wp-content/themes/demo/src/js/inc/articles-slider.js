document.addEventListener("DOMContentLoaded", () => {
  const track = document.getElementById("blogTrack");
  const viewport = document.getElementById("blogViewport");
  const nextBtn = document.getElementById("blogNext");
  const prevBtn = document.getElementById("blogPrev");

  if (!track || !viewport || !nextBtn || !prevBtn) return;

  const originalCards = Array.from(track.querySelectorAll(".blog-card"));
  if (originalCards.length === 0) return;

  const cardCount = originalCards.length;
  const gap = 20;

  originalCards.forEach((card) => track.appendChild(card.cloneNode(true)));
  [...originalCards].reverse().forEach((card) => {
    track.insertBefore(card.cloneNode(true), track.firstChild);
  });

  let currentIndex = cardCount;
  let isDragging = false;
  let startX, startTranslate;
  let isTransitioning = false;

  function updateSlider(withAnimation = true) {
    isTransitioning = withAnimation;
    const cardWidth = track.querySelector(".blog-card").offsetWidth;

    if (withAnimation) {
      track.classList.remove("no-transition");
      track.style.transition = "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)";
    } else {
      track.classList.add("no-transition");
      track.style.transition = "none";
    }

    const offset = currentIndex * (cardWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;
  }

  track.addEventListener("transitionend", () => {
    isTransitioning = false;
    if (currentIndex >= cardCount * 2) {
      currentIndex = cardCount;
      updateSlider(false);
    }
    if (currentIndex < cardCount) {
      currentIndex = currentIndex + cardCount;
      updateSlider(false);
    }
  });

  function dragStart(e) {
    if (isTransitioning) return;
    isDragging = true;
    startX = e.type.includes("mouse") ? e.pageX : e.touches[0].clientX;
    const style = window.getComputedStyle(track);
    const matrix = new WebKitCSSMatrix(style.transform);
    startTranslate = matrix.m41;
    track.classList.add("no-transition");
  }

  function dragMove(e) {
    if (!isDragging) return;
    const x = e.type.includes("mouse") ? e.pageX : e.touches[0].clientX;
    const walk = x - startX;
    if (e.type === "touchmove" && Math.abs(walk) > 5 && e.cancelable) {
      e.preventDefault();
    }
    track.style.transform = `translateX(${startTranslate + walk}px)`;
  }

  function dragEnd() {
    if (!isDragging) return;
    isDragging = false;
    const cardWidth = track.querySelector(".blog-card").offsetWidth + gap;
    const style = window.getComputedStyle(track);
    const matrix = new WebKitCSSMatrix(style.transform);
    currentIndex = Math.round(Math.abs(matrix.m41) / cardWidth);
    updateSlider();
  }

  viewport.addEventListener("mousedown", dragStart);
  window.addEventListener("mousemove", dragMove);
  window.addEventListener("mouseup", dragEnd);
  viewport.addEventListener("touchstart", dragStart, { passive: false });
  window.addEventListener("touchmove", dragMove, { passive: false });
  window.addEventListener("touchend", dragEnd);

  nextBtn.addEventListener("click", () => {
    if (!isTransitioning) {
      currentIndex++;
      updateSlider();
    }
  });
  prevBtn.addEventListener("click", () => {
    if (!isTransitioning) {
      currentIndex--;
      updateSlider();
    }
  });

  window.addEventListener("resize", () => updateSlider(false));
  updateSlider(false);
});
