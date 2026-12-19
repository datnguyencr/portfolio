import * as Utils from "./utils.js";
var basePath =
  "https://raw.githubusercontent.com/datnguyencr/datnguyencr/main/data/";
function revealOnScroll() {
  const reveals = document.querySelectorAll(".reveal");

  for (let i = 0; i < reveals.length; i++) {
    const windowHeight = window.innerHeight;
    const elementTop = reveals[i].getBoundingClientRect().top;
    const revealPoint = 100; // how early it triggers

    if (elementTop < windowHeight - revealPoint) {
      reveals[i].classList.add("active");
    } else {
      reveals[i].classList.remove("active"); // remove if you want repeat on scroll back
    }
  }
}

async function loadList({
  jsonUrl,
  containerId,
  countId,
  cardClass = "project-card",
  renderItem,
}) {
  const response = await fetch(jsonUrl);
  const items = await response.json();

  const container = document.getElementById(containerId);
  if (!container) return;

  const fragment = document.createDocumentFragment();

  for (const item of items) {
    const card = document.createElement("div");
    card.className = cardClass;
    card.innerHTML = renderItem(item);
    fragment.appendChild(card);
  }

  container.appendChild(fragment);

  const countElement = document.getElementById(countId);
  if (countElement) countElement.textContent = items.length;
}

function parseInstalls(range) {
  if (!range) return 0;
  const num = parseInt(String(range).replace(/[^0-9]/g, ""), 10);
  return Number.isNaN(num) ? 0 : num;
}

function renderAppCard(item, index) {
  const screenshots = (item.screenshots || []).slice(0, 5);
  const featureImg = item.feature_graphic || item.icon;
  const screenshotsHtml = screenshots
    .map(
      (src, idx) =>
        `<img src="${src}" alt="${item.name} screenshot ${idx + 1}" />`
    )
    .join("");
  const categoryHtml = item.category
    ? `<span class="mobile-badge">${item.category}</span>`
    : "";
  const installsHtml = item.installs_range
    ? `<span class="mobile-badge">${item.installs_range} installs</span>`
    : "";

  return `
    <a href="https://play.google.com/store/apps/details?id=${item.id}" target="_blank" rel="noopener">
      <div class="mobile-feature-wrap">
        <span class="mobile-card-index">#${index}</span>
        <img class="mobile-feature-img" src="${featureImg}" alt="${item.name} feature graphic" />
      </div>
      <div class="mobile-card-body">
        <div class="mobile-card-header">
          <img class="mobile-app-icon" src="${item.icon}" alt="${item.name} icon" />
          <div class="mobile-card-title-wrap">
            <span class="mobile-app-name bebas-neue-regular">${item.name}</span>
            <div class="mobile-card-meta">
              ${categoryHtml}
              ${installsHtml}
            </div>
          </div>
        </div>
        <p class="mobile-app-desc">${item.short_description || ""}</p>
      </div>
      <div class="mobile-screenshots">
        ${screenshotsHtml}
      </div>
    </a>
  `;
}

function renderAppsList(container, items) {
  container.innerHTML = "";
  const fragment = document.createDocumentFragment();
  const quickList = document.getElementById("app-quick-list");
  const quickFragment = document.createDocumentFragment();

  items.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "mobile-project-card" + (index === 0 ? " active" : "");
    card.dataset.appIndex = index;
    card.dataset.feature = item.feature_graphic || item.icon || "";
    card.innerHTML = renderAppCard(item, index + 1);
    fragment.appendChild(card);

    if (quickList) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-app-item" + (index === 0 ? " active" : "");
      btn.dataset.appIndex = index;
      btn.innerHTML = `<img src="${item.icon}" loading="lazy" alt="${item.name}" /><span>${item.name}</span>`;
      quickFragment.appendChild(btn);
    }
  });

  container.appendChild(fragment);
  if (quickList) {
    quickList.innerHTML = "";
    quickList.appendChild(quickFragment);
  }
}

function renderOverviewCarousel(items) {
  const track = document.getElementById("overview-carousel-track");
  if (!track || !items.length) return;

  const itemHtml = items
    .map((item) => {
      const featureImg = item.feature_graphic || item.icon;
      return `
      <a class="overview-carousel-item" href="https://play.google.com/store/apps/details?id=${item.id}" target="_blank" rel="noopener">
        <div class="overview-carousel-feature">
          <img src="${featureImg}" loading="lazy" alt="${item.name} feature" />
        </div>
        <div class="overview-carousel-body">
          <div class="overview-carousel-head">
            <img class="overview-carousel-icon" src="${item.icon}" loading="lazy" alt="${item.name}" />
            <div class="overview-carousel-info">
              <span class="overview-carousel-name">${item.name}</span>
              ${item.installs_range ? `<span class="overview-carousel-meta">${item.installs_range} installs</span>` : ""}
            </div>
          </div>
          <p class="overview-carousel-desc">${item.short_description || ""}</p>
        </div>
      </a>
    `;
    })
    .join("");

  // Duplicate items for seamless left-to-right loop, 10s per project
  track.innerHTML = itemHtml + itemHtml;
  track.style.animationDuration = `${items.length * 10}s`;
}

