/* ==========================================================================
   Dar Tanjia — Interaction layer
   Vanilla JS only. Progressive enhancement; no dependencies, no build step.
   ========================================================================== */

(function () {
  "use strict";

  const dict = window.DT_I18N || { en: {}, ar: {} };
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");
  const defaultTitle = document.title;
  let lang = "en";

  const t = (key) => (dict[lang] && dict[lang][key]) || (dict.en && dict.en[key]) || "";
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  const views = $$(".page-view");
  const validViews = new Set(views.map((v) => v.dataset.view));
  const viewFromHash = () => location.hash.replace(/^#/, "").toLowerCase();
  let currentView = validViews.has(viewFromHash()) ? viewFromHash() : "home";
  let closeDrawer = () => {};

  /* -------------------- Language / RTL -------------------- */
  function applyLanguage(next, persist = true) {
    lang = next === "ar" ? "ar" : "en";
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";

    $$("[data-i18n]").forEach((el) => {
      const value = t(el.dataset.i18n);
      if (value) el.textContent = value;
    });
    $$("[data-i18n-html]").forEach((el) => {
      const value = t(el.dataset.i18nHtml);
      if (value) el.innerHTML = value;
    });
    $$("[data-i18n-placeholder]").forEach((el) => {
      const value = t(el.dataset.i18nPlaceholder);
      if (value) el.setAttribute("placeholder", value);
    });
    $$("[data-i18n-aria]").forEach((el) => {
      const value = t(el.dataset.i18nAria);
      if (value) {
        el.setAttribute("aria-label", value);
        if (el.tagName === "IFRAME") el.title = value;
      }
    });

    const toggle = $("#lang-toggle");
    if (toggle) {
      const label = $("#lang-label");
      if (label) label.textContent = t("lang.label");
      toggle.setAttribute("aria-label", t("lang.aria"));
    }
    document.title = t("title." + currentView) || defaultTitle;

    // Update counters with localized numerals
    $$("[data-count]").forEach((el) => {
      if (el.dataset.counted === "true") {
        const n = Number(el.dataset.count);
        el.textContent = formatNumber(n) + (el.dataset.suffix || "");
      }
    });

    if (persist) {
      try { localStorage.setItem("dt-lang", lang); } catch (_) {}
    }
  }

  function formatNumber(n) {
    return lang === "ar" ? String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n);
  }

  function initLanguage() {
    let saved = null;
    try { saved = localStorage.getItem("dt-lang"); } catch (_) {}
    applyLanguage(saved || "en", false);

    const toggle = $("#lang-toggle");
    if (toggle) {
      toggle.addEventListener("click", () => applyLanguage(lang === "en" ? "ar" : "en"));
    }
  }

  /* -------------------- Single-document view routing -------------------- */
  function setView(key, updateHash = true) {
    const next = validViews.has(key) ? key : "home";
    currentView = next;

    views.forEach((v) => {
      const active = v.dataset.view === next;
      v.hidden = !active;
      v.classList.remove("is-entering");
      if (active && !reduceMotion.matches) {
        void v.offsetWidth;
        v.classList.add("is-entering");
      }
    });

    $$("[data-nav]").forEach((link) => {
      const active = link.dataset.nav === next;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    if (updateHash && location.hash !== "#" + next) {
      history.pushState(null, "", "#" + next);
    }
    document.title = t("title." + next) || defaultTitle;
    closeDrawer();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function initViews() {
    setView(currentView, false);

    $$('a[href^="#"]').forEach((link) => {
      const target = link.getAttribute("href").slice(1).toLowerCase();
      if (link.dataset.scroll) {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          setView("home");
          const el = document.getElementById(link.dataset.scroll);
          if (el) el.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
        });
        return;
      }
      if (!validViews.has(target)) return;
      link.addEventListener("click", (e) => {
        e.preventDefault();
        setView(target);
      });
    });

    window.addEventListener("hashchange", () => {
      if (validViews.has(viewFromHash())) setView(viewFromHash(), false);
    });
    window.addEventListener("popstate", () => {
      setView(validViews.has(viewFromHash()) ? viewFromHash() : "home", false);
    });
  }

  /* -------------------- Header & navigation -------------------- */
  function initHeader() {
    const header = $("#site-header");
    if (header) {
      let ticking = false;
      const update = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 36);
        ticking = false;
      };
      window.addEventListener("scroll", () => {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
      }, { passive: true });
      update();
    }

    const drawer = $("#mobile-drawer");
    const toggle = $("#nav-toggle");
    if (drawer && toggle) {
      const open = () => {
        drawer.classList.add("is-open");
        toggle.setAttribute("aria-expanded", "true");
        document.body.classList.add("is-locked");
      };
      const close = () => {
        drawer.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("is-locked");
      };
      closeDrawer = close;
      toggle.addEventListener("click", () => {
        drawer.classList.contains("is-open") ? close() : open();
      });
      $$("[data-drawer-close]", drawer).forEach((el) => el.addEventListener("click", close));
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) close();
      });
      window.addEventListener("resize", () => {
        if (window.innerWidth > 860 && drawer.classList.contains("is-open")) close();
      });
    }
  }

  /* -------------------- Scroll reveal -------------------- */
  function initReveal() {
    const items = $$("[data-reveal]");
    if (!items.length) return;
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach((el) => observer.observe(el));
  }

  /* -------------------- Animated counters -------------------- */
  function initCounters() {
    const items = $$("[data-count]");
    if (!items.length) return;
    items.forEach((el) => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      el.textContent = formatNumber(target) + suffix;
      if (reduceMotion.matches || !("IntersectionObserver" in window)) {
        el.dataset.counted = "true";
        return;
      }
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          const duration = 1100;
          const start = performance.now();
          const tick = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = formatNumber(Math.round(target * eased)) + suffix;
            if (p < 1) requestAnimationFrame(tick);
            else el.dataset.counted = "true";
          };
          requestAnimationFrame(tick);
        });
      }, { threshold: 0.4 });
      observer.observe(el);
    });
  }

  /* -------------------- Hero parallax (fine pointer only) -------------------- */
  function initHeroParallax() {
    const images = $$(".hero__media img");
    if (!images.length || reduceMotion.matches || !finePointer.matches) return;
    let raf = 0;
    const update = () => {
      const y = Math.min(window.scrollY, window.innerHeight);
      const transform = `translate3d(0, ${y * 0.16}px, 0) scale(1.06)`;
      images.forEach((img) => {
        if (!img.closest(".page-view").hidden) img.style.transform = transform;
      });
      raf = 0;
    };
    window.addEventListener("scroll", () => {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
  }

  /* -------------------- Accessible tabs -------------------- */
  function initTabs() {
    $$("[data-tabs]").forEach((group) => {
      const tabs = $$('[role="tab"]', group);
      const panels = $$('[role="tabpanel"]', group);
      if (!tabs.length || !panels.length) return;

      const activate = (tab, focus = false) => {
        tabs.forEach((tb) => {
          const selected = tb === tab;
          tb.setAttribute("aria-selected", String(selected));
          tb.tabIndex = selected ? 0 : -1;
        });
        panels.forEach((panel) => {
          const active = panel.id === tab.getAttribute("aria-controls");
          panel.classList.toggle("is-active", active);
          panel.hidden = !active;
        });
        if (focus) tab.focus();
      };

      tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => activate(tab));
        tab.addEventListener("keydown", (e) => {
          const dir = root.dir === "rtl" ? -1 : 1;
          let next = null;
          if (e.key === "ArrowRight") next = tabs[(i + dir + tabs.length) % tabs.length];
          else if (e.key === "ArrowLeft") next = tabs[(i - dir + tabs.length) % tabs.length];
          else if (e.key === "Home") next = tabs[0];
          else if (e.key === "End") next = tabs[tabs.length - 1];
          if (next) { e.preventDefault(); activate(next, true); }
        });
      });
      activate(tabs[0]);
    });
  }

  /* -------------------- Gallery filters & lightbox -------------------- */
  function initGallery() {
    const sections = $$("[data-gallery-section]");
    const lightbox = $("#lightbox");
    if (!sections.length || !lightbox) return;
    const img = $(".lightbox__img", lightbox);
    const caption = $(".lightbox__caption", lightbox);
    let visible = [];
    let index = 0;
    let lastTrigger = null;

    const render = () => {
      const item = visible[index];
      if (!item) return;
      const source = $("img", item);
      img.src = source.currentSrc || source.src;
      img.alt = source.alt;
      caption.textContent = item.dataset.caption || "";
    };
    const open = (scopeItems, item) => {
      visible = scopeItems.filter((el) => !el.classList.contains("is-hidden"));
      index = visible.indexOf(item);
      lastTrigger = item;
      render();
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      $(".lightbox__close", lightbox).focus();
    };
    const close = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (lastTrigger) lastTrigger.focus();
    };
    const step = (delta) => {
      if (!visible.length) return;
      index = (index + delta + visible.length) % visible.length;
      render();
    };

    sections.forEach((section) => {
      const grid = $("[data-gallery-grid]", section);
      if (!grid) return;
      const items = $$(".gallery-item", grid);
      const filters = $$("[data-gallery-filter]", section);

      filters.forEach((btn) => {
        btn.addEventListener("click", () => {
          filters.forEach((b) => b.classList.toggle("is-active", b === btn));
          const filter = btn.dataset.galleryFilter;
          items.forEach((item) => {
            const match = filter === "all" || item.dataset.category === filter;
            item.classList.toggle("is-hidden", !match);
          });
        });
      });

      items.forEach((item) => {
        item.setAttribute("tabindex", "0");
        item.setAttribute("role", "button");
        item.addEventListener("click", () => open(items, item));
        item.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(items, item); }
        });
      });
    });

    $(".lightbox__close", lightbox).addEventListener("click", close);
    $(".lightbox__nav--prev", lightbox).addEventListener("click", () => step(-1));
    $(".lightbox__nav--next", lightbox).addEventListener("click", () => step(1));
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(root.dir === "rtl" ? -1 : 1);
      else if (e.key === "ArrowLeft") step(root.dir === "rtl" ? 1 : -1);
    });
  }

  /* -------------------- Form validation -------------------- */
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  function validateField(field) {
    const value = field.value.trim();
    let message = "";
    if (field.required && !value) message = t("form.error.required");
    else if (field.type === "email" && value && !emailOk(value)) message = t("form.error.email");
    else if (field.type === "date" && value) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const chosen = new Date(value + "T00:00:00");
      if (chosen < today) message = t("form.error.date");
    }
    const error = field.closest(".field") && $(".field__error", field.closest(".field"));
    if (error) error.textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
  }

  function makeReference(prefix) {
    const n = Math.floor(1000 + Math.random() * 9000);
    return prefix + "-" + n;
  }

  function initForms() {
    // Minimum date = today
    const today = new Date();
    const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $$('input[type="date"]').forEach((input) => { input.min = iso; });

    $$("[data-form]").forEach((form) => {
      const fields = $$("input[required], select[required], textarea[required]", form);
      fields.forEach((field) => {
        field.addEventListener("blur", () => validateField(field));
        field.addEventListener("input", () => {
          if (field.getAttribute("aria-invalid") === "true" || !field.value.trim()) validateField(field);
        });
      });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        let valid = true;
        fields.forEach((field) => { if (!validateField(field)) valid = false; });
        const feedback = $("[data-form-feedback]", form);
        if (!valid) {
          if (feedback) {
            feedback.textContent = t("news.error");
            feedback.classList.add("is-error");
          }
          const firstInvalid = fields.find((f) => f.getAttribute("aria-invalid") === "true");
          if (firstInvalid) firstInvalid.focus();
          return;
        }
        if (feedback) { feedback.textContent = ""; feedback.classList.remove("is-error"); }

        const success = $("[data-form-success]", form.parentElement || form);
        const code = $("[data-reference]", form.parentElement || form);
        if (code) code.textContent = makeReference(form.dataset.form === "reservation" ? "DT-R" : "DT-C");
        if (success) {
          form.hidden = true;
          success.classList.add("is-visible");
          const btn = $("[data-form-reset]", success);
          if (btn) {
            btn.addEventListener("click", () => {
              form.reset();
              $$(".field__error", form).forEach((el) => { el.textContent = ""; });
              success.classList.remove("is-visible");
              form.hidden = false;
            }, { once: true });
          }
        }
      });
    });

    // Newsletter (inline, no page navigation)
    $$("[data-newsletter]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = $('input[type="email"]', form);
        const feedback = $("[data-form-feedback]", form.parentElement || form);
        if (!email || !emailOk(email.value)) {
          if (feedback) { feedback.textContent = t("news.error"); feedback.classList.add("is-error"); }
          if (email) email.focus();
          return;
        }
        if (feedback) { feedback.textContent = t("news.success"); feedback.classList.remove("is-error"); }
        form.reset();
      });
    });
  }

  /* -------------------- Boot -------------------- */
  function boot() {
    initViews();
    initLanguage();
    initHeader();
    initReveal();
    initCounters();
    initHeroParallax();
    initTabs();
    initGallery();
    initForms();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
