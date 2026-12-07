/* ============================================================
   AVTOBOZOR — FILTER.JS
   Katalog filtri · qidiruv · saralash · URL parametrlari
   ============================================================ */

/* ============================================================
   1. HOLAT (state)
   ============================================================ */
const filterState = {
  brand: "",
  model: "",
  minPrice: "",
  maxPrice: "",
  minYear: "",
  maxYear: "",
  fuel: "",
  transmission: "",
  body: "",
  region: "",
  search: "",
  sort: "default"
};

/* ============================================================
   2. URL → STATE
   ============================================================ */
function readFromURL() {
  const params = new URLSearchParams(window.location.search);

  filterState.brand = params.get("brand") || "";
  filterState.model = params.get("model") || "";
  filterState.minPrice = params.get("minPrice") || "";
  filterState.maxPrice = params.get("maxPrice") || "";
  filterState.minYear = params.get("minYear") || "";
  filterState.maxYear = params.get("maxYear") || "";
  filterState.fuel = params.get("fuel") || "";
  filterState.transmission = params.get("transmission") || "";
  filterState.body = params.get("body") || "";
  filterState.region = params.get("region") || "";
  filterState.search = params.get("q") || "";
  filterState.sort = params.get("sort") || "default";
}

/* ============================================================
   3. STATE → FORMA (inputlarni to'ldirish)
   ============================================================ */
function fillFormFromState() {
  const map = {
    filterBrand: filterState.brand,
    filterModel: filterState.model,
    filterMinPrice: filterState.minPrice,
    filterMaxPrice: filterState.maxPrice,
    filterMinYear: filterState.minYear,
    filterMaxYear: filterState.maxYear,
    filterFuel: filterState.fuel,
    filterTransmission: filterState.transmission,
    filterBody: filterState.body,
    filterRegion: filterState.region
  };

  Object.entries(map).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.value = value;
  });

  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = filterState.search;

  const sortSelect = document.getElementById("sortSelect");
  if (sortSelect) sortSelect.value = filterState.sort;
}

/* ============================================================
   4. FORMA → STATE
   ============================================================ */
function readFromForm() {
  const get = (id) => document.getElementById(id)?.value?.trim() || "";

  filterState.brand = get("filterBrand");
  filterState.model = get("filterModel");
  filterState.minPrice = get("filterMinPrice");
  filterState.maxPrice = get("filterMaxPrice");
  filterState.minYear = get("filterMinYear");
  filterState.maxYear = get("filterMaxYear");
  filterState.fuel = get("filterFuel");
  filterState.transmission = get("filterTransmission");
  filterState.body = get("filterBody");
  filterState.region = get("filterRegion");
  filterState.search = get("searchInput");
  filterState.sort = document.getElementById("sortSelect")?.value || "default";
}

/* ============================================================
   5. FILTRLASH
   ============================================================ */
