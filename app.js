/* Advanced Lighting Resource — Interactive Gallery & UI */

const PROJECTS_URL = "content/projects.json";
const OPTIMIZED_MANIFEST_URL = "assets/images/optimized/manifest.json";

let allProjects = [];
let imageManifest = {};
let activeFilter = "all";

/* ---------- Helpers ---------- */
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizePath(path) {
  if (!path) return "";
  return path.replace(/^\/+/, "");
}

function renderPicture(src, alt, sizes = "(max-width: 760px) 100vw, 560px") {
  const cleanSrc = normalizePath(src);
  const entry = imageManifest[cleanSrc];

  if (entry && entry.mobile && entry.desktop) {
    return `
      <picture>
        <source
          type="image/webp"
          srcset="${escapeHtml(entry.mobile)} 800w, ${escapeHtml(entry.desktop)} 1600w"
          sizes="${escapeHtml(sizes)}"
        />
        <img
          src="${escapeHtml(cleanSrc)}"
          alt="${escapeHtml(alt)}"
          loading="lazy"
          decoding="async"
        />
      </picture>
    `;
  }

  return `
    <img
      src="${escapeHtml(cleanSrc)}"
      alt="${escapeHtml(alt)}"
      loading="lazy"
      decoding="async"
    />
  `;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [year, month] = dateStr.split("-");
  if (!year || !month) return dateStr;
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

/* ---------- Render Gallery ---------- */
function renderProjects() {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  const filtered = allProjects.filter((project) => {
    if (activeFilter === "all") return true;
    return project.type === activeFilter;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No projects found for this filter yet.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((project) => {
      const id = escapeHtml(project.id);
      const title = escapeHtml(project.title);
      const desc = escapeHtml(project.description);
      const category = escapeHtml(project.category || "Electrical Project");
      const location = escapeHtml(project.location || "North Georgia");
      const dateLabel = formatDate(project.date);
      const featuredClass = project.featured ? "is-featured" : "";
      const sampleBadge = project.isPlaceholder
        ? `<span class="badge-sample">Placeholder</span>`
        : "";

      const metaParts = [category, location, dateLabel].filter(Boolean);
      const metaHtml = metaParts
        .map((part) => `<span>${escapeHtml(part)}</span>`)
        .join(`<span class="meta-dot" aria-hidden="true">&bull;</span>`);

      if (project.type === "before-after") {
        return `
          <article class="project-card ${featuredClass}">
            <div class="project-media-pair">
              <button
                class="pair-frame"
                type="button"
                data-project-id="${id}"
                data-view="pair"
                aria-label="View before and after photos for ${title}"
              >
                <span class="photo-badge badge-before">Before</span>
                ${renderPicture(project.beforeImage, `${project.title} — Before`, "(max-width: 760px) 100vw, 280px")}
              </button>
              <button
                class="pair-frame"
                type="button"
                data-project-id="${id}"
                data-view="pair"
                aria-label="View before and after photos for ${title}"
              >
                <span class="photo-badge badge-after">After</span>
                ${sampleBadge}
                ${renderPicture(project.afterImage, `${project.title} — After`, "(max-width: 760px) 100vw, 280px")}
              </button>
            </div>
            <div class="project-body">
              <div class="project-meta">${metaHtml}</div>
              <h3 class="project-title">${title}</h3>
              <p class="project-desc">${desc}</p>
            </div>
          </article>
        `;
      }

      return `
        <article class="project-card ${featuredClass}">
          <button
            class="project-media-single"
            type="button"
            data-project-id="${id}"
            data-view="single"
            aria-label="Enlarge photo for ${title}"
          >
            <span class="photo-badge badge-final">Final Product</span>
            ${sampleBadge}
            ${renderPicture(project.image, project.title, "(max-width: 760px) 100vw, 560px")}
          </button>
          <div class="project-body">
            <div class="project-meta">${metaHtml}</div>
            <h3 class="project-title">${title}</h3>
            <p class="project-desc">${desc}</p>
          </div>
        </article>
      `;
    })
    .join("");
}

/* ---------- Lightbox ---------- */
function openLightbox(projectId) {
  const project = allProjects.find((item) => item.id === projectId);
  if (!project) return;

  const lightbox = document.getElementById("lightbox");
  const media = document.getElementById("lightbox-media");
  const badge = document.getElementById("lightbox-badge");
  const title = document.getElementById("lightbox-title");
  const meta = document.getElementById("lightbox-meta");
  const desc = document.getElementById("lightbox-desc");

  if (!lightbox || !media) return;

  if (project.type === "before-after") {
    media.innerHTML = `
      <div class="lightbox-pair">
        <figure>
          <span class="photo-badge badge-before">Before</span>
          <img src="${escapeHtml(normalizePath(project.beforeImage))}" alt="${escapeHtml(project.title)} — Before" />
        </figure>
        <figure>
          <span class="photo-badge badge-after">After</span>
          <img src="${escapeHtml(normalizePath(project.afterImage))}" alt="${escapeHtml(project.title)} — After" />
        </figure>
      </div>
    `;
    badge.textContent = "Before & After";
  } else {
    media.innerHTML = `
      <img src="${escapeHtml(normalizePath(project.image))}" alt="${escapeHtml(project.title)}" />
    `;
    badge.textContent = "Final Product";
  }

  title.textContent = project.title || "";
  meta.textContent = [project.category, project.location, formatDate(project.date)]
    .filter(Boolean)
    .join(" • ");
  desc.textContent = project.description || "";

  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  const lightbox = document.getElementById("lightbox");
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

/* ---------- Data Loading ---------- */
async function loadGallery() {
  const grid = document.getElementById("projects-grid");
  try {
    const [projectsRes, manifestRes] = await Promise.allSettled([
      fetch(PROJECTS_URL),
      fetch(OPTIMIZED_MANIFEST_URL),
    ]);

    if (manifestRes.status === "fulfilled" && manifestRes.value.ok) {
      imageManifest = await manifestRes.value.json();
    }

    if (projectsRes.status === "fulfilled" && projectsRes.value.ok) {
      const data = await projectsRes.value.json();
      allProjects = Array.isArray(data.projects) ? data.projects : [];
      renderProjects();
    } else {
      throw new Error("Could not load projects.json");
    }
  } catch (err) {
    if (grid) {
      grid.innerHTML = `<div class="empty-state">Unable to load project gallery right now. Please refresh or call (949) 697-2100.</div>`;
    }
    console.error("Gallery load error:", err);
  }
}

/* ---------- Event Listeners ---------- */
document.addEventListener("DOMContentLoaded", () => {
  // Update copyright year
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Mobile nav toggle
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        siteNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Filter buttons
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      document.querySelectorAll(".filter-btn").forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });
      renderProjects();
    });
  });

  // Lightbox delegation
  const grid = document.getElementById("projects-grid");
  if (grid) {
    grid.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-project-id]");
      if (trigger) {
        openLightbox(trigger.dataset.projectId);
      }
    });
  }

  document.querySelectorAll("[data-close-lightbox]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });

  // Copy buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        const original = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      } catch {
        btn.textContent = "Select to copy";
      }
    });
  });

  // Load gallery
  loadGallery();
});
