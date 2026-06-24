document.addEventListener("DOMContentLoaded", function () {
  initKursStart();
  initKursVideoModal();
  initKursImageModal();
});

function initKursStart() {
  var section = document.querySelector("[data-kurs-start]");

  if (!section) return;

  var sticky = section.querySelector(".kurs-start__sticky");
  var track = section.querySelector("[data-kurs-start-track]");
  var progressBar = section.querySelector(".kurs-start__progress");
  var cards = Array.prototype.slice.call(
    section.querySelectorAll("[data-kurs-start-card]"),
  );

  if (!sticky || !track || !cards.length) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mobileQuery = window.matchMedia("(max-width: 991px)");

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function getScrollTop() {
    return window.pageYOffset || document.documentElement.scrollTop || 0;
  }

  function setDesktopHeight() {
    var stickyHeight = Math.max(sticky.offsetHeight, window.innerHeight);
    var scrollDistance = Math.max(
      window.innerHeight * Math.max(cards.length - 1, 1) * 0.86,
      980,
    );

    section.style.setProperty(
      "--kurs-start-height",
      Math.round(stickyHeight + scrollDistance) + "px",
    );

    return scrollDistance;
  }

  function setMobileState() {
    section.style.removeProperty("--kurs-start-height");
    section.style.setProperty("--kurs-start-progress", "1");
    track.style.setProperty("--kurs-start-x", "0px");

    cards.forEach(function (card) {
      card.classList.remove("is-active");
      card.classList.remove("is-passed");
    });

    if (progressBar) {
      progressBar.setAttribute("data-step", String(cards.length - 1));
    }
  }

  function updateStart() {
    if (mobileQuery.matches || reduceMotion.matches) {
      setMobileState();
      return;
    }

    var scrollDistance = setDesktopHeight();
    var sectionTop = section.getBoundingClientRect().top + getScrollTop();
    var rawProgress = clamp(
      (getScrollTop() - sectionTop) / scrollDistance,
      0,
      1,
    );
    var activeIndex = clamp(
      Math.round(rawProgress * (cards.length - 1)),
      0,
      cards.length - 1,
    );
    var stepProgress =
      activeIndex === cards.length - 1 ? 1 : (activeIndex + 0.5) / cards.length;

    section.style.setProperty(
      "--kurs-start-progress",
      stepProgress.toFixed(4),
    );
    track.style.setProperty("--kurs-start-x", "0px");

    cards.forEach(function (card, index) {
      card.classList.toggle("is-active", index === activeIndex);
      card.classList.toggle("is-passed", index < activeIndex);
    });

    if (progressBar) {
      progressBar.setAttribute("data-step", String(activeIndex));
    }
  }

  var ticking = false;

  function requestUpdate() {
    if (ticking) return;

    ticking = true;
    window.requestAnimationFrame(function () {
      updateStart();
      ticking = false;
    });
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  requestUpdate();
}

function initKursVideoModal() {
  var videoModal = document.querySelector("[data-kurs-video-modal]");
  var videoFrame = document.querySelector("[data-kurs-video-frame]");
  var videoPlaceholder = document.querySelector(
    "[data-kurs-video-placeholder]",
  );

  if (!videoModal || !videoFrame) return;

  function openKursVideo(trigger) {
    if (!trigger) return;

    var src = trigger.getAttribute("data-kurs-video-src") || "";
    var poster = trigger.getAttribute("data-kurs-video-poster") || "";

    videoFrame.pause();
    videoFrame.removeAttribute("src");
    videoFrame.removeAttribute("poster");
    videoFrame.load();

    if (poster) {
      videoFrame.setAttribute("poster", poster);
    }

    if (src) {
      videoFrame.style.display = "block";

      if (videoPlaceholder) {
        videoPlaceholder.style.display = "none";
        videoPlaceholder.style.backgroundImage = "";
      }

      videoFrame.setAttribute("src", src);
      videoFrame.load();
      videoFrame.play().catch(function () {});
    } else if (videoPlaceholder) {
      videoFrame.style.display = "none";
      videoPlaceholder.style.display = "flex";
      videoPlaceholder.style.backgroundImage = poster ? 'url("' + poster + '")' : "";
    }

    videoModal.classList.add("is-open");
    document.body.classList.add("kurs-video-is-open");
  }

  function closeKursVideo() {
    videoModal.classList.remove("is-open");
    document.body.classList.remove("kurs-video-is-open");
    videoFrame.pause();
    videoFrame.removeAttribute("src");
    videoFrame.load();
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-kurs-video-src], [data-kurs-video-poster]");

    if (trigger) {
      event.preventDefault();
      openKursVideo(trigger);
      return;
    }

    if (
      event.target === videoModal ||
      event.target.closest("[data-kurs-video-close]")
    ) {
      closeKursVideo();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeKursVideo();
    }
  });
}

function initKursImageModal() {
  var imageModal = document.querySelector("[data-kurs-image-modal]");
  var imageFrame = document.querySelector("[data-kurs-image-modal-img]");

  if (!imageModal || !imageFrame) return;

  function openKursImage(image) {
    var src = image.currentSrc || image.getAttribute("src") || "";

    if (!src) return;

    imageFrame.setAttribute("src", src);
    imageFrame.setAttribute("alt", image.getAttribute("alt") || "");
    imageModal.classList.add("is-open");
    document.body.classList.add("kurs-image-is-open");
  }

  function closeKursImage() {
    imageModal.classList.remove("is-open");
    document.body.classList.remove("kurs-image-is-open");
    imageFrame.removeAttribute("src");
    imageFrame.setAttribute("alt", "");
  }

  document.addEventListener("click", function (event) {
    var image = event.target.closest("[data-kurs-image-zoom]");

    if (image) {
      event.preventDefault();
      openKursImage(image);
      return;
    }

    if (
      event.target === imageModal ||
      event.target.closest("[data-kurs-image-close]")
    ) {
      closeKursImage();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeKursImage();
    }
  });
}
