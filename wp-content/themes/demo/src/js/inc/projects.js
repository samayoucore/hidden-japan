document.addEventListener("DOMContentLoaded", function () {
  var root = document.querySelector("[data-projects-filter]");
  if (!root) return;

  // Local fixture data:
  // var optionsByMode = {
  //   work: [
  //     { label: "Lorem ipsum", value: "mobile" },
  //     { label: "Lorem ipsum", value: "web" },
  //     { label: "Lorem ipsum", value: "software" },
  //   ],
  //   industry: [
  //     { label: "Lorem ipsum", value: "industry" },
  //     { label: "Lorem ipsum", value: "retail" },
  //     { label: "Lorem ipsum", value: "medicine" },
  //     { label: "Lorem ipsum", value: "education" },
  //   ],
  // };

  // WordPress data source
  var optionsByMode = window.uiProjectsFilters || {
    "case-type": [],
    tags: [],
  };

  var modeButtons = Array.prototype.slice.call(
    root.querySelectorAll("[data-projects-mode]"),
  );
  var modeNode = root.querySelector(".projects-filter__mode");
  var modeIndicator = root.querySelector("[data-projects-mode-indicator]");
  var optionsNode = root.querySelector("[data-projects-options]");
  var cards = Array.prototype.slice.call(
    root.querySelectorAll("[data-project-card]"),
  );
  var modeSelectNode = document.createElement("div");

  modeSelectNode.className =
    "projects-filter__select projects-filter__select--mode";
  modeSelectNode.setAttribute("data-projects-mode-select", "");

  if (modeNode) {
    modeNode.appendChild(modeSelectNode);
  }

  // Local setup
  // WordPress setup
  var activeModeButton =
    modeButtons.filter(function (button) {
      return button.classList.contains("is-active");
    })[0] || modeButtons[0];

  var state = {
    mode: activeModeButton
      ? activeModeButton.getAttribute("data-projects-mode")
      : "case-type",
    selected: [],
  };

  function closeSelects(exceptNode) {
    Array.prototype.slice
      .call(root.querySelectorAll(".projects-filter__select.is-open"))
      .forEach(function (selectNode) {
        if (selectNode !== exceptNode) {
          selectNode.classList.remove("is-open");
        }
      });
  }

  function toggleSelect(selectNode) {
    var isOpen = selectNode.classList.contains("is-open");
    closeSelects(selectNode);
    selectNode.classList.toggle("is-open", !isOpen);
  }

  function getModeLabel() {
    var activeButton = modeButtons.filter(function (button) {
      return button.getAttribute("data-projects-mode") === state.mode;
    })[0];

    return activeButton ? activeButton.textContent.trim() : "";
  }

  function getActiveModeButton() {
    return modeButtons.filter(function (button) {
      return button.getAttribute("data-projects-mode") === state.mode;
    })[0];
  }

  function updateModeIndicator(button) {
    if (!modeIndicator) return;

    if (!modeNode || !button || !button.offsetParent) {
      modeIndicator.style.opacity = "0";
      return;
    }

    var rect = button.getBoundingClientRect();
    var parentRect = modeNode.getBoundingClientRect();

    modeIndicator.style.opacity = "1";
    modeIndicator.style.width = rect.width + "px";
    modeIndicator.style.left = rect.left - parentRect.left + "px";
  }

  function getOptionLabel(value) {
    var options = optionsByMode[state.mode] || [];
    var option = options.filter(function (item) {
      return item.value === value;
    })[0];

    return option ? option.label : "";
  }

  function getOptionsLabel() {
    if (!state.selected.length) {
      return "Lorem";
    }

    if (state.selected.length === 1) {
      return getOptionLabel(state.selected[0]);
    }

    return "Lorem: " + state.selected.length;
  }

  function getCardValues(card) {
    var value = card.getAttribute("data-" + state.mode) || "";
    return value.split(/\s+/).filter(Boolean);
  }

  function renderModeSelect() {
    var html =
      '<button class="projects-filter__select-trigger" type="button" data-projects-select-trigger>' +
      getModeLabel() +
      "</button>" +
      '<div class="projects-filter__select-menu">';

    modeButtons.forEach(function (button) {
      var mode = button.getAttribute("data-projects-mode");
      html +=
        '<button type="button" data-projects-mode-mobile="' +
        mode +
        '"' +
        (mode === state.mode ? ' class="is-active"' : "") +
        ">" +
        button.textContent.trim() +
        "</button>";
    });

    html += "</div>";
    modeSelectNode.innerHTML = html;
  }

  function renderOptions() {
    var options = optionsByMode[state.mode] || [];
    var html = '<button type="button" data-projects-option="all"';
    var selectHtml =
      '<div class="projects-filter__select projects-filter__select--options">' +
      '<button class="projects-filter__select-trigger" type="button" data-projects-select-trigger>' +
      getOptionsLabel() +
      "</button>" +
      '<div class="projects-filter__select-menu">';

    if (!state.selected.length) {
      html += ' class="is-active"';
    }

    html += ">Lorem</button>";
    selectHtml += html;

    options.forEach(function (option) {
      var isActive = state.selected.indexOf(option.value) !== -1;
      html +=
        '<button type="button" data-projects-option="' +
        option.value +
        '"' +
        (isActive ? ' class="is-active"' : "") +
        ">" +
        option.label +
        (isActive ? '<span class="projects-filter__remove">×</span>' : "") +
        "</button>";

      selectHtml +=
        '<button type="button" data-projects-option="' +
        option.value +
        '"' +
        (isActive ? ' class="is-active"' : "") +
        ">" +
        option.label +
        (isActive ? '<span class="projects-filter__remove">×</span>' : "") +
        "</button>";
    });

    selectHtml += "</div></div>";
    optionsNode.innerHTML = html + selectHtml;
  }

  function applyFilter() {
    cards.forEach(function (card) {
      var isVisible =
        !state.selected.length ||
        getCardValues(card).some(function (value) {
          return state.selected.indexOf(value) !== -1;
        });

      card.classList.toggle("is-hidden", !isVisible);

      if (!isVisible) {
        var video = card.querySelector("video");
        if (video) {
          video.pause();
          video.currentTime = 0;
        }
      }
    });
  }

  function setMode(mode) {
    state.mode = mode;
    state.selected = [];

    modeButtons.forEach(function (button) {
      button.classList.toggle(
        "is-active",
        button.getAttribute("data-projects-mode") === mode,
      );
    });

    renderModeSelect();
    renderOptions();
    applyFilter();
    updateModeIndicator(getActiveModeButton());
  }

  modeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setMode(button.getAttribute("data-projects-mode"));
    });
  });

  modeSelectNode.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-projects-select-trigger]");

    if (trigger) {
      toggleSelect(modeSelectNode);
      return;
    }

    var button = event.target.closest("[data-projects-mode-mobile]");
    if (!button) return;

    setMode(button.getAttribute("data-projects-mode-mobile"));
    closeSelects();
  });

  optionsNode.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-projects-select-trigger]");

    if (trigger) {
      toggleSelect(trigger.closest(".projects-filter__select"));
      return;
    }

    var button = event.target.closest("[data-projects-option]");
    if (!button) return;

    var value = button.getAttribute("data-projects-option");
    var options = optionsByMode[state.mode] || [];

    if (value === "all") {
      state.selected = [];
    } else {
      var index = state.selected.indexOf(value);

      if (index === -1) {
        state.selected.push(value);
      } else {
        state.selected.splice(index, 1);
      }

      if (options.length > 1 && state.selected.length === options.length) {
        state.selected = [];
      }
    }

    renderOptions();
    applyFilter();
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest("[data-projects-filter]")) {
      closeSelects();
    }
  });

  window.addEventListener("resize", function () {
    updateModeIndicator(getActiveModeButton());
  });

  cards.forEach(function (card) {
    var video = card.querySelector("video");
    var image = card.querySelector(".projects-case-card__image");

    if (image) {
      card.addEventListener("mousemove", function (event) {
        if (card.classList.contains("is-hidden")) return;

        var rect = card.getBoundingClientRect();
        var shiftLimit = 8;
        var shiftX =
          -(((event.clientX - rect.left) / rect.width - 0.5) * shiftLimit * 2);
        var shiftY =
          -(((event.clientY - rect.top) / rect.height - 0.5) * shiftLimit * 2);

        card.style.setProperty(
          "--projects-card-image-x",
          shiftX.toFixed(2) + "px",
        );
        card.style.setProperty(
          "--projects-card-image-y",
          shiftY.toFixed(2) + "px",
        );
      });

      card.addEventListener("mouseleave", function () {
        card.style.setProperty("--projects-card-image-x", "0px");
        card.style.setProperty("--projects-card-image-y", "0px");
      });
    }

    if (!video) return;

    card.addEventListener("mouseenter", function () {
      if (card.classList.contains("is-hidden")) return;
      video.play().catch(function () {});
    });

    card.addEventListener("mouseleave", function () {
      video.pause();
      video.currentTime = 0;
    });
  });

  renderModeSelect();
  renderOptions();
  applyFilter();
  updateModeIndicator(getActiveModeButton());
});
