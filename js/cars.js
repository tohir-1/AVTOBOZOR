/* ============================================================
   AVTOBOZOR — CARS.JS
   Avtomobil kartalarini yaratish va chiqarish
   ============================================================ */

/* ============================================================
   1. FORMATLASH YORDAMCHILARI
   ============================================================ */

/* Narxni formatlash: 125000000 → "125 000 000 so'm" */
function formatPrice(value) {
  const num = Number(value) || 0;
  return num.toLocaleString("uz-UZ").replace(/,/g, " ") + " so'm";
}

/* Yurgan masofani formatlash: 45000 → "45 000 km" */
function formatMileage(value) {
  const num = Number(value) || 0;
  return num.toLocaleString("uz-UZ").replace(/,/g, " ") + " km";
}

/* Fallback rasm (SVG data URI) */
const FALLBACK_IMG =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250" viewBox="0 0 400 250">
      <rect width="400" height="250" fill="#151D30"/>
      <g fill="#4169FF" opacity="0.35">
        <path d="M120 140h160l-14-34H134l-14 34zm-12 10h184v20H108v-20z"/>
        <circle cx="150" cy="172" r="14"/>
        <circle cx="250" cy="172" r="14"/>
      </g>
      <text x="200" y="220" text-anchor="middle" fill="#9CA3AF" font-family="Arial" font-size="14">Rasm mavjud emas</text>
    </svg>`
  );

/* Rasm yuklanmasa fallback */
function attachImgFallback(img) {
  img.addEventListener(
    "error",
    () => {
      if (img.src !== FALLBACK_IMG) {
        img.src = FALLBACK_IMG;
      }
    },
    { once: true }
  );
}

/* ============================================================
   2. KARTA YARATISH
   ============================================================ */
function createCarCard(car) {
  const card = document.createElement("article");
  card.className = "car-card";
  card.dataset.id = car.id;

  /* --- Rasm qismi --- */
  const imgWrap = document.createElement("div");
  imgWrap.className = "car-card__img-wrap";

  const img = document.createElement("img");
  img.className = "car-card__img";
  img.alt = `${car.brand} ${car.model}`;
  img.loading = "lazy";
  img.src = (car.images && car.images[0]) || FALLBACK_IMG;
  attachImgFallback(img);
  imgWrap.appendChild(img);

  /* Badge (yangi / tavsiya) */
  if (car.featured) {
    const badge = document.createElement("span");
    badge.className = "car-card__badge car-card__badge--new";
    badge.textContent = "Tavsiya";
    imgWrap.appendChild(badge);
  } else if (car.year >= 2023) {
    const badge = document.createElement("span");
    badge.className = "car-card__badge";
    badge.textContent = "Yangi";
    imgWrap.appendChild(badge);
  }

  /* Favorite tugmasi */
  const favBtn = document.createElement("button");
  favBtn.className = "fav-btn";
  favBtn.setAttribute("aria-label", "Saqlash");
  favBtn.setAttribute("data-fav-id", car.id);
  if (isFavorite(car.id)) favBtn.classList.add("is-active");
  favBtn.innerHTML = '<i data-lucide="heart"></i>';
  favBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleFavorite(car.id);
    favBtn.classList.toggle("is-active", added);
    favBtn.classList.remove("is-bump");
    void favBtn.offsetWidth;
    favBtn.classList.add("is-bump");
  });
  imgWrap.appendChild(favBtn);

  /* --- Body qismi --- */
  const body = document.createElement("div");
  body.className = "car-card__body";

  /* Sarlavha */
  const title = document.createElement("h3");
  title.className = "car-card__title";
  title.textContent = `${car.brand} ${car.model}`;

  /* Narx */
  const price = document.createElement("div");
  price.className = "car-card__price";
  price.textContent = formatPrice(car.price);

  /* Meta (yil, km, yoqilg'i, uzatma) */
  const meta = document.createElement("div");
  meta.className = "car-card__meta";
  meta.innerHTML = `
    <span><i data-lucide="calendar"></i>${car.year}</span>
    <span><i data-lucide="gauge"></i>${formatMileage(car.mileage)}</span>
    <span><i data-lucide="fuel"></i>${car.fuel}</span>
    <span><i data-lucide="settings-2"></i>${car.transmission}</span>
  `;

  /* Footer (region + batafsil) */
  const footer = document.createElement("div");
  footer.className = "car-card__footer";

  const region = document.createElement("span");
  region.className = "car-card__region";
  region.innerHTML = `<i data-lucide="map-pin"></i>${car.region}`;

  const detailBtn = document.createElement("a");
  detailBtn.className = "btn btn--primary car-card__btn";
  detailBtn.href = `car-details.html?id=${car.id}`;
  detailBtn.textContent = "Batafsil";

  footer.appendChild(region);
  footer.appendChild(detailBtn);

  /* Birlashtirish */
  body.appendChild(title);
  body.appendChild(price);
  body.appendChild(meta);
  body.appendChild(footer);

  card.appendChild(imgWrap);
  card.appendChild(body);

  return card;
}

/* ============================================================
   3. RO'YXATNI CHIQARISH
   ============================================================ */
function renderCars(cars, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = "";

  if (!cars || cars.length === 0) {
    const empty = document.getElementById("emptyState");
    if (empty) empty.hidden = false;
    return;
  }

  const empty = document.getElementById("emptyState");
  if (empty) empty.hidden = true;

  const fragment = document.createDocumentFragment();
  cars.forEach((car) => fragment.appendChild(createCarCard(car)));

  container.appendChild(fragment);

  // Lucide ikonkalarini qayta chizish
  if (typeof initLucide === "function") initLucide();
}

/* ============================================================
   4. FEATURED (index.html)
   ============================================================ */
function populateFeatured() {
  const grid = document.getElementById("featuredGrid");
  if (!grid) return;

  const all = typeof getAllCars === "function" ? getAllCars() : [];
  const featured = all.filter((c) => c.featured).slice(0, 6);

  renderCars(featured, "featuredGrid");
}

/* ============================================================
   5. SAQLANGANLAR (favorites.html)
   ============================================================ */
function populateFavorites() {
  const grid = document.getElementById("favGrid");
  if (!grid) return;

  const all = typeof getAllCars === "function" ? getAllCars() : [];
  const favIds = getFavorites();
  const favCars = all.filter((c) => favIds.includes(c.id));

  const countEl = document.getElementById("favResultCount");
  if (countEl) {
    countEl.textContent = `${favCars.length} ta avtomobil saqlangan`;
  }

  const clearBtn = document.getElementById("clearFavs");
  if (clearBtn) {
    clearBtn.hidden = favCars.length === 0;
    clearBtn.onclick = () => {
      if (confirm("Barcha saqlanganlarni o'chirishni tasdiqlaysizmi?")) {
        saveFavorites([]);
        populateFavorites();
        if (typeof showToast === "function") {
          showToast("Saqlanganlar tozalandi", "info");
        }
      }
    };
  }

  const empty = document.getElementById("favEmpty");
  if (!favCars.length) {
    grid.innerHTML = "";
    if (empty) empty.hidden = false;
  } else {
    if (empty) empty.hidden = true;
    renderCars(favCars, "favGrid");
  }
}

/* ============================================================
   6. DOMContentLoaded — sahifaga qarab ishga tushirish
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("featuredGrid")) {
    populateFeatured();
  }
  if (document.getElementById("favGrid")) {
    populateFavorites();
  }
});