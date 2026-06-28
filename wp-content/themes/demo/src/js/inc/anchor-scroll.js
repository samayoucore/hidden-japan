document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function normalizePath(pathname) {
    return pathname.replace(/\/+$/, "") || "/";
  }

  function isSamePage(url) {
    return (
      url.origin === window.location.origin &&
      normalizePath(url.pathname) === normalizePath(window.location.pathname)
    );
  }

  function scrollToHash(hash, shouldPushState) {
    if (!hash || hash === "#") return false;

    const target = document.getElementById(decodeURIComponent(hash.slice(1)));

    if (!target) return false;

    target.scrollIntoView({
      behavior: reduceMotion.matches ? "auto" : "smooth",
      block: "start",
    });

    if (shouldPushState) {
      window.history.pushState(null, "", hash);
    }

    return true;
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href*="#"]');

    if (!link) return;

    const url = new URL(link.href, window.location.href);

    if (!url.hash || !isSamePage(url)) return;

    if (scrollToHash(url.hash, true)) {
      event.preventDefault();
    }
  });

  if (window.location.hash) {
    window.setTimeout(() => scrollToHash(window.location.hash, false), 80);
  }
});
