/* ============================================================
   E-Report IDN - Skrip bersama untuk seluruh halaman
   Vanilla JS, tidak memerlukan framework.
   ============================================================ */

(function () {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const KEYS = {
    theme: "er-theme",
    reports: "er-user-reports",
    comments: "er-comments",
  };

  const PLACEHOLDER_IMAGE =
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500">' +
        '<rect width="100%" height="100%" fill="#e8f0fe"/>' +
        '<circle cx="400" cy="215" r="58" fill="#0d6efd" opacity=".35"/>' +
        '<rect x="330" y="205" width="140" height="16" rx="8" fill="#fff" opacity=".9"/>' +
        '<rect x="354" y="235" width="92" height="16" rx="8" fill="#fff" opacity=".7"/>' +
        '<text x="400" y="390" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="bold" fill="#0d6efd" opacity=".8">E-Report IDN</text>' +
        "</svg>"
    );

  function getStored(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function setStored(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function fileName() {
    const parts = location.pathname.split("/");
    return parts[parts.length - 1] || "index.html";
  }

  /* ---------- Notifikasi kecil ---------- */
  function toast(message, type) {
    const success = type !== "info";
    let box = $("#erToast");
    if (!box) {
      box = document.createElement("div");
      box.id = "erToast";
      box.className = "er-toast";
      document.body.appendChild(box);
    }
    box.innerHTML =
      '<i class="fa-solid fa-' +
      (success ? "circle-check" : "circle-exclamation") +
      '"></i><span></span>';
    $("span", box).textContent = message;
    box.style.background = success ? "#198754" : "#0d6efd";
    box.classList.add("is-visible");
    clearTimeout(box._timer);
    box._timer = setTimeout(() => box.classList.remove("is-visible"), 3400);
  }

  /* ---------- Tombol mengambang: tema & kembali ke atas ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-bs-theme", theme);
    setStored(KEYS.theme, theme);
    const icon = $("#themeToggle i");
    if (icon) {
      icon.className = "fa-solid fa-" + (theme === "dark" ? "sun" : "moon");
    }
  }

  function initFloatingControls() {
    if ($(".er-floating")) return;
    const isDark = document.documentElement.getAttribute("data-bs-theme") === "dark";

    const wrap = document.createElement("div");
    wrap.className = "er-floating";
    wrap.innerHTML =
      '<button type="button" id="themeToggle" class="er-fab" aria-label="Ubah tema tampilan" title="Ubah tema tampilan">' +
      '<i class="fa-solid fa-' + (isDark ? "sun" : "moon") + '"></i></button>' +
      '<button type="button" id="backToTop" class="er-fab" aria-label="Kembali ke atas" title="Kembali ke atas">' +
      '<i class="fa-solid fa-arrow-up"></i></button>';
    document.body.appendChild(wrap);

    $("#themeToggle").addEventListener("click", () => {
      const next =
        document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });

    const topButton = $("#backToTop");
    const updateVisibility = () => {
      topButton.classList.toggle("is-visible", window.scrollY > 320);
    };
    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();

    topButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Aksesibilitas & navigasi ---------- */
  function initNavigation() {
    const main = $("main") || $("section");
    if (main && !main.id) main.id = "main-content";

    const skip = document.createElement("a");
    skip.className = "skip-link";
    skip.href = main ? "#" + main.id : "#main-content";
    skip.textContent = "Lewati ke konten utama";
    document.body.prepend(skip);

    const page = fileName();
    $$("header .nav-link").forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (href === page || (page === "" && href === "index.html")) {
        link.classList.add("active");
      }
    });
    $$("header .dropdown-item").forEach((link) => {
      const target = (link.getAttribute("href") || "").split("#")[0];
      if (target === page) link.classList.add("active");
    });

    // Sorot otomatis menu sesuai bagian yang sedang terlihat di halaman utama.
    if (page === "index.html" || page === "") {
      const pairs = [];
      ["#hero", "#about", "#services", "#recent", "#faq"].forEach((id) => {
        const section = $(id);
        const link = $('header .nav-link[href="' + id + '"]');
        if (section && link) pairs.push([section, link]);
      });
      if (pairs.length && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              pairs.forEach(([section, link]) => {
                link.classList.toggle("active", section === entry.target);
              });
            });
          },
          { rootMargin: "-25% 0px -65% 0px" }
        );
        pairs.forEach(([section]) => observer.observe(section));
      }
    }

    // Tutup menu bootstrap saat tautan diklik di layar kecil.
    $$("header .navbar-collapse a").forEach((link) => {
      link.addEventListener("click", () => {
        const collapse = $("#navbarSupportedContent");
        if (window.innerWidth < 992 && collapse && typeof bootstrap !== "undefined") {
          const instance = bootstrap.Collapse.getInstance(collapse);
          if (instance) instance.hide();
        }
      });
    });

    // Tautan placeholder tidak boleh menggulir halaman ke atas secara mendadak.
    $$('a[href="#"], a[href=""]').forEach((link) => {
      link.addEventListener("click", (event) => event.preventDefault());
    });

    // Form pencarian di navbar membawa pengguna ke halaman laporan.
    const searchForm = $('header form[role="search"]');
    if (searchForm) {
      const placeholder = $("input", searchForm);
      const button = $("button", searchForm);
      if (placeholder) {
        placeholder.placeholder = "Cari laporan...";
        placeholder.setAttribute("aria-label", "Cari laporan");
      }
      if (button) button.textContent = "Cari";
      searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = placeholder ? placeholder.value.trim() : "";
        location.href = "reports.html" + (query ? "?q=" + encodeURIComponent(query) : "");
      });
    }
  }

  /* ============================================================
     Halaman Laporan: pencarian, filter, urutan, halaman & form
     ============================================================ */

  const SEED_DATES = [
    "2026-09-22", "2026-09-21", "2026-09-20", "2026-09-19", "2026-09-18",
    "2026-09-17", "2026-09-16", "2026-09-15", "2026-09-14", "2026-09-13",
  ];

  function readImage(file) {
    if (!file || !file.type.startsWith("image/")) return Promise.resolve(PLACEHOLDER_IMAGE);
    if (file.size > 180 * 1024) return Promise.resolve(PLACEHOLDER_IMAGE);
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => resolve(PLACEHOLDER_IMAGE);
      reader.readAsDataURL(file);
    });
  }

  function buildReportCard(report) {
    const card = document.createElement("div");
    card.className = "col-sm-12 col-lg-4 col-md-6 mb-3 rounded-5";
    card.dataset.report = report.id;
    card.dataset.category = String(report.category || "").toLowerCase();
    card.dataset.title = report.title;
    card.dataset.description = report.description;
    card.dataset.author = report.author || "Kamu";
    card.dataset.date = report.date || new Date().toISOString().slice(0, 10);
    card.dataset.views = String(report.views || 0);

    card.innerHTML =
      '<div class="card h-100">' +
      '<span class="badge badge-category position-absolute px-3 py-2 text-white" style="background-color:rgba(0,0,0,.5)">' +
      escapeHtml(report.category) + "</span>" +
      '<span class="badge bg-success position-absolute card-status">Baru</span>' +
      '<img src="' + escapeHtml(report.image || PLACEHOLDER_IMAGE) + '" alt="Foto bukti laporan ' +
      escapeHtml(report.title) + '" style="height:350px" class="rounded-2">' +
      '<div class="card-body d-flex flex-column">' +
      '<h5 class="card-title">' + escapeHtml(report.title) + "</h5>" +
      '<p class="mb-4"><small>By: <span class="fw-semibold">' + escapeHtml(report.author || "Kamu") +
      "</span> &middot; Baru saja</small></p>" +
      '<p class="card-text flex-grow-1">' + escapeHtml(report.description) + "</p>" +
      '<button type="button" class="btn btn-primary mt-auto" data-detail="' + escapeHtml(report.id) +
      '">Lihat Selengkapnya</button>' +
      "</div></div>";
    return card;
  }

  function showReportDetail(report) {
    const modal = document.createElement("div");
    modal.className = "modal fade";
    modal.tabIndex = -1;
    modal.innerHTML =
      '<div class="modal-dialog modal-lg modal-dialog-centered"><div class="modal-content">' +
      '<div class="modal-header bg-primary text-white">' +
      '<h5 class="modal-title">' + escapeHtml(report.title) + "</h5>" +
      '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Tutup"></button>' +
      "</div>" +
      '<div class="modal-body">' +
      '<img src="' + escapeHtml(report.image || PLACEHOLDER_IMAGE) + '" class="img-fluid rounded mb-3" alt="Foto bukti laporan">' +
      '<p class="mb-2"><span class="badge bg-primary">' + escapeHtml(report.category) +
      '</span> <span class="badge bg-success">Baru</span></p>' +
      '<p class="text-muted small">Oleh ' + escapeHtml(report.author || "Kamu") + " &middot; " +
      escapeHtml(report.date) + "</p>" +
      '<p class="lh-lg">' + escapeHtml(report.description) + "</p>" +
      "</div>" +
      '<div class="modal-footer"><button type="button" class="btn btn-primary" data-bs-dismiss="modal">Tutup</button></div>' +
      "</div></div>";
    document.body.appendChild(modal);

    if (typeof bootstrap === "undefined" || !bootstrap.Modal) {
      window.alert(report.title + "\n\n" + report.description);
      modal.remove();
      return;
    }
    const instance = bootstrap.Modal.getOrCreateInstance(modal);
    instance.show();
    modal.addEventListener("hidden.bs.modal", () => {
      instance.dispose();
      modal.remove();
    }, { once: true });
  }

  function initReportsPage() {
    if (fileName() !== "reports.html") return;
    const grid = $("#reportGrid");
    if (!grid) return;

    const cards = [];

    // Beri metadata pada kartu bawaan agar bisa dicari, difilter, dan diurutkan.
    Array.from(grid.children).forEach((card, index) => {
      if (!card.classList.contains("col-sm-12")) return;
      const cardBody = $(".card", card);
      const category = ($(".position-absolute a", card)?.textContent || "Umum").trim();
      card.dataset.report = "seed-" + index;
      card.dataset.category = category.toLowerCase();
      card.dataset.title = ($(".card-title", card)?.textContent || "").trim();
      card.dataset.description = ($(".card-text", card)?.textContent || "").trim();
      card.dataset.author = ($("small a", card)?.textContent || "").trim();
      card.dataset.date = SEED_DATES[index] || SEED_DATES[SEED_DATES.length - 1];
      card.dataset.views = String(Math.max(10, 180 - index * 11));

      const badge = $(".position-absolute", card);
      if (badge) badge.classList.add("badge-category");
      if (cardBody && !$(".card-status", cardBody)) {
        const status = document.createElement("span");
        const processed = index % 4 !== 0;
        status.className =
          "badge position-absolute card-status " +
          (processed ? "bg-warning text-dark" : "bg-success");
        status.textContent = processed ? "Diproses" : "Selesai";
        cardBody.prepend(status);
      }
      cards.push(card);
    });

    // Muat laporan yang dibuat pengguna (tersimpan di browser).
    const userReports = getStored(KEYS.reports, []);
    if (Array.isArray(userReports)) {
      userReports.forEach((report) => {
        if (!report || !report.title) return;
        const card = buildReportCard(report);
        grid.appendChild(card);
        cards.push(card);
      });
    }

    const searchInput = $("#reportSearch");
    const categorySelect = $("#categoryFilter");
    const sortSelect = $("#sortSelect");
    const filterButton = $("#filterButton");
    const countEl = $("#resultsCount");
    let emptyState = $("#reportEmpty");
    if (!emptyState) {
      emptyState = document.createElement("div");
      emptyState.id = "reportEmpty";
      emptyState.className = "empty-state d-none";
      emptyState.innerHTML =
        '<i class="fa-solid fa-magnifying-glass"></i>' +
        "<h4 class=\"mt-3\">Tidak ada laporan yang cocok</h4>" +
        "<p>Coba kata kunci lain atau ubah filter kategori.</p>";
      grid.after(emptyState);
    }

    const params = new URLSearchParams(location.search);
    if (params.has("q") && searchInput) searchInput.value = params.get("q");

    let currentPage = 1;
    const perPage = 6;

    function getFiltered() {
      const query = (searchInput?.value || "").trim().toLowerCase();
      const category = categorySelect?.value || "";
      const list = cards.filter((card) => {
        const haystack = [
          card.dataset.title,
          card.dataset.description,
          card.dataset.author,
          card.dataset.category,
        ].join(" ").toLowerCase();
        return (!query || haystack.includes(query)) && (!category || card.dataset.category === category);
      });

      const sort = sortSelect?.value || "newest";
      if (sort === "oldest") {
        list.sort((a, b) => new Date(a.dataset.date) - new Date(b.dataset.date));
      } else if (sort === "popular") {
        list.sort((a, b) => Number(b.dataset.views) - Number(a.dataset.views));
      } else {
        list.sort((a, b) => new Date(b.dataset.date) - new Date(a.dataset.date));
      }
      return list;
    }

    function renderPagination(pages) {
      const ul = $("#reportPagination");
      if (!ul) return;
      if (pages <= 1) {
        ul.innerHTML = "";
        return;
      }
      let html = '<li class="page-item' + (currentPage === 1 ? " disabled" : "") + '">' +
        '<button class="page-link" data-page="' + (currentPage - 1) + '"' +
        (currentPage === 1 ? " disabled" : "") + ">Sebelumnya</button></li>";
      for (let page = 1; page <= pages; page += 1) {
        html += '<li class="page-item' + (page === currentPage ? " active" : "") + '">' +
          '<button class="page-link" data-page="' + page + '">' + page + "</button></li>";
      }
      html += '<li class="page-item' + (currentPage === pages ? " disabled" : "") + '">' +
        '<button class="page-link" data-page="' + (currentPage + 1) + '"' +
        (currentPage === pages ? " disabled" : "") + ">Setelahnya</button></li>";
      ul.innerHTML = html;

      $$("button[data-page]", ul).forEach((button) => {
        button.addEventListener("click", () => {
          currentPage = Number(button.dataset.page);
          render();
          $(".report-toolbar")?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    }

    function render() {
      const list = getFiltered();
      const pages = Math.max(1, Math.ceil(list.length / perPage));
      currentPage = Math.min(Math.max(1, currentPage), pages);
      const visible = list.slice((currentPage - 1) * perPage, currentPage * perPage);
      const visibleIds = new Set(visible.map((card) => card.dataset.report));

      // Susun ulang kartu sesuai urutan yang dipilih pengguna.
      list.forEach((card) => grid.appendChild(card));

      cards.forEach((card) => {
        card.style.display = visibleIds.has(card.dataset.report) ? "" : "none";
      });

      if (countEl) {
        countEl.textContent = "Menampilkan " + visible.length + " dari " + list.length + " laporan";
      }
      emptyState.classList.toggle("d-none", list.length > 0);
      renderPagination(pages);
    }

    [searchInput, categorySelect, sortSelect].forEach((control) => {
      control?.addEventListener(control.tagName === "INPUT" ? "input" : "change", () => {
        currentPage = 1;
        render();
      });
    });
    filterButton?.addEventListener("click", () => {
      currentPage = 1;
      render();
      toast("Filter laporan diterapkan.");
    });

    grid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-detail]");
      if (!button) return;
      const report = userReports.find((item) => item && item.id === button.dataset.detail);
      if (report) showReportDetail(report);
    });

    // Form "Lapor!" membuat laporan baru dan menyimpannya di browser.
    const form = $("#reportForm");
    if (form) {
      const photoInput = $("#reportPhoto");
      let previewUrl = null;
      photoInput?.addEventListener("change", () => {
        let preview = $("#photoPreview");
        if (!preview) {
          preview = document.createElement("img");
          preview.id = "photoPreview";
          preview.className = "img-fluid rounded mt-3 d-none";
          preview.alt = "Pratinjau foto laporan";
          preview.style.maxHeight = "160px";
          photoInput.parentElement.appendChild(preview);
        }
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = null;
        const file = photoInput.files[0];
        if (file) {
          previewUrl = URL.createObjectURL(file);
          preview.src = previewUrl;
          preview.classList.remove("d-none");
        } else {
          preview.classList.add("d-none");
          preview.removeAttribute("src");
        }
      });

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const file = photoInput?.files[0];
        const image = await readImage(file);
        const report = {
          id: "user-" + Date.now(),
          title: $("#reportTitle").value.trim(),
          category: $("#reportCategory").value,
          description: $("#reportDescription").value.trim(),
          author: "Kamu",
          date: new Date().toISOString().slice(0, 10),
          views: 0,
          image: image,
        };
        if (!report.title || !report.category || !report.description) return;

        userReports.unshift(report);
        if (!setStored(KEYS.reports, userReports)) {
          report.image = PLACEHOLDER_IMAGE;
          setStored(KEYS.reports, userReports);
          toast("Laporan dibuat. Foto terlalu besar untuk disimpan.", "info");
        } else {
          toast("Laporan berhasil dikirim. Terima kasih!");
        }

        const card = buildReportCard(report);
        grid.insertBefore(card, grid.firstChild);
        cards.unshift(card);

        form.reset();
        const preview = $("#photoPreview");
        if (preview) {
          preview.classList.add("d-none");
          preview.removeAttribute("src");
        }
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
          previewUrl = null;
        }

        const modalElement = form.closest(".modal");
        if (modalElement && typeof bootstrap !== "undefined" && bootstrap.Modal) {
          bootstrap.Modal.getOrCreateInstance(modalElement).hide();
        }

        if (searchInput) searchInput.value = "";
        if (categorySelect) categorySelect.value = "";
        if (sortSelect) sortSelect.value = "newest";
        currentPage = 1;
        render();
      });
    }

    render();
  }

  /* ============================================================
     Halaman detail: komentar & status laporan
     ============================================================ */

  function initDetailPage() {
    const commentForm = $$("form").find((form) => $('textarea[name="comment"]', form));
    if (!commentForm) return;

    const page = fileName();
    const storageKey = KEYS.comments + ":" + page;

    const list = document.createElement("div");
    list.id = "commentList";
    list.className = "comment-list mb-4";
    commentForm.before(list);

    function renderComments() {
      const storedComments = getStored(storageKey, []);
      const comments = Array.isArray(storedComments)
        ? storedComments.filter((comment) => comment && typeof comment === "object")
        : [];
      if (!comments.length) {
        list.innerHTML =
          '<p class="text-muted mb-0">Belum ada komentar. Jadilah yang pertama memberi tanggapan.</p>';
        return;
      }
      list.innerHTML = comments
        .map(
          (comment) =>
            '<div class="comment-item">' +
            '<div class="comment-avatar">' + escapeHtml(String(comment.author || "K").charAt(0)) + "</div>" +
            '<div class="comment-body">' +
            '<div class="d-flex justify-content-between flex-wrap gap-2">' +
            '<strong>' + escapeHtml(comment.author || "Kamu") + "</strong>" +
            '<small class="text-muted">' + escapeHtml(comment.time || "") + "</small>" +
            "</div>" +
            "<p>" + escapeHtml(comment.text) + "</p>" +
            "</div></div>"
        )
        .join("");
    }

    commentForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const textarea = $('textarea[name="comment"]', commentForm);
      const text = textarea ? textarea.value.trim() : "";
      if (!text) return;
      const storedComments = getStored(storageKey, []);
      const comments = Array.isArray(storedComments) ? storedComments : [];
      comments.push({
        author: "Kamu",
        text: text,
        time: new Date().toLocaleString("id-ID", {
          day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
        }),
      });
      setStored(storageKey, comments);
      textarea.value = "";
      renderComments();
      toast("Komentar berhasil ditambahkan.");
    });

    renderComments();

    // Kartu status pada sidebar.
    const sidebarCard = $(".col-lg-4 .card.shadow-sm");
    if (sidebarCard && !$("#reportStatusCard")) {
      const statusCard = document.createElement("div");
      statusCard.id = "reportStatusCard";
      statusCard.className = "card shadow-sm mb-4";
      statusCard.innerHTML =
        '<div class="card-header fw-bold">Status Laporan</div>' +
        '<div class="card-body">' +
        '<span class="badge bg-warning text-dark mb-3">Sedang Diproses</span>' +
        '<ul class="timeline">' +
        "<li>Laporan diterima</li>" +
        "<li>Sedang ditinjau tim terkait</li>" +
        '<li class="pending">Menunggu tindak lanjut</li>' +
        "</ul></div>";
      sidebarCard.before(statusCard);
    }
  }

  /* ---------- Inisialisasi ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initFloatingControls();
    initReportsPage();
    initDetailPage();
  });
})();
