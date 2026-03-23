(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  document.addEventListener("DOMContentLoaded", () => {
    // Footer year
    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // Mobile navigation
    const menuButton = $("[data-menu-button]");
    const nav = $("[data-nav]");
    const navLinks = $$('[data-nav] a[href^="#"]');

    const setNavOpen = (open) => {
      if (!nav) return;
      nav.dataset.open = open ? "true" : "false";
      if (menuButton) menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    };

    if (menuButton && nav) {
      menuButton.addEventListener("click", () => {
        const isOpen = nav.dataset.open === "true";
        setNavOpen(!isOpen);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setNavOpen(false);
      });
    }

    navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href") || "";
        if (!href.startsWith("#")) return;
        setNavOpen(false);
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Smooth scroll for in-page CTA links
    $$('a[data-scroll][href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href") || "";
        if (!href.startsWith("#")) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Scroll reveal + active nav highlighting
    const revealEls = $$("[data-reveal]");
    revealEls.forEach((el) => el.classList.add("reveal"));

    const sectionById = new Map();
    $$("main section[id]").forEach((section) => {
      sectionById.set(section.id, section);
    });

    const activeLinksById = new Map();
    $$('a.nav-link[href^="#"]').forEach((a) => {
      const href = a.getAttribute("href") || "";
      const id = href.replace("#", "").trim();
      if (id) activeLinksById.set(id, a);
    });

    const setActive = (id) => {
      activeLinksById.forEach((a) => a.classList.remove("is-active"));
      const active = activeLinksById.get(id);
      if (active) active.classList.add("is-active");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        // Reveal
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("in-view");
        });

        // Active section: pick the intersecting entry with the highest ratio
        const visible = entries
          .filter((e) => e.isIntersecting && e.target && e.target.id)
          .sort((a, b) => (b.intersectionRatio || 0) - (a.intersectionRatio || 0));

        if (visible.length) setActive(visible[0].target.id);
      },
      {
        root: null,
        threshold: [0.15, 0.25, 0.4],
        rootMargin: "-15% 0px -60% 0px",
      }
    );

    // Observe sections for active state, and reveal elements for animations
    revealEls.forEach((el) => observer.observe(el));

    // If reveal elements don't cover all sections, also observe every section for active state
    sectionById.forEach((section) => {
      if (!section.classList.contains("reveal")) observer.observe(section);
    });

    // If there's a hash in the URL, activate it after initial layout
    if (location.hash && sectionById.has(location.hash.slice(1))) {
      const id = location.hash.slice(1);
      setActive(id);
      const target = sectionById.get(id);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    }

    // Contact form (front-end only)
    const contactForm = $("#contactForm");
    const contactSuccess = $("#contactSuccess");

    if (contactForm && contactSuccess) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();

        // Hide previous status (if any) before validating.
        contactSuccess.hidden = true;

        if (!contactForm.checkValidity()) {
          // Uses built-in browser UI for required/typed input validation.
          contactForm.reportValidity();
          return;
        }

        contactForm.reset();
        contactSuccess.hidden = false;

        window.setTimeout(() => {
          contactSuccess.hidden = true;
        }, 6000);
      });
    }

    // Certificate image zoom modal
    const modal = $("#imageModal");
    const modalImg = $("#imageModalImg");
    const modalTitle = $("#imageModalTitle");
    const closeControls = $$("[data-modal-close]");
    const zoomButtons = $$("[data-zoom-image]");

    let lastFocusedEl = null;

    const openModal = (src, title, altText) => {
      if (!modal || !modalImg) return;

      lastFocusedEl = document.activeElement;

      modalImg.src = src;
      modalImg.alt = altText || title || "Certificate preview";
      if (modalTitle) modalTitle.textContent = title || "";

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";

      const closeBtn = $(".image-modal__close", modal);
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      if (!modal || !modalImg) return;

      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";

      // Clear for better accessibility and fewer network requests.
      modalImg.src = "";
      if (modalTitle) modalTitle.textContent = "";

      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") lastFocusedEl.focus();
    };

    closeControls.forEach((el) => el.addEventListener("click", closeModal));

    zoomButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = btn.dataset.zoomImage;
        const title = btn.dataset.zoomTitle;
        const ariaLabel = btn.getAttribute("aria-label") || title || "";
        if (!src) return;
        openModal(src, title, ariaLabel);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!modal || !modal.classList.contains("is-open")) return;
      closeModal();
    });
  });
})();