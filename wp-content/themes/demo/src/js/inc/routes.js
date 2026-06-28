document.addEventListener("DOMContentLoaded", () => {
  initRoutesCatalog();
  initRouteProgram();
});

function initRoutesCatalog() {
  const catalog = document.querySelector("[data-routes-catalog]");

  if (!catalog) return;

  const categoryButtons = Array.from(
    catalog.querySelectorAll("[data-route-filter]")
  );
  const moodButtons = categoryButtons.filter(
    (button) => button.getAttribute("data-route-filter") !== "all"
  );
  const allButton = categoryButtons.find(
    (button) => button.getAttribute("data-route-filter") === "all"
  );
  const durationButtons = Array.from(
    catalog.querySelectorAll("[data-route-duration]")
  );
  const resetButtons = Array.from(catalog.querySelectorAll("[data-route-reset]"));
  const cards = Array.from(catalog.querySelectorAll("[data-route-card]"));
  const emptyState = catalog.querySelector("[data-route-empty]");
  const params = new URLSearchParams(window.location.search);
  const categoryValues = moodButtons.map((button) =>
    button.getAttribute("data-route-filter")
  );
  const durationValues = durationButtons.map((button) =>
    button.getAttribute("data-route-duration")
  );

  let activeCategories = parseParamList(params.get("mood"), categoryValues);
  let activeDurations = parseParamList(params.get("duration"), durationValues);

  function parseParamList(value, allowedValues) {
    if (!value || value === "all") return [];

    return value
      .split(",")
      .map((item) => item.trim())
      .filter((item, index, list) => {
        return (
          allowedValues.indexOf(item) !== -1 && list.indexOf(item) === index
        );
      });
  }

  function normalizeFilters() {
    if (activeCategories.length >= categoryValues.length) {
      activeCategories = [];
    }

    if (activeDurations.length >= durationValues.length) {
      activeDurations = [];
    }
  }

  function setPressed() {
    normalizeFilters();

    if (allButton) {
      const isAllActive = activeCategories.length === 0;
      allButton.classList.toggle("is-active", isAllActive);
      allButton.setAttribute("aria-pressed", isAllActive ? "true" : "false");
    }

    moodButtons.forEach((button) => {
      const value = button.getAttribute("data-route-filter");
      const isActive = activeCategories.indexOf(value) !== -1;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    durationButtons.forEach((button) => {
      const value = button.getAttribute("data-route-duration");
      const isActive = activeDurations.indexOf(value) !== -1;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  function updateUrl() {
    const nextParams = new URLSearchParams();

    if (activeCategories.length) {
      nextParams.set("mood", activeCategories.join(","));
    }

    if (activeDurations.length) {
      nextParams.set("duration", activeDurations.join(","));
    }

    const query = nextParams.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}`;
    window.history.replaceState({}, "", nextUrl);
  }

  function hideCard(card) {
    card.hidden = true;
    card.classList.remove("is-filtering-in");
  }

  function showCard(card) {
    const wasHidden = card.hidden;

    card.hidden = false;

    if (!wasHidden) return;

    card.classList.add("is-filtering-in");

    window.requestAnimationFrame(() => {
      card.classList.remove("is-filtering-in");
    });
  }

  function applyFilters() {
    let visibleCount = 0;

    setPressed();

    cards.forEach((card) => {
      const categories = (card.getAttribute("data-categories") || "").split(" ");
      const duration = card.getAttribute("data-duration");
      const categoryMatch =
        activeCategories.length === 0 ||
        activeCategories.some((category) => categories.indexOf(category) !== -1);
      const durationMatch =
        activeDurations.length === 0 || activeDurations.indexOf(duration) !== -1;
      const isVisible = categoryMatch && durationMatch;

      if (isVisible) {
        visibleCount += 1;
        showCard(card);
      } else {
        hideCard(card);
      }
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }

    updateUrl();
  }

  function toggleValue(list, value) {
    const index = list.indexOf(value);

    if (index === -1) {
      list.push(value);
      return;
    }

    list.splice(index, 1);
  }

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.getAttribute("data-route-filter") || "all";

      if (category === "all") {
        activeCategories = [];
      } else {
        toggleValue(activeCategories, category);
      }

      applyFilters();
    });
  });

  durationButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const duration = button.getAttribute("data-route-duration") || "";
      toggleValue(activeDurations, duration);
      applyFilters();
    });
  });

  resetButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCategories = [];
      activeDurations = [];
      applyFilters();
    });
  });

  applyFilters();
}

function initRouteProgram() {
  const program = document.querySelector("[data-route-program]");

  if (!program) return;

  const days = Array.from(program.querySelectorAll("[data-route-day]"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!days.length) return;

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          days.forEach((day) => day.classList.remove("is-active"));
          entry.target.classList.add("is-active");
        });
      },
      {
        root: null,
        rootMargin: "-35% 0px -45% 0px",
        threshold: 0.1,
      }
    );

    days.forEach((day) => observer.observe(day));
  }

  if (reduceMotion.matches) {
    program.style.setProperty("--route-program-progress", "100%");
    return;
  }

  let ticking = false;

  function updateProgress() {
    const rect = program.getBoundingClientRect();
    const viewportAnchor = window.innerHeight * 0.55;
    const total = Math.max(rect.height - window.innerHeight * 0.38, 1);
    const progress = Math.min(
      Math.max((viewportAnchor - rect.top) / total, 0),
      1
    );

    program.style.setProperty("--route-program-progress", `${progress * 100}%`);
    ticking = false;
  }

  function requestProgressUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateProgress);
  }

  requestProgressUpdate();
  window.addEventListener("scroll", requestProgressUpdate, { passive: true });
  window.addEventListener("resize", requestProgressUpdate);
}
