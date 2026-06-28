document.addEventListener("DOMContentLoaded", function () {
  initIntroTabs();
  initRouteMixer();
  initCooperationFlow();
});

function initIntroTabs() {
  var root = document.querySelector("[data-intro-tabs]");
  if (!root) return;

  var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-intro-tab]"));
  var panels = Array.prototype.slice.call(root.querySelectorAll("[data-intro-panel]"));

  function activate(id) {
    tabs.forEach(function (tab) {
      var isActive = tab.getAttribute("data-intro-tab") === id;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    panels.forEach(function (panel) {
      var isActive = panel.getAttribute("data-intro-panel") === id;
      panel.classList.toggle("is-active", isActive);
      panel.hidden = !isActive;
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activate(tab.getAttribute("data-intro-tab"));
    });
  });
}

function initRouteMixer() {
  var root = document.querySelector("[data-route-mixer]");
  if (!root) return;

  var options = {
    quiet: {
      name: "тихие города",
      days: 2,
      pace: 3,
      focus: "город",
      text: "маленькие станции, локальные кафе и вечерние улицы",
    },
    night: {
      name: "ночной Токио",
      days: 2,
      pace: 2,
      focus: "ночь",
      text: "неон, бары на вторых этажах, винил и поздний рамен",
    },
    mountains: {
      name: "горные онсэны",
      days: 2,
      pace: 3,
      focus: "горы",
      text: "рёканы, горячие источники, туман и короткие тропы",
    },
    trains: {
      name: "поезда",
      days: 1,
      pace: 2,
      focus: "переезды",
      text: "окна поездов, красивые пересадки и маршруты вдоль воды",
    },
    food: {
      name: "еда и бары",
      days: 1,
      pace: 2,
      focus: "еда",
      text: "ужины без спешки, рынки утром и места с хорошим светом",
    },
    fuji: {
      name: "Фудзи",
      days: 1,
      pace: 2,
      focus: "виды",
      text: "озёра Яманаси, утренний вид и запасной план на облака",
    },
  };

  var chips = Array.prototype.slice.call(root.querySelectorAll("[data-mixer-option]"));
  var title = root.querySelector("[data-mixer-title]");
  var text = root.querySelector("[data-mixer-text]");
  var count = root.querySelector("[data-mixer-count]");
  var days = root.querySelector("[data-mixer-days]");
  var pace = root.querySelector("[data-mixer-pace]");
  var focus = root.querySelector("[data-mixer-focus]");
  var line = root.querySelector(".route-mixer-result__line");

  function getSelected() {
    var selected = chips
      .filter(function (chip) {
        return chip.classList.contains("is-active");
      })
      .map(function (chip) {
        return chip.getAttribute("data-mixer-option");
      });

    if (selected.length === 0) {
      chips[0].classList.add("is-active");
      return [chips[0].getAttribute("data-mixer-option")];
    }

    return selected;
  }

  function render() {
    var selected = getSelected();
    var selectedData = selected.map(function (id) {
      return options[id];
    });
    var totalDays = selectedData.reduce(function (sum, item) {
      return sum + item.days;
    }, 3);
    var avgPace =
      selectedData.reduce(function (sum, item) {
        return sum + item.pace;
      }, 0) / selectedData.length;
    var focusWords = selectedData
      .map(function (item) {
        return item.focus;
      })
      .filter(function (item, index, arr) {
        return arr.indexOf(item) === index;
      })
      .slice(0, 3);

    var titleText = selectedData
      .map(function (item) {
        return item.name;
      })
      .slice(0, 3)
      .join(" + ");

    title.textContent = titleText.charAt(0).toUpperCase() + titleText.slice(1);
    text.textContent =
      totalDays +
      " дней: " +
      selectedData
        .map(function (item) {
          return item.text;
        })
        .join("; ") +
      ". Мы оставим воздух между сценами, чтобы маршрут не превратился в гонку.";
    count.textContent = selected.length + "/6";
    days.textContent = totalDays + " дней";
    pace.textContent = avgPace >= 2.6 ? "медленный" : "сбалансированный";
    focus.textContent = focusWords.join(" + ");

    if (line) {
      line.innerHTML = "";
      selected.forEach(function (id) {
        var segment = document.createElement("span");
        segment.setAttribute("data-mixer-line", id);
        line.appendChild(segment);
      });
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chip.classList.toggle("is-active");
      render();
    });
  });

  render();
}

function initCooperationFlow() {
  var flow = document.querySelector(".cooperation-flow");
  if (!flow) return;

  var steps = Array.prototype.slice.call(flow.querySelectorAll(".cooperation-step"));
  if (!steps.length) return;

  flow.classList.add("is-ready");

  if (!("IntersectionObserver" in window)) {
    steps.forEach(function (step) {
      step.classList.add("is-visible");
    });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      rootMargin: "0px 0px -12% 0px",
      threshold: 0.24,
    }
  );

  steps.forEach(function (step, index) {
    step.style.setProperty("--step-delay", index * 90 + "ms");
    observer.observe(step);
  });
}