async function loadApps() {
  const response = await fetch(`${basePath}apps.json`);
  const items = await response.json();

  const container = document.getElementById("app-list");
  if (!container) return;

  const countElement = document.getElementById("mobile-count");
  if (countElement) countElement.textContent = items.length;

  renderAppsList(container, items);
  renderOverviewCarousel(items);

  const bgBlur = document.getElementById("bg-feature-blur");
  if (bgBlur) {
    container.addEventListener("mouseover", (e) => {
      const card = e.target.closest(".mobile-project-card");
      if (!card || !card.dataset.feature) return;
      bgBlur.style.backgroundImage = `url("${card.dataset.feature}")`;
      bgBlur.classList.add("active");
    });

    container.addEventListener("mouseleave", () => {
      bgBlur.classList.remove("active");
    });
  }

  const quickList = document.getElementById("app-quick-list");
  if (quickList) {
    quickList.addEventListener("click", (e) => {
      const btn = e.target.closest(".quick-app-item");
      if (!btn) return;
      const idx = btn.dataset.appIndex;

      quickList.querySelectorAll(".quick-app-item").forEach((el) => {
        el.classList.toggle("active", el === btn);
      });

      const targetCard = container.querySelector(
        `.mobile-project-card[data-app-index="${idx}"]`
      );
      if (targetCard) {
        container.querySelectorAll(".mobile-project-card").forEach((c) => {
          c.classList.toggle("active", c === targetCard);
        });
        targetCard.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      }
    });
  }

  const sortBar = document.getElementById("mobile-sort-bar");
  if (!sortBar) return;

  let currentSort = "default";
  let ascending = true;

  sortBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".sort-btn");
    if (!btn) return;

    const sortBy = btn.dataset.sort;
    if (sortBy === currentSort && sortBy !== "default") {
      ascending = !ascending;
    } else {
      currentSort = sortBy;
      ascending = sortBy !== "installs";
    }

    sortBar.querySelectorAll(".sort-btn").forEach((b) => {
      b.classList.toggle("active", b === btn);
      const baseLabel = b.dataset.label || b.textContent.replace(/ [↑↓]$/, "");
      b.dataset.label = baseLabel;
      b.textContent =
        b === btn && sortBy !== "default"
          ? `${baseLabel} ${ascending ? "↑" : "↓"}`
          : baseLabel;
    });

    if (sortBy === "default") {
      renderAppsList(container, items);
  renderOverviewCarousel(items);

  const bgBlur = document.getElementById("bg-feature-blur");
  if (bgBlur) {
    container.addEventListener("mouseover", (e) => {
      const card = e.target.closest(".mobile-project-card");
      if (!card || !card.dataset.feature) return;
      bgBlur.style.backgroundImage = `url("${card.dataset.feature}")`;
      bgBlur.classList.add("active");
    });

    container.addEventListener("mouseleave", () => {
      bgBlur.classList.remove("active");
    });
  }
      return;
    }

    const sorted = [...items].sort((a, b) => {
      let cmp = 0;
      if (sortBy === "name") {
        cmp = (a.name || "").localeCompare(b.name || "");
      } else if (sortBy === "installs") {
        cmp = parseInstalls(a.installs_range) - parseInstalls(b.installs_range);
      } else if (sortBy === "category") {
        cmp = (a.category || "").localeCompare(b.category || "");
      }
      return ascending ? cmp : -cmp;
    });

    renderAppsList(container, sorted);
  });
}

async function loadWebs() {
  loadList({
    jsonUrl: `${basePath}webs.json`,
    containerId: "webs-list",
    countId: "web-count",
    renderItem: (item) => `
    <a href="${item.url}" target="_blank" rel="noopener">
      <div class="thumbnail"><img src="${item.icon}" loading="lazy" alt="${item.name}"></div>
      <div class="title">${item.name}</div>
    </a>
  `,
  });
}

async function loadChromeExtensions() {
  loadList({
    jsonUrl: `${basePath}chrome_extensions.json`,
    containerId: "chrome-store-list",
    countId: "chrome-count",
    renderItem: (item) => `
    <a href="${item.url}" target="_blank" rel="noopener">
      <div class="thumbnail"><img src="${item.icon}" loading="lazy" alt="${item.name}"></div>
      <div class="title">${item.name}</div>
    </a>
  `,
  });
}

async function calculateYearOfExperience() {
  const startYear = 2012;
  const currentYear = new Date().getFullYear();
  const experience = currentYear - startYear;
  document.getElementById("experience-years").textContent = experience;
}

loadApps();
loadWebs();
loadChromeExtensions();
calculateYearOfExperience();
function setupTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");
  const viewport = document.querySelector(".tab-viewport");

  function activateTab(tabName) {
    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });

    if (viewport) viewport.scrollTop = 0;
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activateTab(btn.dataset.tab);
    });
  });

  document.querySelectorAll("[data-goto-tab]").forEach((el) => {
    el.addEventListener("click", () => {
      activateTab(el.dataset.gotoTab);
    });
  });
}

setupTabs();
if (Utils.isProduction()) {
  Utils.enableContentProtection();
}
