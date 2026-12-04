document.documentElement.classList.add("js-enabled");
const copyEmailButtons = document.querySelectorAll("[data-copy-email]");

copyEmailButtons.forEach((button) => {
  const feedback = button.closest(".hero-email-row, .contact-email-row")?.querySelector("[data-copy-feedback]");
  const copyIcon = button.querySelector("[data-copy-icon]");
  const successIcon = button.querySelector("[data-copy-success-icon]");
  let feedbackTimer;

  const setCopyIconState = (copied) => {
    copyIcon?.toggleAttribute("hidden", copied);
    successIcon?.toggleAttribute("hidden", !copied);
  };

  const copyText = async (value) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return;
    }

    const temporaryField = document.createElement("textarea");
    temporaryField.value = value;
    temporaryField.setAttribute("readonly", "");
    temporaryField.style.position = "fixed";
    temporaryField.style.opacity = "0";
    document.body.append(temporaryField);
    temporaryField.select();
    const copied = document.execCommand("copy");
    temporaryField.remove();
    if (!copied) throw new Error("Clipboard copy was not available.");
  };

  button.addEventListener("click", async () => {
    clearTimeout(feedbackTimer);
    setCopyIconState(false);
    button.setAttribute("aria-label", "Copy email address");
    try {
      await copyText(button.dataset.copyEmail);
      if (feedback) feedback.textContent = "Email copied";
      setCopyIconState(true);
      button.setAttribute("aria-label", "Email address copied");
      feedbackTimer = window.setTimeout(() => {
        if (feedback) feedback.textContent = "";
        setCopyIconState(false);
        button.setAttribute("aria-label", "Copy email address");
      }, 2000);
    } catch {
      setCopyIconState(false);
      button.setAttribute("aria-label", "Copy email address");
      if (feedback) feedback.textContent = "Couldn’t copy automatically. Select the email address to copy it.";
      feedbackTimer = window.setTimeout(() => {
        if (feedback) feedback.textContent = "";
      }, 4000);
    }
  });

  button.hidden = false;
});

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

  document.documentElement.classList.add("navigation-ready");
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

const getContactFieldError = (field) => {
  const value = field.value.trim();
  if (field.required && !value) {
    return "Please enter " + field.dataset.validationLabel + ".";
  }
  if (field.type === "email" && value && field.validity.typeMismatch) {
    return "Enter a valid email address, such as you@example.com.";
  }
  if (field.maxLength > 0 && field.value.length > field.maxLength) {
    return "Keep this field within " + field.maxLength + " characters.";
  }
  return "";
};

const contactForm = document.querySelector("[data-contact-form]");

