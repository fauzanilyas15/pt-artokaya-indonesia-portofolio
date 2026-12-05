let currentLang = localStorage.getItem("artokaya_lang") || "id";
let activeCategory = "all";

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("artokaya_lang", lang);
  document.documentElement.lang = lang;

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  const dict = I18N[lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  const searchInput = document.getElementById("projectSearch");
  if (searchInput) {
    searchInput.placeholder =
      lang === "id"
        ? "Cari sektor industri (contoh: Automotive, Food, Steel, Power Plant)..."
        : "Search industry sector (e.g., Automotive, Food, Steel, Power Plant)...";
  }

  renderProducts(activeCategory);
  renderProjects();
}

function renderProducts(category) {
  activeCategory = category;
  const grid = document.getElementById("productsGrid");
  const gfrpSection = document.getElementById("gfrpSection");
  if (!grid) return;

  if (category === "gfrp") {
    grid.style.display = "none";
    gfrpSection.style.display = "block";
    return;
  } else {
    grid.style.display = "grid";
    gfrpSection.style.display = "block";
  }

  const filtered =
    category === "all"
      ? ROOF_PROFILES
      : ROOF_PROFILES.filter((p) => p.category === category);

  grid.innerHTML = filtered
    .map((p) => {
      const headers = p.customHeaders || [
        "Thick (mm)",
        "kg/m",
        "kg/m²",
        "I (cm⁴/mm)",
        "Z (cm³/mm)"
      ];
      const note = currentLang === "id" ? p.noteId : p.noteEn;

      return `
      <article class="profile-card">
        <div class="profile-diagram">${p.svg}</div>
        <div class="profile-body">
          <div class="profile-head">
            <h3>${p.name}</h3>
            <span class="dim-badge">${p.width} × H ${p.height}</span>
          </div>
          <p class="profile-note">${note}</p>
          <table class="mini-spec-table">
            <thead>
              <tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr>
            </thead>
            <tbody>
              ${p.rows
                .map(
                  (r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join("")}</tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </article>
    `;
    })
    .join("");
}

function renderProjects() {
  const tbody = document.getElementById("projectsBody");
  const countText = document.getElementById("projectCountText");
  const searchVal = (document.getElementById("projectSearch")?.value || "").toLowerCase();
  const yearVal = document.getElementById("yearSelect")?.value || "all";

  if (!tbody) return;

  const filtered = PROJECTS_DATA.filter((item) => {
    const matchesSearch = item.sector.toLowerCase().includes(searchVal);
    const matchesYear = yearVal === "all" || String(item.year) === yearVal;
    return matchesSearch && matchesYear;
  });

  tbody.innerHTML = filtered
    .map(
      (item) => `
    <tr>
      <td><strong>${item.no}</strong></td>
      <td>${item.sector}</td>
      <td>${item.year}</td>
      <td style="text-align: right; font-variant-numeric: tabular-nums;">
        <strong>${item.area.toLocaleString("en-US", { minimumFractionDigits: item.area % 1 !== 0 ? 1 : 0 })}</strong>
      </td>
    </tr>
  `
    )
    .join("");

  if (countText) {
    countText.textContent =
      currentLang === "id"
        ? `Menampilkan ${filtered.length} dari ${PROJECTS_DATA.length} proyek`
        : `Showing ${filtered.length} of ${PROJECTS_DATA.length} projects`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Language switcher
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  // Mobile nav toggle
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  // Product category tabs
  document.querySelectorAll("#productTabs .tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll("#productTabs .tab-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderProducts(btn.dataset.category);
    });
  });

  // Project search & year filter
  document.getElementById("projectSearch")?.addEventListener("input", renderProjects);
  document.getElementById("yearSelect")?.addEventListener("change", renderProjects);

  // Contact form simulation
  document.getElementById("inquiryForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const feedback = document.getElementById("formFeedback");
    feedback.textContent =
      currentLang === "id"
        ? "Terima kasih! Permintaan konsultasi Anda telah tercatat. Tim PT Artokaya Indonesia akan segera menghubungi Anda."
        : "Thank you! Your consultation request has been recorded. PT Artokaya Indonesia's team will contact you shortly.";
    e.target.reset();
  });

  applyLanguage(currentLang);
});
