/* ============================================================
   AVTOBOZOR — FAVORITES.JS
   localStorage asosidagi saqlanganlar boshqaruvi
   ============================================================ */

const FAV_KEY = "avtobozor_favorites";

/* Saqlanganlar ID massivini olish */
function getFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(Number) : [];
  } catch (e) {
    console.warn("Favorites parse error:", e);
    return [];
  }
}

/* Saqlanganlarni yozish */
function saveFavorites(ids) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(ids));
    updateFavCount();
  } catch (e) {
    console.warn("Favorites save error:", e);
  }
}

/* Avtomobil saqlanganmi? */
function isFavorite(id) {
  return getFavorites().includes(Number(id));
}

/* Qo'shish / olib tashlash */
function toggleFavorite(id) {
  const numId = Number(id);
  const current = getFavorites();
  let next;

  if (current.includes(numId)) {
    next = current.filter((x) => x !== numId);
  } else {
    next = [...current, numId];
  }

  saveFavorites(next);

  // Toast
  if (typeof showToast === "function") {
    const added = next.includes(numId);
    showToast(
      added ? "Saqlanganlarga qo'shildi" : "Saqlanganlardan olib tashlandi",
      added ? "success" : "info"
    );
  }

  return next.includes(numId);
}

/* Headerdagi sonni yangilash */
function updateFavCount() {
  const el = document.getElementById("favCount");
  if (!el) return;

  const count = getFavorites().length;
  el.textContent = count;
  el.style.display = count > 0 ? "inline-grid" : "none";

  // Bump animatsiya
  el.classList.remove("is-bump");
  void el.offsetWidth;
  el.classList.add("is-bump");
}

/* DOMContentLoaded'da yangilash */
document.addEventListener("DOMContentLoaded", updateFavCount);