document.documentElement.classList.add("js-enabled");

const menuButton = document.querySelector(".nav-toggle");
const siteNavigation = document.querySelector(".site-nav");

if (menuButton && siteNavigation) {
  const mobileViewport = window.matchMedia("(max-width: 46rem)");

  const setMenuOpen = (isOpen) => {
    const shouldOpen = mobileViewport.matches && isOpen;
    if (!shouldOpen && mobileViewport.matches && siteNavigation.contains(document.activeElement)) {
      menuButton.focus({ preventScroll: true });
    }
    menuButton.setAttribute("aria-expanded", String(shouldOpen));
    siteNavigation.classList.toggle("is-open", shouldOpen);
    siteNavigation.toggleAttribute("inert", mobileViewport.matches && !shouldOpen);
  };

  setMenuOpen(false);

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  siteNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  window.addEventListener("resize", () => {
    setMenuOpen(false);
  });
}

const navigationLinks = [...document.querySelectorAll('.site-nav a[href^="#"], .site-brand[href="#home"]')];
const navigationSections = navigationLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && navigationSections.length > 0) {
  const setCurrentSection = (sectionId) => {
    navigationLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${sectionId}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const navigationObserver = new IntersectionObserver(
    (entries) => {
      const currentEntry = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top)[0];

      if (currentEntry) {
        setCurrentSection(currentEntry.target.id);
      }
    },
    { rootMargin: "-28% 0px -60% 0px", threshold: 0 },
  );

  navigationSections.forEach((section) => navigationObserver.observe(section));
}

const revealItems = document.querySelectorAll(
  ".section-heading, .interest-panel, .education-card, .toolkit-group, .project-card, .achievement-card, .contact-layout",
);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
  );

  revealItems.forEach((item) => {
    item.classList.add("reveal-pending");
    revealObserver.observe(item);
  });
}
