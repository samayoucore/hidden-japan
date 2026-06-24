document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".custom-software-stack__tags").forEach((stack) => {
    const section = stack.closest(".custom-software-stack");
    const hasCards = section && section.querySelector(".services-stack-card");
    const items = Array.from(stack.children).filter((item) => item.tagName.toLowerCase() === "span");

    if (hasCards || items.length < 2 || stack.classList.contains("is-marquee")) {
      return;
    }

    const track = document.createElement("div");
    const group = document.createElement("div");

    track.className = "custom-software-stack__marquee-track";
    group.className = "custom-software-stack__marquee-group";

    items.forEach((item) => group.appendChild(item));

    const clone = group.cloneNode(true);
    clone.classList.add("custom-software-stack__marquee-group--clone");

    track.appendChild(group);
    track.appendChild(clone);
    stack.appendChild(track);
    stack.classList.add("is-marquee");
  });
});