if (contactForm) {
  const contactFields = [...contactForm.querySelectorAll("[required]")];
  const messageField = contactForm.querySelector("#contact-message");
  const characterCount = contactForm.querySelector("#contact-message-count");
  const formFeedback = contactForm.querySelector("[data-contact-feedback]");
  const submitButton = contactForm.querySelector(".contact-submit-button");
  const submitLabel = contactForm.querySelector("[data-submit-label]");
  const endpoint = contactForm.dataset.formspreeEndpoint.trim();
  const isConfiguredEndpoint = /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint);

  const updateContactField = (field) => {
    field.setCustomValidity("");
    const error = getContactFieldError(field);
    field.setCustomValidity(error);
    field.toggleAttribute("aria-invalid", Boolean(error));
    const errorId = field.getAttribute("aria-describedby").split(" ")[0];
    const errorMessage = document.getElementById(errorId);
    if (errorMessage) errorMessage.textContent = error;
    return error;
  };

  const updateMessageCount = () => {
    characterCount.value = messageField.value.length + " / " + messageField.maxLength;
    characterCount.textContent = characterCount.value;
  };

  contactFields.forEach((field) => {
    field.addEventListener("input", () => {
      updateContactField(field);
      formFeedback.textContent = "";
    });
  });

  messageField.addEventListener("input", updateMessageCount);
  updateMessageCount();

  if (isConfiguredEndpoint && submitButton && submitLabel) {
    submitLabel.textContent = "Send Message";
  }

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!isConfiguredEndpoint || !submitButton || submitButton.disabled) return;

    contactForm.querySelectorAll("[required]").forEach((field) => {
      field.value = field.value.trim();
    });
    const errors = contactFields.map((field) => updateContactField(field));
    const firstInvalidField = contactFields.find((field, index) => errors[index] || !field.checkValidity());

    if (firstInvalidField) {
      formFeedback.classList.remove("is-success");
      formFeedback.textContent = "Please review the highlighted fields before sending.";
      firstInvalidField.focus();
      firstInvalidField.reportValidity();
      return;
    }

    formFeedback.classList.remove("is-success");
    formFeedback.textContent = "Sending your message…";
    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitLabel.textContent = "Sending…";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(contactForm),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok || result?.ok !== true) {
        const providerMessage = result?.errors?.map((item) => item.message).filter(Boolean).join(" ");
        throw new Error(providerMessage || "The form service could not accept this message.");
      }

      formFeedback.classList.add("is-success");
      formFeedback.textContent = "Your message was accepted by the form service. Thank you for getting in touch.";
      contactForm.reset();
      contactFields.forEach((field) => {
        field.setCustomValidity("");
        field.removeAttribute("aria-invalid");
        const errorId = field.getAttribute("aria-describedby").split(" ")[0];
        const errorMessage = document.getElementById(errorId);
        if (errorMessage) errorMessage.textContent = "";
      });
      updateMessageCount();
    } catch (error) {
      formFeedback.textContent = error instanceof TypeError
        ? "A network problem prevented submission. Your message is still here; please try again or use the Email card."
        : (error.message + " Your message is still here; please try again or use the Email card.");
    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute("aria-busy");
      submitLabel.textContent = "Send Message";
    }
  });

  if (isConfiguredEndpoint && submitButton && submitLabel) {
    submitButton.disabled = false;
  }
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
  const toggleText = toggleButton.querySelector("[data-toggle-text]");
  const toggleDown = toggleButton.querySelector('[data-toggle-chevron="down"]');
  const toggleUp = toggleButton.querySelector('[data-toggle-chevron="up"]');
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

  certificateCards.forEach((card) => {
    const image = card.querySelector(".certificate-image-frame img");
    const frame = image?.closest(".certificate-image-frame");
    if (!image || !frame) return;

    const setImageState = () => {
      const loaded = image.naturalWidth > 0;
      frame.classList.toggle("is-image-loading", !image.complete);
      frame.classList.toggle("is-image-loaded", loaded);
      frame.classList.toggle("is-image-error", image.complete && !loaded);
    };

    image.addEventListener("load", setImageState, { once: true });
    image.addEventListener("error", setImageState, { once: true });
    setImageState();
  });

  let activeFilter = "all";
  let expanded = false;
  let openIndex = 0;
  let dialogItems = [];
  let opener = null;

  const matchingCards = () => certificateCards.filter((card) =>
    activeFilter === "all" || card.dataset.category === activeFilter,
  );

  const visibleCards = () => {
    const matches = matchingCards();
    return expanded ? matches : matches.slice(0, initialLimit);
  };

  const updateCardVisibility = () => {
    const visible = visibleCards();
    const visibleSet = new Set(visible);
    const matches = matchingCards();

    certificateCards.forEach((card) => {
      card.hidden = !visibleSet.has(card);
    });

    toggleButton.hidden = matches.length <= initialLimit;
    toggleButton.setAttribute("aria-expanded", String(expanded));
    toggleText.textContent = expanded ? "Show fewer" : "Show all " + matches.length + " certificates";
    toggleDown.hidden = expanded;
    toggleUp.hidden = !expanded;
    toggleButton.setAttribute("aria-label", expanded ? "Show fewer certificates" : "Show all " + matches.length + " certificates");
    resultsText.textContent = "Showing " + visible.length + " of " + matches.length + " " + (matches.length === 1 ? "certificate" : "certificates");
  };

  const setFilter = (filter) => {
    activeFilter = filter;
    expanded = false;
    filterButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.certificateFilter === activeFilter));
    });
    updateCardVisibility();
  };

  const categoryCounts = new Map();
  certificateCards.forEach((card) => {
    const category = card.dataset.category;
    categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
  });

  totalDisplay.textContent = String(certificateCards.length);
  filterButtons.forEach((button) => {
    const filter = button.dataset.certificateFilter;
    const count = filter === "all" ? certificateCards.length : (categoryCounts.get(filter) || 0);
    button.querySelector("[data-filter-count]").textContent = String(count);
    button.setAttribute("aria-label", "Show " + (filter === "all" ? "all" : filter) + " certificates (" + count + ")");
    button.hidden = filter !== "all" && count === 0;
    button.addEventListener("click", () => setFilter(filter));
  });

  filterBar.hidden = false;

  toggleButton.addEventListener("click", () => {
    expanded = !expanded;
    updateCardVisibility();
  });

  const renderDialogItem = () => {
    const card = dialogItems[openIndex];
    const link = card.querySelector("[data-open-certificate]");
    const title = card.querySelector("h3").textContent.trim();
    const issuer = card.querySelector(".certificate-issuer").textContent.trim();
    const date = card.querySelector(".certificate-date")?.textContent.trim() || "";
    const category = card.querySelector(".certificate-category").textContent.trim();

    dialogImage.src = link.href;
    dialogImage.alt = title + " certificate issued by " + issuer + (date ? ", " + date : "");
    dialogTitle.textContent = title;
    dialogIssuer.textContent = issuer;
    dialogCategory.textContent = category;
    dialogDate.textContent = date;
    dialogPosition.textContent = (openIndex + 1) + " / " + dialogItems.length;
    previousButton.disabled = dialogItems.length < 2;
    nextButton.disabled = dialogItems.length < 2;
  };

  const openCertificate = (card, link) => {
    dialogItems = visibleCards();
    openIndex = dialogItems.indexOf(card);
    opener = link;
    if (openIndex < 0) return;
    renderDialogItem();
    document.body.classList.add("certificate-dialog-open");
    dialog.showModal();
    closeButton.focus({ preventScroll: true });
  };

  certificateCards.forEach((card) => {
    const title = card.querySelector("h3")?.textContent.trim() || "Certificate";
    const image = card.querySelector(".certificate-image-frame img");
    const enlargeLink = card.querySelector(".certificate-enlarge[data-open-certificate]");
    if (image && enlargeLink) {
      const imageLink = document.createElement("a");
      imageLink.className = "certificate-image-link";
      imageLink.href = enlargeLink.href;
      imageLink.dataset.openCertificate = "";
      imageLink.setAttribute("aria-label", "Open full-size certificate: " + title);
      image.before(imageLink);
      imageLink.append(image);
    }
    const triggers = [...card.querySelectorAll("[data-open-certificate]")];
    triggers.forEach((link) => {
      if (link.classList.contains("certificate-image-link")) {
        link.setAttribute("aria-label", "Open full-size certificate: " + title);
      }
      link.addEventListener("click", (event) => {
        if (typeof dialog.showModal !== "function") return;
        event.preventDefault();
        openCertificate(card, link);
      });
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
  dialog.addEventListener("cancel", () => document.body.classList.remove("certificate-dialog-open"));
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

  setFilter("all");
}
