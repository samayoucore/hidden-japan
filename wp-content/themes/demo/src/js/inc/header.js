document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("header");

  if (!header) return;

  const navIndicator = document.getElementById("nav-indicator");
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));
  const mobileNavLinks = Array.from(
    document.querySelectorAll(".mobile-nav__link")
  );
  const navList = document.querySelector(".nav__list");
  const headerLogo = document.querySelector(".header__logo");

  const updateHeaderOnScroll = () => {
    header.classList.toggle("header--scrolled", window.scrollY > 40);
  };

  updateHeaderOnScroll();
  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });

  function updateIndicator(link) {
    if (!navIndicator) return;

    if (!link) {
      navIndicator.style.opacity = "0";
      return;
    }

    const wrapper = link.closest(".nav__list-wrapper");

    if (!wrapper) return;

    const rect = link.getBoundingClientRect();
    const parentRect = wrapper.getBoundingClientRect();

    navIndicator.style.opacity = "1";
    navIndicator.style.width = `${rect.width}px`;
    navIndicator.style.left = `${rect.left - parentRect.left}px`;
  }

  function getCleanPath(pathname) {
    return pathname.replace(/\/+$/, "") || "/";
  }

  function getPathSlug(pathname) {
    const cleanPath = getCleanPath(pathname);
    const lastSegment = cleanPath.split("/").pop() || "index";

    return lastSegment.replace(/\.html$/, "") || "index";
  }

  function getLinkUrl(link) {
    const href = link.getAttribute("href");

    if (
      !href ||
      href === "#" ||
      href.indexOf("tel:") === 0 ||
      href.indexOf("mailto:") === 0
    ) {
      return null;
    }

    return new URL(href, window.location.href);
  }

  function getLinkSlug(link) {
    const url = getLinkUrl(link);
    return url ? getPathSlug(url.pathname) : null;
  }

  function isServicesPage(slug) {
    return slug === "services" || slug.indexOf("services-") === 0;
  }

  function isServicesPath(pathname) {
    return getCleanPath(pathname).indexOf("/services/") === 0;
  }

  function isActiveNavigationLink(link, currentSlug, currentPath) {
    const url = getLinkUrl(link);
    const linkSlug = getLinkSlug(link);

    if (!url || !linkSlug) return false;

    if (url.hash) {
      return (
        linkSlug === currentSlug &&
        window.location.hash !== "" &&
        window.location.hash === url.hash
      );
    }

    if (linkSlug === currentSlug) return true;

    return (
      linkSlug === "services" &&
      (isServicesPage(currentSlug) || isServicesPath(currentPath))
    );
  }

  function isCurrentPageNavigationLink(link) {
    const url = getLinkUrl(link);

    return (
      url &&
      !url.hash &&
      getPathSlug(url.pathname) === getPathSlug(window.location.pathname)
    );
  }

  function scrollToPageTop() {
    const isReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: isReducedMotion ? "auto" : "smooth",
    });
  }

  function setActiveNavigation() {
    const currentPath = window.location.pathname;
    const currentSlug = getPathSlug(currentPath);
    const allMenuLinks = [...navLinks, ...mobileNavLinks];

    allMenuLinks.forEach((link) => {
      link.classList.toggle(
        "active",
        isActiveNavigationLink(link, currentSlug, currentPath)
      );
    });

    return document.querySelector(".nav__link.active");
  }

  let activeLink = setActiveNavigation();
  updateIndicator(activeLink);

  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => updateIndicator(link));
  });

  [...navLinks, ...mobileNavLinks].forEach((link) => {
    link.addEventListener("click", (event) => {
      if (!isCurrentPageNavigationLink(link)) return;

      event.preventDefault();
      scrollToPageTop();
    });
  });

  if (headerLogo) {
    headerLogo.addEventListener("click", (event) => {
      if (!isCurrentPageNavigationLink(headerLogo)) return;

      event.preventDefault();
      scrollToPageTop();
    });
  }

  if (navList) {
    navList.addEventListener("mouseleave", () => updateIndicator(activeLink));
  }

  window.addEventListener("hashchange", () => {
    activeLink = setActiveNavigation();
    updateIndicator(activeLink);
  });
});
