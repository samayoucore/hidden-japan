document.addEventListener("DOMContentLoaded", function () {
  var faq = document.querySelector(".services-faq");
  if (!faq) return;

  var items = Array.prototype.slice.call(
    faq.querySelectorAll(".services-faq-item")
  );

  function setItemState(item, isOpen) {
    var button = item.querySelector(".services-faq-item__button");
    var panel = item.querySelector(".services-faq-item__panel");
    if (!button || !panel) return;

    item.classList.toggle("is-open", isOpen);
    panel.style.maxHeight = isOpen ? panel.scrollHeight + "px" : "0px";
  }

  items.forEach(function (item) {
    setItemState(item, false);

    var button = item.querySelector(".services-faq-item__button");
    if (!button) return;

    button.addEventListener("click", function () {
      var shouldOpen = !item.classList.contains("is-open");

      items.forEach(function (otherItem) {
        setItemState(otherItem, false);
      });

      if (shouldOpen) {
        setItemState(item, true);
      }
    });
  });

  window.addEventListener("resize", function () {
    items.forEach(function (item) {
      if (item.classList.contains("is-open")) {
        setItemState(item, true);
      }
    });
  });
});
