document.addEventListener("DOMContentLoaded", function () {
  var article = document.querySelector("[data-case-article]");
  var toc = document.querySelector("[data-case-toc]");
  var headings = article ? Array.prototype.slice.call(article.querySelectorAll("h2")) : [];
  var tocLinks = [];

  function createHeadingId(index) {
    return "case-section-" + (index + 1);
  }

  function buildToc() {
    if (!toc) return;

    toc.innerHTML = "";

    if (!headings.length) {
      var empty = document.createElement("p");
      empty.className = "case-toc__empty";
      empty.textContent = "Lorem ipsum dolor";
      toc.appendChild(empty);
      return;
    }

    headings.forEach(function (heading, index) {
      if (!heading.id) {
        heading.id = createHeadingId(index);
      }

      var link = document.createElement("a");
      link.className = "case-toc__link";
      link.href = "#" + heading.id;
      link.textContent = heading.textContent.trim();

      link.addEventListener("click", function (event) {
        event.preventDefault();
        var top = heading.getBoundingClientRect().top + window.pageYOffset - 118;
        window.scrollTo({
          top: top,
          behavior: "smooth",
        });
      });

      toc.appendChild(link);
      tocLinks.push(link);
    });
  }

  function updateActiveTocLink() {
    if (!headings.length || !tocLinks.length) return;

    var activeIndex = 0;
    var scrollLine = window.pageYOffset + 140;

    headings.forEach(function (heading, index) {
      var headingTop = heading.getBoundingClientRect().top + window.pageYOffset;

      if (headingTop <= scrollLine) {
        activeIndex = index;
      }
    });

    tocLinks.forEach(function (link, index) {
      link.classList.toggle("is-active", index === activeIndex);
    });
  }

  buildToc();
  updateActiveTocLink();

  window.addEventListener("scroll", updateActiveTocLink);
  window.addEventListener("resize", updateActiveTocLink);

  var heroImage = document.querySelector(".case-hero__image img");
  var contentImages = article ? Array.prototype.slice.call(article.querySelectorAll("img")) : [];

  if (heroImage) {
    heroImage.addEventListener("dragstart", function (event) {
      event.preventDefault();
    });
  }

  contentImages.forEach(function (image) {
    image.addEventListener("dragstart", function (event) {
      event.preventDefault();
    });
  });

  var videoModal = document.querySelector("[data-case-video-modal]");
  var videoFrame = document.querySelector("[data-case-video-frame]");
  var videoClose = document.querySelector("[data-case-video-close]");
  var videoCloseTimer;
  var imageModal = document.querySelector("[data-case-image-modal]");
  var imageModalImage = document.querySelector("[data-case-image-modal-img]");
  var imageClose = document.querySelector("[data-case-image-close]");
  var imageCloseTimer;

  function getRutubeEmbedSrc(videoId) {
    if (!videoId) return "";
    if (videoId.indexOf("http") === 0) return videoId;
    return "https://rutube.ru/play/embed/" + videoId + "?autoplay=1";
  }

  function openVideo(videoId) {
    if (!videoModal || !videoFrame) return;

    clearTimeout(videoCloseTimer);
    videoFrame.src = getRutubeEmbedSrc(videoId);
    videoModal.style.display = "flex";
    window.requestAnimationFrame(function () {
      videoModal.classList.add("is-open");
    });
    document.body.style.overflow = "hidden";
  }

  function closeVideo() {
    if (!videoModal || !videoFrame || !videoModal.classList.contains("is-open")) return;

    videoModal.classList.remove("is-open");
    document.body.style.overflow = "";
    clearTimeout(videoCloseTimer);

    videoCloseTimer = setTimeout(function () {
      if (!videoModal.classList.contains("is-open")) {
        videoModal.style.display = "none";
        videoFrame.src = "";
      }
    }, 320);
  }

  function openImage(image) {
    if (!imageModal || !imageModalImage || !image) return;

    clearTimeout(imageCloseTimer);
    imageModalImage.src = image.currentSrc || image.src;
    imageModalImage.alt = image.alt || "";
    imageModal.style.display = "flex";
    window.requestAnimationFrame(function () {
      imageModal.classList.add("is-open");
    });
    document.body.style.overflow = "hidden";
  }

  function closeImage() {
    if (!imageModal || !imageModalImage || !imageModal.classList.contains("is-open")) return;

    imageModal.classList.remove("is-open");
    document.body.style.overflow = "";
    clearTimeout(imageCloseTimer);

    imageCloseTimer = setTimeout(function () {
      if (!imageModal.classList.contains("is-open")) {
        imageModal.style.display = "none";
        imageModalImage.src = "";
        imageModalImage.alt = "";
      }
    }, 320);
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-case-video-id]");
    var imageTrigger = event.target.closest(".case-content__article img");

    if (trigger) {
      event.preventDefault();
      openVideo(trigger.getAttribute("data-case-video-id"));
      return;
    }

    if (imageTrigger) {
      event.preventDefault();
      openImage(imageTrigger);
      return;
    }

    if (event.target === videoModal) {
      closeVideo();
    }

    if (event.target === imageModal || event.target.classList.contains("case-image-modal__inner")) {
      closeImage();
    }
  });

  if (videoClose) {
    videoClose.addEventListener("click", closeVideo);
  }

  if (imageClose) {
    imageClose.addEventListener("click", closeImage);
  }

  window.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeVideo();
      closeImage();
    }
  });
});
