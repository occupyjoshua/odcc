/* Open Door Community Church — Vanilla JS interactions
   - Hero carousel (autoplay, arrows, dots, swipe)
   - Mobile navigation drawer
   - Instant client-side site search (/search-index.json)
   - Dynamic next-occurrence dates for recurring homepage events
   - Interactive sermon archive filter */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 0. Sticky Top Navigation */
  const stickyNav = document.querySelector("[data-sticky-nav]");
  if (stickyNav) {
    const updateStickyNav = () => {
      stickyNav.classList.toggle("is-scrolled", window.scrollY > 50);
    };
    window.addEventListener("scroll", updateStickyNav, { passive: true });
    updateStickyNav();
  }

  /* 1. Hero Carousel */
  const carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll(".hero-slide"));
    const dots = Array.from(document.querySelectorAll(".carousel-dot"));
    const prevBtn = document.querySelector("[data-carousel-prev]");
    const nextBtn = document.querySelector("[data-carousel-next]");
    let idx = 0;
    let timer = null;
    let paused = false;
    const header = carousel.closest("header");

    const show = (next) => {
      idx = (next + slides.length) % slides.length;
      slides.forEach((el, i) => el.classList.toggle("is-active", i === idx));
      dots.forEach((el, i) => {
        el.classList.toggle("is-active", i === idx);
        el.setAttribute("aria-current", i === idx ? "true" : "false");
      });
    };

    const resetAutoplay = () => {
      clearInterval(timer);
      if (prefersReducedMotion || slides.length < 2 || paused) return;
      timer = setInterval(() => show(idx + 1), 5000);
    };

    header?.addEventListener("mouseenter", () => {
      paused = true;
      clearInterval(timer);
    });
    header?.addEventListener("mouseleave", () => {
      paused = false;
      resetAutoplay();
    });

    prevBtn?.addEventListener("click", () => {
      show(idx - 1);
      resetAutoplay();
    });
    nextBtn?.addEventListener("click", () => {
      show(idx + 1);
      resetAutoplay();
    });
    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        show(i);
        resetAutoplay();
      });
    });

    // Touch swipe support on header
    let touchStartX = null;
    header?.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    header?.addEventListener("touchend", (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 45) {
        show(dx < 0 ? idx + 1 : idx - 1);
        resetAutoplay();
      }
    }, { passive: true });

    resetAutoplay();
  }

  /* 2. Mobile Nav Drawer */
  const drawer = document.getElementById("nav-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const openMenuBtn = document.querySelector("[data-drawer-open]");
  const closeMenuBtns = document.querySelectorAll("[data-drawer-close]");

  const setDrawer = (open) => {
    if (!drawer || !backdrop) return;
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    openMenuBtn?.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("no-scroll", open);
    if (open) {
      drawer.querySelector("button, a")?.focus();
    } else {
      openMenuBtn?.focus();
    }
  };

  openMenuBtn?.addEventListener("click", () => setDrawer(true));
  closeMenuBtns.forEach((b) => b.addEventListener("click", () => setDrawer(false)));
  backdrop?.addEventListener("click", () => setDrawer(false));

  /* 3. Instant Client-Side Search Modal */
  const searchModal = document.getElementById("search-modal");
  const searchInput = document.getElementById("site-search-input");
  const searchResults = document.getElementById("site-search-results");
  const openSearchBtns = document.querySelectorAll("[data-search-open]");
  const closeSearchBtns = document.querySelectorAll("[data-search-close]");
  let searchIndex = null;

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const basePath = (document.body.dataset.base || "").replace(/\/+$/, "");

  const loadIndex = async () => {
    if (searchIndex) return searchIndex;
    try {
      const res = await fetch(`${basePath}/search-index.json`);
      searchIndex = await res.json();
    } catch {
      searchIndex = [];
    }
    return searchIndex;
  };

  const renderResults = (query, items) => {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      searchResults.innerHTML = '<p class="search-modal__hint">Search pages, ministries, beliefs, events, or sermons&hellip;</p>';
      return;
    }
    const terms = q.split(/\s+/).filter(Boolean);
    const matches = items
      .map((item) => {
        const title = item.title.toLowerCase();
        const body = (item.text || "").toLowerCase();
        const type = (item.type || "").toLowerCase();
        let score = 0;
        for (const t of terms) {
          if (title.includes(t)) score += 10;
          if (type.includes(t)) score += 4;
          if (body.includes(t)) score += 2;
        }
        return { item, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);

    if (matches.length === 0) {
      searchResults.innerHTML = `<p class="search-modal__hint">No results for &ldquo;${escapeHtml(query)}&rdquo;.</p>`;
      return;
    }

    searchResults.innerHTML = `<ul class="search-result-list">${matches
      .map(
        ({ item }) => `
        <li class="search-result-item">
          <a href="${escapeHtml(item.url)}">
            <div class="search-result-item__meta">${escapeHtml(item.type)}</div>
            <div class="search-result-item__title">${escapeHtml(item.title)}</div>
            <p class="search-result-item__excerpt">${escapeHtml(item.excerpt)}</p>
          </a>
        </li>`
      )
      .join("")}</ul>`;
  };

  const setSearch = async (open) => {
    if (!searchModal) return;
    if (open && drawer?.classList.contains("is-open")) setDrawer(false);
    searchModal.classList.toggle("is-open", open);
    searchModal.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("no-scroll", open);
    if (open) {
      searchInput?.focus();
      const idxData = await loadIndex();
      renderResults(searchInput?.value || "", idxData);
    }
  };

  openSearchBtns.forEach((b) => b.addEventListener("click", () => setSearch(true)));
  closeSearchBtns.forEach((b) => b.addEventListener("click", () => setSearch(false)));
  searchModal?.addEventListener("click", (e) => {
    if (e.target === searchModal) setSearch(false);
  });
  searchInput?.addEventListener("input", async () => {
    const idxData = await loadIndex();
    renderResults(searchInput.value, idxData);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (searchModal?.classList.contains("is-open")) setSearch(false);
      if (drawer?.classList.contains("is-open")) setDrawer(false);
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      setSearch(!searchModal?.classList.contains("is-open"));
    } else if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const tag = document.activeElement?.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        setSearch(true);
      }
    }
  });

  /* 4. Dynamic Upcoming Dates for Recurring Events */
  const recurringEls = document.querySelectorAll("[data-next-weekday]");
  if (recurringEls.length) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    recurringEls.forEach((el) => {
      const targetDay = Number(el.getAttribute("data-next-weekday"));
      if (Number.isNaN(targetDay)) return;
      const diff = (targetDay - now.getDay() + 7) % 7;
      const nextDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
      el.textContent = `${months[nextDate.getMonth()]} ${nextDate.getDate()}`;
    });
  }

  /* 5. Interactive Sermon Archive Filters */
  const sermonGrid = document.querySelector("[data-sermon-grid]");
  if (sermonGrid) {
    const cards = Array.from(sermonGrid.querySelectorAll("[data-sermon-card]"));
    const seriesSelect = document.getElementById("filter-series");
    const yearSelect = document.getElementById("filter-year");
    const queryInput = document.getElementById("filter-query");
    const countEl = document.getElementById("sermons-count");
    const resetBtn = document.getElementById("sermons-reset");
    const emptyEl = document.getElementById("sermons-empty");
    const resetEmptyBtn = document.querySelector("[data-reset-sermons]");

    const applyFilters = () => {
      const series = seriesSelect?.value || "all";
      const year = yearSelect?.value || "all";
      const q = (queryInput?.value || "").trim().toLowerCase();
      let visible = 0;

      cards.forEach((card) => {
        const matchSeries = series === "all" || card.dataset.series === series;
        const matchYear = year === "all" || card.dataset.year === year;
        const haystack = `${card.dataset.title} ${card.dataset.scripture} ${card.dataset.series}`.toLowerCase();
        const matchQuery = !q || haystack.includes(q);
        const showCard = matchSeries && matchYear && matchQuery;
        card.style.display = showCard ? "" : "none";
        if (showCard) visible++;
      });

      const isFiltered = series !== "all" || year !== "all" || Boolean(q);
      if (resetBtn) resetBtn.hidden = !isFiltered;
      if (emptyEl) emptyEl.hidden = visible > 0;
      if (countEl) {
        countEl.textContent = `Showing ${visible} of ${cards.length} sermon${cards.length === 1 ? "" : "s"}`;
      }
    };

    const resetFilters = () => {
      if (seriesSelect) seriesSelect.value = "all";
      if (yearSelect) yearSelect.value = "all";
      if (queryInput) queryInput.value = "";
      applyFilters();
    };

    seriesSelect?.addEventListener("change", applyFilters);
    yearSelect?.addEventListener("change", applyFilters);
    queryInput?.addEventListener("input", applyFilters);
    resetBtn?.addEventListener("click", resetFilters);
    resetEmptyBtn?.addEventListener("click", resetFilters);
    applyFilters();
  }

  /* 6. Beliefs Sticky TOC Scrollspy */
  const toc = document.querySelector("[data-scrollspy]");
  if (toc && "IntersectionObserver" in window) {
    const links = Array.from(toc.querySelectorAll('a[href^="#"]'));
    const sections = links
      .map((a) => ({ link: a, target: document.querySelector(a.getAttribute("href")) }))
      .filter((s) => s.target);

    if (sections.length) {
      const setCurrent = (id) => {
        sections.forEach(({ link, target }) => link.classList.toggle("is-current", target.id === id));
      };
      setCurrent(sections[0].target.id);
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length) setCurrent(visible[0].target.id);
        },
        { rootMargin: "-12% 0px -72% 0px", threshold: 0 }
      );
      sections.forEach(({ target }) => observer.observe(target));
    }
  }

  /* 7. Give FAQs Expand / Collapse All */
  const faqToggleBtn = document.querySelector("[data-faq-toggle-all]");
  const faqList = document.querySelector("[data-faq-list]");
  if (faqToggleBtn && faqList) {
    const items = Array.from(faqList.querySelectorAll("details"));
    const syncLabel = () => {
      const allOpen = items.every((d) => d.open);
      faqToggleBtn.textContent = allOpen ? "Collapse all" : "Expand all";
      faqToggleBtn.setAttribute("aria-expanded", allOpen ? "true" : "false");
    };
    faqToggleBtn.addEventListener("click", () => {
      const openAll = !items.every((d) => d.open);
      items.forEach((d) => {
        d.open = openAll;
      });
      syncLabel();
    });
    items.forEach((d) => d.addEventListener("toggle", syncLabel));
    syncLabel();
  }
})();
