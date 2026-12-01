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
  ".section-heading, .interest-panel, .education-card, .toolkit-featured, .toolkit-group, .beyond-software, .project-card, .certificate-card, .certificate-filters, .contact-heading, .contact-layout",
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

const secondaryProjectGrid = document.querySelector(".projects-grid");

if (secondaryProjectGrid) {
  const projectDetails = [...secondaryProjectGrid.querySelectorAll(".project-details")];
  const updateProjectGridAlignment = () => {
    secondaryProjectGrid.classList.toggle(
      "has-open-details",
      projectDetails.some((details) => details.open),
    );
  };

  projectDetails.forEach((details) => {
    details.addEventListener("toggle", updateProjectGridAlignment);
  });
  updateProjectGridAlignment();
}

const certificateGallery = document.querySelector("[data-certificate-gallery]");

if (certificateGallery) {
  const certificateCards = [...certificateGallery.querySelectorAll("[data-certificate-card]")];
  const filterBar = certificateGallery.querySelector("[data-certificate-filters]");
  const filterButtons = [...certificateGallery.querySelectorAll("[data-certificate-filter]")];
  const toggleButton = certificateGallery.querySelector("[data-certificate-toggle]");
  const resultsText = certificateGallery.querySelector("[data-certificate-results]");
  const totalDisplay = certificateGallery.closest("section").querySelector("[data-gallery-total]");
  const dialog = document.querySelector("[data-certificate-dialog]");
  const dialogImage = dialog.querySelector("[data-dialog-image]");
  const dialogTitle = dialog.querySelector("[data-dialog-title]");
  const dialogIssuer = dialog.querySelector("[data-dialog-issuer]");
  const dialogCategory = dialog.querySelector("[data-dialog-category]");
  const dialogDate = dialog.querySelector("[data-dialog-date]");
  const dialogPosition = dialog.querySelector("[data-dialog-position]");
  const previousButton = dialog.querySelector("[data-dialog-previous]");
  const nextButton = dialog.querySelector("[data-dialog-next]");
  const closeButton = dialog.querySelector("[data-dialog-close]");
  const initialLimit = 6;
  const recognitionPriority = {
    "academic-award": 7,
    "four-star": 6,
    "formal-qualification": 5,
    "professional-certification": 4,
    appreciation: 3,
    workshop: 2,
    participation: 1,
  };
  const sourceOrder = new Map(certificateCards.map((card, index) => [card, index]));

  const readCertificateDate = (card) => {
    const text = card.querySelector(".certificate-date")?.textContent.trim() || "";
    if (!text) return { year: 0, precision: 0, timestamp: 0 };

    // For a date range, sort by its final day (for example, 23–24 Jun 2026).
    const range = text.match(/^\d{1,2}\s*[–-]\s*(\d{1,2}\s+[A-Za-z]+\s+\d{4})$/);
    const normalized = range ? range[1] : text;
    const year = Number(normalized.match(/\b(20\d{2})\b/)?.[1] || 0);
    if (/^20\d{2}$/.test(normalized)) return { year, precision: 0, timestamp: 0 };

    const timestamp = Date.parse(normalized);
    return { year, precision: 1, timestamp: Number.isNaN(timestamp) ? 0 : timestamp };
  };

  // Data attributes make future additions join the same recognition/date ordering.
  certificateCards.sort((a, b) => {
    const priorityDifference = (recognitionPriority[b.dataset.recognition] || 0)
      - (recognitionPriority[a.dataset.recognition] || 0);
    if (priorityDifference) return priorityDifference;

    // Award ranks are only used when a certificate has a verified level.
    const awardRankDifference = Number(b.dataset.awardRank || 0) - Number(a.dataset.awardRank || 0);
    if (awardRankDifference) return awardRankDifference;

    const dateA = readCertificateDate(a);
    const dateB = readCertificateDate(b);
    if (dateA.year !== dateB.year) return dateB.year - dateA.year;
    if (dateA.precision !== dateB.precision) return dateB.precision - dateA.precision;
    if (dateA.timestamp !== dateB.timestamp) return dateB.timestamp - dateA.timestamp;

    const editorialDifference = Number(a.dataset.editorialOrder || 99)
      - Number(b.dataset.editorialOrder || 99);
    return editorialDifference || sourceOrder.get(a) - sourceOrder.get(b);
  });

  certificateCards.forEach((card) => certificateGallery.querySelector("[data-certificate-grid]").append(card));

  let activeFilter = "all";
  let expanded = false;
  let openIndex = 0;
  let dialogItems = [];
  let opener = null;

  const matchingCards = () => certificateCards.filter((card) =>
    activeFilter === "all" || card.dataset.category === activeFilter,
  );

  const updateCardVisibility = () => {
    const matches = matchingCards();
    const visible = expanded ? matches : matches.slice(0, initialLimit);
    const visibleSet = new Set(visible);

    certificateCards.forEach((card) => {
      card.hidden = !visibleSet.has(card);
    });

    const remainingCount = Math.max(0, matches.length - initialLimit);
    toggleButton.hidden = matches.length <= initialLimit;
    toggleButton.textContent = expanded ? "Show Fewer Certificates" : "Show All Certificates";
    toggleButton.setAttribute("aria-expanded", String(expanded));
    resultsText.textContent = `Showing ${visible.length} of ${matches.length} ${matches.length === 1 ? "certificate" : "certificates"}`;

    // Preserve a clear accessible label for the collection control.
    toggleButton.setAttribute(
      "aria-label",
      expanded ? "Show fewer certificates" : `Show all ${matches.length} certificates`,
    );
  };

  const setFilter = (filter) => {
    activeFilter = filter;
    expanded = false;
    filterButtons.forEach((button) => {
      const selected = button.dataset.certificateFilter === activeFilter;
      button.setAttribute("aria-pressed", String(selected));
    });
    updateCardVisibility();
  };

  const categoryCounts = new Map();
  certificateCards.forEach((card) => {
    categoryCounts.set(card.dataset.category, (categoryCounts.get(card.dataset.category) || 0) + 1);
  });
  totalDisplay.textContent = String(certificateCards.length);
  certificateGallery.querySelector('[data-filter-count="all"]').textContent = String(certificateCards.length);

  filterButtons.forEach((button) => {
    if (button.dataset.certificateFilter === "all") {
      button.querySelector("[data-filter-count]").textContent = String(certificateCards.length);
      button.addEventListener("click", () => setFilter("all"));
      return;
    }
    const count = categoryCounts.get(button.dataset.certificateFilter) || 0;
    button.querySelector("[data-filter-count]").textContent = String(count);
    button.hidden = count === 0;
    button.addEventListener("click", () => setFilter(button.dataset.certificateFilter));
  });
  filterBar.hidden = false;
  filterButtons[0].setAttribute("aria-pressed", "true");

  toggleButton.addEventListener("click", () => {
    expanded = !expanded;
    updateCardVisibility();
  });

  const renderDialogItem = () => {
    const card = dialogItems[openIndex];
    const link = card.querySelector("[data-open-certificate]");
    const image = card.querySelector("img");
    const title = card.querySelector("h3").textContent.trim();
    const issuer = card.querySelector(".certificate-issuer").textContent.trim();
    const date = card.querySelector(".certificate-date")?.textContent.trim() || "";
    const category = card.querySelector(".certificate-category").textContent.trim();

    dialogImage.src = link.href;
    dialogImage.alt = `${title} certificate issued by ${issuer}${date ? `, ${date}` : ""}`;
    dialogTitle.textContent = title;
    dialogIssuer.textContent = issuer;
    dialogCategory.textContent = category;
    dialogDate.textContent = date;
    dialogPosition.textContent = `${openIndex + 1} / ${dialogItems.length}`;
    previousButton.disabled = dialogItems.length < 2;
    nextButton.disabled = dialogItems.length < 2;
  };

  const openCertificate = (card, link) => {
    dialogItems = matchingCards();
    openIndex = dialogItems.indexOf(card);
    opener = link;
    if (openIndex < 0) return;
    renderDialogItem();
    document.body.classList.add("certificate-dialog-open");
    dialog.showModal();
    closeButton.focus({ preventScroll: true });
  };

  certificateCards.forEach((card) => {
    const link = card.querySelector("[data-open-certificate]");
    link.addEventListener("click", (event) => {
      if (typeof dialog.showModal !== "function") return;
      event.preventDefault();
      openCertificate(card, link);
    });
  });

  const moveDialog = (direction) => {
    if (dialogItems.length < 2) return;
    openIndex = (openIndex + direction + dialogItems.length) % dialogItems.length;
    renderDialogItem();
  };

  previousButton.addEventListener("click", () => moveDialog(-1));
  nextButton.addEventListener("click", () => moveDialog(1));
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("cancel", () => {
    document.body.classList.remove("certificate-dialog-open");
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("certificate-dialog-open");
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveDialog(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveDialog(1);
    }
  });

  updateCardVisibility();
}
