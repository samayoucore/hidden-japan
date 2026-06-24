document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  const revealSelector = [
    ".reveal",
    ".hero__title",
    ".hero__subtitle",
    ".hero__buttons",
    ".hj-intro-manifest__eyebrow",
    ".hj-intro-manifest__title",
    ".hj-intro-manifest__description",
    ".hj-intro-manifest__link",
    ".hj-intro-manifest__meta",
    ".hj-intro-manifest__route",
    ".hj-scene-card",
    ".services__header",
    ".projects__header",
    ".advantages__header",
    ".cooperation__header",
    ".ready-services__header",
    ".trust-section__title",
    ".reviews__header",
    ".blog-slider__header",
    ".consultation__inner",
    ".services-hero > .container > *",
    ".contacts-hero > .container > *",
    ".web-services-hero > .container > *",
    ".mobile-apps-hero > .container > *",
    ".about-hero > .container > *",
    ".kurs-hero > .container > *",
    ".custom-software-hero > .container > *",
    ".corporate-learning-hero > .container > *",
    ".nopcommerce-hero > .container > *",
    ".kurs-section__title",
    ".kurs-section__text",
    ".kurs-benefit-card",
    ".kurs-feature-card",
    ".kurs-capabilities__banner",
    ".kurs-start__viewport",
    ".kurs-start__progress",
    ".kurs-role-card",
    ".kurs-custom-panel",
    ".kurs-custom-card",
    ".kurs-custom__banner",
    ".kurs-price-card",
    ".kurs-pricing__addons article",
    ".kurs-info .blog-card",
    ".case-hero__grid",
    ".case-stack",
    ".case-content__article > h2",
    ".case-content__article > h3",
    ".case-numbered-list",
    ".case-bullet-list",
    ".case-default-list",
    ".case-figure",
    ".case-split-block",
    ".case-gray-block",
    ".case-table-card",
    ".case-info-card",
    ".case-note",
    ".case-result-card",
    ".case-video-card",
    ".case-conclusion",
    ".case-sidebar__sticky > *",
    ".service-card",
    ".advantages__item",
    ".cooperation-card",
    ".cooperation-cta",
    ".card-service",
    ".trust-card",
    ".trust-banner",
    ".web-services-cta",
    ".mobile-apps-cta",
    ".custom-software-cta",
    ".custom-software-pricing__request",
    ".import-replacement .card--dark",
    ".services-stack-card",
    ".services-faq-item",
    ".ui-facts .ui-card",
    ".web-services-card",
    ".mobile-apps-card",
    ".custom-software-card",
    ".about-trust .custom-software-role",
    ".about-experience__intro",
    ".about-experience__placeholder",
    ".about-experience__photo",
    ".about-experience__years",
    ".about-clients__content",
    ".about-client-tag",
    ".about-clients__logos",
    ".about-client-logo",
    ".corporate-learning-card",
    ".corporate-learning-price-card",
    ".corporate-learning-stack-card",
    ".corporate-learning-role",
    ".corporate-learning-cta",
    ".nopcommerce-benefit",
    ".nopcommerce-service-card",
    ".nopcommerce-price-card",
    ".nopcommerce-stack-card",
    ".nopcommerce-role",
    ".nopcommerce-cta",
    ".contacts-info-card",
    ".contacts-map",
  ].join(",");

  const revealItems = Array.from(
    document.querySelectorAll(revealSelector),
  ).filter((el) => !el.closest(".modal-overlay, .cookie-banner"));

  revealItems.forEach((el) => {
    el.classList.add("ui-reveal");
  });

  const showElement = (el) => {
    el.classList.add("show", "ui-reveal--shown");
  };

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach(showElement);
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            showElement(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0,
      },
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  const pointerCardSelector = [
    ".hj-scene-card",
    ".service-card",
    ".advantages__item",
    ".cooperation-card",
    ".cooperation-cta",
    ".card-service",
    ".trust-banner",
    ".web-services-cta",
    ".mobile-apps-cta",
    ".custom-software-cta",
    ".custom-software-pricing__request",
    ".import-replacement .card--dark",
    ".services-stack-card",
    ".ui-facts .ui-card",
    ".web-services-card",
    ".mobile-apps-card",
    ".custom-software-card",
    ".about-trust .custom-software-role",
    ".about-experience__years",
    ".corporate-learning-card",
    ".corporate-learning-stack-card",
    ".corporate-learning-role",
    ".nopcommerce-benefit",
    ".nopcommerce-service-card",
    ".nopcommerce-stack-card",
    ".nopcommerce-role",
    ".kurs-benefit-card",
    ".kurs-start-card",
    ".kurs-custom-card",
    ".kurs-role-card",
    ".kurs-price-card",
    ".kurs-pricing__addons article",
    ".case-gray-block",
    ".case-info-card",
    ".case-result-card",
    ".case-video-card",
    ".contacts-info-card",
  ].join(",");

  document.querySelectorAll(pointerCardSelector).forEach((card) => {
    card.classList.add("ui-pointer-card");
  });

  const gradientCardSelector = [
    ".cooperation-cta",
    ".trust-banner",
    ".web-services-cta",
    ".mobile-apps-cta",
    ".custom-software-cta",
    ".corporate-learning-cta",
    ".nopcommerce-cta",
    ".case-conclusion",
    ".kurs-custom__banner",
    ".custom-software-pricing__request",
    ".import-replacement .card--dark",
  ].join(",");

  document.querySelectorAll(gradientCardSelector).forEach((card) => {
    card.classList.add("ui-pointer-card", "ui-gradient-card");
  });

  const gradientFlowSelector = [
    ".kurs-capabilities__banner",
  ].join(",");

  document.querySelectorAll(gradientFlowSelector).forEach((card) => {
    card.classList.add("ui-gradient-flow-card");
  });

  const graySurfaceSelector = [
    ".service-card",
    ".ready-services__showcase",
    ".trust-card:not(.trust-card--white)",
    ".cooperation-card",
    ".import-replacement .card:not(.card--dark)",
    ".consultation-section",
    ".projects-page .consultation-section > .container",
    ".projects__item--more",
    ".services-stack",
    ".custom-software-page .projects",
    ".custom-software-services",
    ".custom-software-pricing",
    ".custom-software-stack",
    ".ui-facts .ui-card",
    ".custom-software-card",
    ".custom-software-role",
    ".about-experience__intro",
    ".about-experience__placeholder",
    ".about-experience__years",
    ".about-clients__content",
    ".about-clients__logos",
    ".corporate-learning-page .projects",
    ".corporate-learning-pricing",
    ".corporate-learning-stack",
    ".corporate-learning-card",
    ".corporate-learning-role",
    ".nopcommerce-services",
    ".nopcommerce-pricing",
    ".nopcommerce-stack",
    ".nopcommerce-benefit",
    ".nopcommerce-role",
    ".kurs-benefit-card",
    ".kurs-feature-card",
    ".kurs-custom-panel",
    ".kurs-role-card",
    ".kurs-price-card",
    ".kurs-pricing__addons article",
    ".case-stack",
    ".case-figure",
    ".case-gray-block",
    ".case-info-card",
    ".case-toc",
    ".case-side-cta",
    ".mobile-apps-page .projects",
    ".mobile-apps-priorities",
    ".mobile-apps-card",
    ".mobile-apps-service-card",
    ".mobile-apps-price-card",
    ".mobile-apps-pricing__note",
    ".mobile-apps-role",
    ".web-services-page .projects",
    ".web-services-types",
    ".web-services-quality",
    ".web-services-needs__grid .web-services-card",
    ".web-services-price-card",
    ".web-services-role",
    ".contacts-info-card",
    ".contacts-feedback",
  ].join(",");

  const graySurfaces = Array.from(
    document.querySelectorAll(graySurfaceSelector),
  ).filter(
    (surface) =>
      !surface.closest(".services-cycle") &&
      !surface.matches(".projects-page .consultation-section"),
  );

  graySurfaces.forEach((surface) => {
    surface.classList.add("ui-gray-surface");
  });

  if (!finePointer.matches || reduceMotion.matches) {
    return;
  }

  document.querySelectorAll(".ui-pointer-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;

      card.style.setProperty("--ui-cursor-x", `${x.toFixed(2)}%`);
      card.style.setProperty("--ui-cursor-y", `${y.toFixed(2)}%`);
    });
  });

  let areGraySurfacesActive = false;

  const setGraySurfacesActive = (isActive) => {
    if (areGraySurfacesActive === isActive) return;

    areGraySurfacesActive = isActive;
    graySurfaces.forEach((surface) => {
      surface.classList.toggle("is-gray-surface-active", isActive);
    });
  };

  const updateGraySurfaceCursor = (event) => {
    graySurfaces.forEach((surface) => {
      const rect = surface.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      surface.style.setProperty("--ui-cursor-x", `${x.toFixed(1)}px`);
      surface.style.setProperty("--ui-cursor-y", `${y.toFixed(1)}px`);
    });
  };

  document.addEventListener("pointermove", (event) => {
    if (!event.target.closest || !event.target.closest(".ui-gray-surface")) {
      setGraySurfacesActive(false);
      return;
    }

    updateGraySurfaceCursor(event);
    setGraySurfacesActive(true);
  });

  document.addEventListener("pointerleave", () => {
    setGraySurfacesActive(false);
  });
});
