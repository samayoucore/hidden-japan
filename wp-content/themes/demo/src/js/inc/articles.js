document.addEventListener("DOMContentLoaded", function () {
  var root = document.querySelector("[data-articles-catalog]");
  if (!root) return;

  var perPage = {
    articles: 15,
    videos: 8,
  };

  var state = {
    view: "articles",
    query: "",
    page: {
      articles: 1,
      videos: 1,
    },
  };

  var searchInput = root.querySelector("[data-articles-search]");
  var searchClear = root.querySelector("[data-articles-search-clear]");
  var searchBox = searchInput ? searchInput.closest(".articles-search") : null;
  var switchNode = root.querySelector("[data-articles-switch]");
  var switchIndicator = root.querySelector("[data-articles-switch-indicator]");
  var switchButtons = Array.prototype.slice.call(
    root.querySelectorAll("[data-articles-view]"),
  );
  var panels = {
    articles: root.querySelector('[data-articles-panel="articles"]'),
    videos: root.querySelector('[data-articles-panel="videos"]'),
  };
  var lists = {
    articles: root.querySelector('[data-articles-list="articles"]'),
    videos: root.querySelector('[data-articles-list="videos"]'),
  };
  var emptyNodes = {
    articles: root.querySelector('[data-articles-empty="articles"]'),
    videos: root.querySelector('[data-articles-empty="videos"]'),
  };
  var paginationNodes = {
    articles: root.querySelector('[data-articles-pagination="articles"]'),
    videos: root.querySelector('[data-articles-pagination="videos"]'),
  };
  var panelTimer;

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/ё/g, "е")
      .trim();
  }

  function getItems(view) {
    if (!lists[view]) return [];
    return Array.prototype.slice.call(
      lists[view].querySelectorAll("[data-articles-item]"),
    );
  }

  function getSearchText(item) {
    return normalize(item.textContent || "");
  }

  function getMatchedItems(view) {
    var items = getItems(view);

    if (!state.query) {
      return items;
    }

    return items.filter(function (item) {
      return getSearchText(item).indexOf(state.query) !== -1;
    });
  }

  function updateSwitchIndicator(button) {
    if (!switchIndicator || !switchNode || !button) return;

    var rect = button.getBoundingClientRect();
    var parentRect = switchNode.getBoundingClientRect();

    switchIndicator.style.opacity = "1";
    switchIndicator.style.width = rect.width + "px";
    switchIndicator.style.left = rect.left - parentRect.left + "px";
  }

  function updatePaginationProgress(view) {
    var pagination = paginationNodes[view];
    if (!pagination || !pagination.classList.contains("is-visible")) return;

    var progress = pagination.querySelector(
      ".articles-pagination__progress",
    );
    var thumb = pagination.querySelector(
      ".articles-pagination__progress-thumb",
    );
    var active = pagination.querySelector(
      ".articles-pagination__number.is-active",
    );
    var numbers = pagination.querySelectorAll(".articles-pagination__number");

    if (!progress || !thumb || !active || !numbers.length) return;

    var progressRect = progress.getBoundingClientRect();
    var activeRect = active.getBoundingClientRect();
    var activeCenter =
      activeRect.left - progressRect.left + activeRect.width / 2;
    var thumbWidth = Math.max(
      72,
      Math.min(320, (progressRect.width / numbers.length) * 0.86),
    );
    var thumbLeft = Math.max(
      0,
      Math.min(progressRect.width - thumbWidth, activeCenter - thumbWidth / 2),
    );

    thumb.style.width = thumbWidth + "px";
    thumb.style.left = thumbLeft + "px";
  }

  function renderPagination(view, totalPages) {
    var pagination = paginationNodes[view];
    if (!pagination) return;

    if (totalPages <= 1) {
      pagination.innerHTML = "";
      pagination.classList.remove("is-visible");
      return;
    }

    var currentPage = state.page[view];
    var html =
      '<div class="articles-pagination__progress">' +
      '<span class="articles-pagination__progress-thumb"></span>' +
      "</div>" +
      '<div class="articles-pagination__controls">' +
      '<div class="articles-pagination__side articles-pagination__side--prev">';

    if (currentPage > 1) {
      html +=
        '<button class="articles-pagination__arrow" type="button" data-articles-page-prev aria-label="Lorem ipsum">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M13.5 5L8.5 11L13.5 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        "</button>";
    }

    html +=
      "</div>" +
      '<div class="articles-pagination__numbers">';

    for (var index = 1; index <= totalPages; index += 1) {
      html +=
        '<button class="articles-pagination__number' +
        (index === currentPage ? " is-active" : "") +
        '" type="button" data-articles-page-number="' +
        index +
        '"' +
        (index === currentPage ? ' aria-current="page"' : "") +
        ">" +
        index +
        "</button>";
    }

    html +=
      "</div>" +
      '<div class="articles-pagination__side articles-pagination__side--next">';

    if (currentPage < totalPages) {
      html +=
        '<button class="articles-pagination__arrow" type="button" data-articles-page-next aria-label="Lorem ipsum">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M8.5 5L13.5 11L8.5 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        "</button>";
    }

    html += "</div></div>";

    pagination.innerHTML = html;
    pagination.classList.add("is-visible");

    window.requestAnimationFrame(function () {
      updatePaginationProgress(view);
    });
  }

  function applyView(view) {
    var allItems = getItems(view);
    var matchedItems = getMatchedItems(view);
    var totalPages = Math.max(
      1,
      Math.ceil(matchedItems.length / perPage[view]),
    );

    if (state.page[view] > totalPages) {
      state.page[view] = totalPages;
    }

    var start = (state.page[view] - 1) * perPage[view];
    var visibleItems = matchedItems.slice(start, start + perPage[view]);

    allItems.forEach(function (item) {
      item.classList.add("is-hidden");
    });

    visibleItems.forEach(function (item) {
      item.classList.remove("is-hidden");
    });

    if (emptyNodes[view]) {
      emptyNodes[view].classList.toggle(
        "is-visible",
        matchedItems.length === 0,
      );
    }

    renderPagination(view, matchedItems.length ? totalPages : 0);
  }

  function applyAllViews() {
    applyView("articles");
    applyView("videos");
  }

  function setView(view) {
    if (!panels[view] || state.view === view) return;

    var previousView = state.view;
    var previousPanel = panels[previousView];
    var nextPanel = panels[view];

    state.view = view;

    switchButtons.forEach(function (button) {
      var isActive = button.getAttribute("data-articles-view") === view;
      button.classList.toggle("is-active", isActive);

      if (isActive) {
        updateSwitchIndicator(button);
      }
    });

    clearTimeout(panelTimer);

    if (previousPanel) {
      previousPanel.classList.remove("is-active");
      previousPanel.classList.add("is-leaving");
      previousPanel.setAttribute("aria-hidden", "true");
    }

    panelTimer = setTimeout(function () {
      if (previousPanel) {
        previousPanel.classList.remove("is-leaving");
      }

      nextPanel.classList.add("is-active");
      nextPanel.setAttribute("aria-hidden", "false");
      updatePaginationProgress(view);
    }, 220);
  }

  function setSearchValue(value) {
    state.query = normalize(value);
    state.page.articles = 1;
    state.page.videos = 1;

    if (searchBox) {
      searchBox.classList.toggle("has-value", state.query.length > 0);
    }

    applyAllViews();
  }

  switchButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setView(button.getAttribute("data-articles-view"));
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      setSearchValue(searchInput.value);
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener("click", function () {
      searchInput.value = "";
      searchInput.focus();
      setSearchValue("");
    });
  }

  root.addEventListener("click", function (event) {
    var pagination = event.target.closest(".articles-pagination");
    if (!pagination) return;

    var view = pagination.getAttribute("data-articles-pagination");
    var matchedItems = getMatchedItems(view);
    var totalPages = Math.max(
      1,
      Math.ceil(matchedItems.length / perPage[view]),
    );
    var numberButton = event.target.closest("[data-articles-page-number]");
    var prevButton = event.target.closest("[data-articles-page-prev]");
    var nextButton = event.target.closest("[data-articles-page-next]");

    if (numberButton) {
      state.page[view] = parseInt(
        numberButton.getAttribute("data-articles-page-number"),
        10,
      );
    } else if (prevButton) {
      state.page[view] = Math.max(1, state.page[view] - 1);
    } else if (nextButton) {
      state.page[view] = Math.min(totalPages, state.page[view] + 1);
    } else {
      return;
    }

    applyView(view);

    if (panels[view]) {
      var top =
        panels[view].getBoundingClientRect().top + window.pageYOffset - 120;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: "smooth",
      });
    }
  });

  window.addEventListener("resize", function () {
    var activeButton = switchButtons.filter(function (button) {
      return button.getAttribute("data-articles-view") === state.view;
    })[0];

    updateSwitchIndicator(activeButton);
    updatePaginationProgress(state.view);
  });

  applyAllViews();
  updateSwitchIndicator(switchButtons[0]);
});
