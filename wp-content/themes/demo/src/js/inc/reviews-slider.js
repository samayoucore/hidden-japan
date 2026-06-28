document.addEventListener("DOMContentLoaded", () => {
  const track = document.getElementById("sliderTrack");
  const viewport = document.getElementById("sliderViewport");
  const nextBtn = document.getElementById("nextBtn");
  const prevBtn = document.getElementById("prevBtn");
  const pagination = document.getElementById("pagination");

  if (!track || !viewport || !nextBtn || !prevBtn || !pagination) return;

  const originalCards = Array.from(track.querySelectorAll(".review-card"));
  if (originalCards.length === 0) return;

  const cardCount = originalCards.length;
  const gap = 18;

  originalCards.forEach((card) => {
    track.appendChild(card.cloneNode(true));
  });
  [...originalCards].reverse().forEach((card) => {
    track.insertBefore(card.cloneNode(true), track.firstChild);
  });

  let currentIndex = cardCount;
  let isDragging = false;
  let startX, startTranslate;
  let isTransitioning = false;

  function initDots() {
    pagination.innerHTML = "";
    for (let i = 0; i < cardCount; i++) {
      const dot = document.createElement("div");
      dot.className = "dot";
      dot.addEventListener("click", () => {
        if (isTransitioning) return;
        currentIndex = i + cardCount;
        updateSlider();
      });
      pagination.appendChild(dot);
    }
  }

  function updateSlider(withAnimation = true) {
    isTransitioning = withAnimation;
    const cardWidth = track.querySelector(".review-card").offsetWidth;

    if (withAnimation) {
      track.classList.remove("no-transition");
      track.style.transition = "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)";
    } else {
      track.classList.add("no-transition");
      track.style.transition = "none";
    }

    const offset = currentIndex * (cardWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;
    updateDots();
  }

  function updateDots() {
    const dots = pagination.querySelectorAll(".dot");
    let activeIdx = (currentIndex - cardCount) % cardCount;
    if (activeIdx < 0) activeIdx = cardCount + activeIdx;

    dots.forEach((dot, i) => {
      dot.className = "dot";
      const dist = Math.abs(i - activeIdx);
      if (i === activeIdx) dot.classList.add("is-active");
      else if (dist === 1) dot.classList.add("is-near-1");
      else if (dist === 2) dot.classList.add("is-near-2");
    });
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

    track.classList.add("grabbing", "no-transition");
  }

  function dragMove(e) {
    if (!isDragging) return;

    const x = e.type.includes("mouse") ? e.pageX : e.touches[0].clientX;
    const walk = x - startX;

    if (e.type === "touchmove") {
      if (Math.abs(walk) > 5) {
        if (e.cancelable) e.preventDefault();
      }
    }

    track.style.transform = `translateX(${startTranslate + walk}px)`;
  }

  function dragEnd() {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove("grabbing");
    const cardWidth = track.querySelector(".review-card").offsetWidth + gap;
    const style = window.getComputedStyle(track);
    const matrix = new WebKitCSSMatrix(style.transform);

    currentIndex = Math.round(Math.abs(matrix.m41) / cardWidth);
    updateSlider();
  }

  viewport.addEventListener("mousedown", dragStart);
  window.addEventListener("mousemove", dragMove);
  window.addEventListener("mouseup", dragEnd);
  viewport.addEventListener("touchstart", dragStart);
  window.addEventListener("touchmove", dragMove);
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

  initDots();
  updateSlider(false);
});