function applyFilters(cars) {
  const {
    brand,
    model,
    minPrice,
    maxPrice,
    minYear,
    maxYear,
    fuel,
    transmission,
    body,
    region,
    search
  } = filterState;

  const q = search.toLowerCase().trim();

  return cars.filter((car) => {
    if (brand && car.brand !== brand) return false;
    if (model && !car.model.toLowerCase().includes(model.toLowerCase())) return false;

    if (minPrice && Number(car.price) < Number(minPrice)) return false;
    if (maxPrice && Number(car.price) > Number(maxPrice)) return false;

    if (minYear && Number(car.year) < Number(minYear)) return false;
    if (maxYear && Number(car.year) > Number(maxYear)) return false;

    if (fuel && car.fuel !== fuel) return false;
    if (transmission && car.transmission !== transmission) return false;
    if (body && car.body !== body) return false;
    if (region && car.region !== region) return false;

    if (q) {
      const haystack = `${car.brand} ${car.model} ${car.description} ${car.region}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

/* ============================================================
   6. SARALASH
   ============================================================ */
function applySort(cars) {
  const sorted = [...cars];

  switch (filterState.sort) {
    case "price-asc":
      sorted.sort((a, b) => Number(a.price) - Number(b.price));
      break;
    case "price-desc":
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
      break;
    case "year-desc":
      sorted.sort((a, b) => Number(b.year) - Number(a.year));
      break;
    case "year-asc":
      sorted.sort((a, b) => Number(a.year) - Number(b.year));
      break;
    default:
      // "default" — featured birinchi, keyin id bo'yicha
      sorted.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return a.id - b.id;
      });
  }

  return sorted;
}

/* ============================================================
   7. URL YANGILASH (history.replaceState)
   ============================================================ */
function syncURL() {
  const params = new URLSearchParams();

  Object.entries(filterState).forEach(([key, value]) => {
    if (!value) return;
    if (key === "sort" && value === "default") return;
    if (key === "search") {
      params.set("q", value);
    } else {
      params.set(key, value);
    }
  });

  const url = params.toString()
    ? `${window.location.pathname}?${params.toString()}`
    : window.location.pathname;

  history.replaceState(null, "", url);
}

/* ============================================================
   8. NATIJANI CHIQARISH
   ============================================================ */
function renderFilteredCars() {
  const all = typeof getAllCars === "function" ? getAllCars() : [];
  const filtered = applyFilters(all);
  const sorted = applySort(filtered);

  const countEl = document.getElementById("resultCount");
  if (countEl) {
    countEl.textContent = `${sorted.length} ta avtomobil topildi`;
  }

  if (typeof renderCars === "function") {
    renderCars(sorted, "carsGrid");
  }

  const empty = document.getElementById("emptyState");
  if (empty) {
    empty.hidden = sorted.length !== 0;
  }
}

/* ============================================================
   9. FILTRLARNI TOZALASH
   ============================================================ */
function clearAllFilters() {
  Object.keys(filterState).forEach((key) => {
    filterState[key] = key === "sort" ? "default" : "";
  });

  // Forma inputlarini bo'shatish
  document.querySelectorAll("#filterForm input, #filterForm select").forEach((el) => {
    el.value = "";
  });

  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = "";

  const sortSelect = document.getElementById("sortSelect");
  if (sortSelect) sortSelect.value = "default";

  syncURL();
  renderFilteredCars();

  if (typeof showToast === "function") {
    showToast("Filterlar tozalandi", "info");
  }
}

/* ============================================================
   10. EVENT BINDING
   ============================================================ */
function initFilterEvents() {
  const filterForm = document.getElementById("filterForm");

  /* Katalog sahifasi bo'lmasa — chiqish */
  if (!filterForm) return;

  /* Formadagi har bir o'zgarish — filter ishga tushadi */
  filterForm.addEventListener("input", () => {
    readFromForm();
    syncURL();
    renderFilteredCars();
  });

  filterForm.addEventListener("change", () => {
    readFromForm();
    syncURL();
    renderFilteredCars();
  });

  /* Qidiruv inputi */
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    let timer = null;
    searchInput.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        filterState.search = searchInput.value.trim();
        syncURL();
        renderFilteredCars();
      }, 250);
    });
  }

  /* Saralash */
  const sortSelect = document.getElementById("sortSelect");
  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      filterState.sort = sortSelect.value;
      syncURL();
      renderFilteredCars();
    });
  }

  /* Tozalash tugmalari */
  const clearBtn = document.getElementById("clearFilters");
  if (clearBtn) clearBtn.addEventListener("click", clearAllFilters);

  const emptyReset = document.getElementById("emptyReset");
  if (emptyReset) emptyReset.addEventListener("click", clearAllFilters);

  /* Mobil filter panel toggle */
  const filterToggle = document.getElementById("filterToggle");
  const filterPanel = document.getElementById("filterPanel");
  if (filterToggle && filterPanel) {
    filterToggle.addEventListener("click", () => {
      filterPanel.classList.toggle("is-open");
    });

    // Tashqariga bossa yopish
    document.addEventListener("click", (e) => {
      if (!filterPanel.classList.contains("is-open")) return;
      if (filterPanel.contains(e.target) || filterToggle.contains(e.target)) return;
      filterPanel.classList.remove("is-open");
    });
  }
}

/* ============================================================
   11. DOMContentLoaded — ishga tushirish
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("filterForm")) return;

  readFromURL();
  fillFormFromState();
  renderFilteredCars();
  initFilterEvents();

  // Lucide qayta chizish
  if (typeof initLucide === "function") initLucide();
});