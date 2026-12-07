/* ============================================================
   AVTOBOZOR — DETAILS.JS
   car-details.html — ID orqali avtomobilni ko'rsatish
   ============================================================ */

/* ============================================================
   1. FALLBACK RASM
   ============================================================ */
const DETAIL_FALLBACK =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#151D30"/>
      <g fill="#4169FF" opacity="0.35">
        <path d="M240 280h320l-28-68H268l-28 68zm-24 20h368v40H216v-40z"/>
        <circle cx="300" cy="344" r="28"/>
        <circle cx="500" cy="344" r="28"/>
      </g>
      <text x="400" y="440" text-anchor="middle" fill="#9CA3AF" font-family="Arial" font-size="20">Rasm mavjud emas</text>
    </svg>`
  );

/* ============================================================
   2. YORDAMCHI FUNKSIYALAR
   ============================================================ */
function dpFormatPrice(v) {
  return (Number(v) || 0).toLocaleString("uz-UZ").replace(/,/g, " ") + " so'm";
}

function dpFormatMileage(v) {
  return (Number(v) || 0).toLocaleString("uz-UZ").replace(/,/g, " ") + " km";
}

/* Xavfsiz textContent o'rnatish */
function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value ?? "—";
}

/* ============================================================
   3. XATO HOLATI
   ============================================================ */
function showDetailsError() {
  const errorBox = document.getElementById("detailsError");
  const content = document.getElementById("detailsContent");
  if (errorBox) errorBox.hidden = false;
  if (content) content.hidden = true;
}

/* ============================================================
   4. GALEREYA
   ============================================================ */
function renderGallery(images, altText) {
  const mainImg = document.getElementById("mainImage");
  const thumbs = document.getElementById("thumbs");
  if (!mainImg || !thumbs) return;

  const list = Array.isArray(images) && images.length > 0 ? images : [DETAIL_FALLBACK];

  /* Asosiy rasm */
  mainImg.src = list[0];
  mainImg.alt = altText;
  mainImg.onerror = () => {
    if (mainImg.src !== DETAIL_FALLBACK) mainImg.src = DETAIL_FALLBACK;
  };

  /* Thumbnail'lar */
  thumbs.innerHTML = "";

  list.forEach((src, i) => {
    const btn = document.createElement("button");
    btn.className = "details__thumb" + (i === 0 ? " is-active" : "");
    btn.type = "button";
    btn.setAttribute("aria-label", `Rasm ${i + 1}`);

    const img = document.createElement("img");
    img.src = src;
    img.alt = `${altText} — rasm ${i + 1}`;
    img.loading = "lazy";
    img.onerror = () => {
      if (img.src !== DETAIL_FALLBACK) img.src = DETAIL_FALLBACK;
    };

    btn.appendChild(img);
    btn.addEventListener("click", () => {
      mainImg.src = src;
      thumbs.querySelectorAll(".details__thumb").forEach((t) => t.classList.remove("is-active"));
      btn.classList.add("is-active");
    });

    thumbs.appendChild(btn);
  });
}

/* ============================================================
   5. O'XSHASH AVTOMOBILLAR
   ============================================================ */
function renderSimilar(currentCar) {
  const grid = document.getElementById("similarGrid");
  if (!grid) return;

  const all = typeof getAllCars === "function" ? getAllCars() : [];

  // Bir xil brand yoki bir xil body — lekin o'zi emas
  const similar = all
    .filter((c) => c.id !== currentCar.id)
    .filter((c) => c.brand === currentCar.brand || c.body === currentCar.body)
    .slice(0, 3);

  // Agar yetarli bo'lmasa — tasodifiy boshqalar
  if (similar.length < 3) {
    const extra = all
      .filter((c) => c.id !== currentCar.id && !similar.find((s) => s.id === c.id))
      .slice(0, 3 - similar.length);
    similar.push(...extra);
  }

  if (typeof renderCars === "function") {
    renderCars(similar, "similarGrid");
  }
}

/* ============================================================
   6. FAVORITE TUGMASI
   ============================================================ */
function setupFavButton(car) {
  const btn = document.getElementById("favBtn");
  if (!btn) return;

  if (isFavorite(car.id)) {
    btn.classList.add("is-active");
  }

  btn.addEventListener("click", () => {
    const added = toggleFavorite(car.id);
    btn.classList.toggle("is-active", added);
    btn.classList.remove("is-bump");
    void btn.offsetWidth;
    btn.classList.add("is-bump");
  });
}

/* ============================================================
   7. ASOSIY RENDER
   ============================================================ */
function renderCarDetails(car) {
  const content = document.getElementById("detailsContent");
  const errorBox = document.getElementById("detailsError");
  if (content) content.hidden = false;
  if (errorBox) errorBox.hidden = true;

  /* Breadcrumb */
  const crumb = document.getElementById("breadcrumbCurrent");
  if (crumb) crumb.textContent = `${car.brand} ${car.model}`;

  /* Sarlavha va narx */
  setText("detailTitle", `${car.brand} ${car.model}`);
  setText("detailPrice", dpFormatPrice(car.price));

  /* Badge */
  const badge = document.getElementById("detailBadge");
  if (badge) {
    badge.textContent = car.year >= 2023 ? "Yangi" : car.featured ? "Tavsiya" : "Sotuvda";
  }

  /* Specs */
  setText("specYear", car.year);
  setText("specMileage", dpFormatMileage(car.mileage));
  setText("specEngine", car.engine || "—");
  setText("specFuel", car.fuel);
  setText("specTransmission", car.transmission);
  setText("specBody", car.body);
  setText("specColor", car.color);
  setText("specRegion", car.region);

  /* Sotuvchi */
  setText("sellerName", car.seller);
  setText("sellerPhone", car.phone);

  const callBtn = document.getElementById("callBtn");
  if (callBtn) {
    callBtn.href = `tel:${(car.phone || "").replace(/\s+/g, "")}`;
  }

  /* Tavsif */
  setText("detailDescription", car.description || "Tavsif kiritilmagan.");

  /* Galereya */
  renderGallery(car.images, `${car.brand} ${car.model}`);

  /* Favorite */
  setupFavButton(car);

  /* Similar */
  renderSimilar(car);

  /* Lucide */
  if (typeof initLucide === "function") initLucide();

  /* Sahifa sarlavhasi */
  document.title = `${car.brand} ${car.model} — AVTOBOZOR`;
}

/* ============================================================
   8. DOMContentLoaded
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  const section = document.querySelector(".details-section");
  if (!section) return;

  const params = new URLSearchParams(window.location.search);
  const idParam = params.get("id");
  const id = Number(idParam);

  if (!idParam || Number.isNaN(id) || id <= 0) {
    showDetailsError();
    if (typeof initLucide === "function") initLucide();
    return;
  }

  const car = typeof getCarById === "function" ? getCarById(id) : null;

  if (!car) {
    showDetailsError();
    if (typeof initLucide === "function") initLucide();
    return;
  }

  renderCarDetails(car);
});