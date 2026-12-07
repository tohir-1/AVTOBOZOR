/* ============================================================
   AVTOBOZOR — MAIN.JS
   ============================================================ */

function initLucide() {
  if (typeof lucide !== "undefined" && lucide.createIcons) {
    lucide.createIcons();
  }
}

const THEME_KEY = "avtobozor_theme";

function getTheme() {
  try { return localStorage.getItem(THEME_KEY) || "dark"; } catch { return "dark"; }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const btn = document.getElementById("themeToggle");
  if (btn) {
    const iconName = theme === "dark" ? "moon" : "sun";
    btn.innerHTML = `<i data-lucide="${iconName}"></i>`;
    initLucide();
  }
  try { localStorage.setItem(THEME_KEY, theme); } catch {}
}

function toggleTheme() {
  const current = getTheme();
  applyTheme(current === "dark" ? "light" : "dark");
}

function initTheme() {
  applyTheme(getTheme());
  const btn = document.getElementById("themeToggle");
  if (btn) btn.addEventListener("click", toggleTheme);
}

function initHeaderScroll() {
  const header = document.getElementById("header");
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 20);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function initHamburger() {
  const btn = document.getElementById("hamburger");
  const nav = document.getElementById("nav");
  if (!btn || !nav) return;
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    btn.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      btn.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });
  document.addEventListener("click", (e) => {
    if (!nav.classList.contains("is-open")) return;
    if (nav.contains(e.target) || btn.contains(e.target)) return;
    nav.classList.remove("is-open");
    btn.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  });
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const icons = { success: "check-circle", error: "alert-circle", info: "info" };
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  const icon = document.createElement("i");
  icon.setAttribute("data-lucide", icons[type] || "info");
  const text = document.createElement("span");
  text.textContent = message;
  toast.appendChild(icon);
  toast.appendChild(text);
  container.appendChild(toast);
  initLucide();
  setTimeout(() => {
    toast.classList.add("is-out");
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

function animateCounter(el, target, duration = 1500) {
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(target * eased);
    el.textContent = current.toLocaleString("uz-UZ");
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target.toLocaleString("uz-UZ");
  };
  requestAnimationFrame(step);
}

function initCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target, Number(entry.target.dataset.count) || 0);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((el) => observer.observe(el));
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => observer.observe(el));
}

function initYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
}

function initSearchForm() {
  const form = document.getElementById("searchForm");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const brand = form.querySelector("#searchBrand")?.value.trim();
    const model = form.querySelector("#searchModel")?.value.trim();
    const minPrice = form.querySelector("#searchMinPrice")?.value.trim();
    const maxPrice = form.querySelector("#searchMaxPrice")?.value.trim();
    const year = form.querySelector("#searchYear")?.value.trim();
    if (brand) params.set("brand", brand);
    if (model) params.set("model", model);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (year) { params.set("minYear", year); params.set("maxYear", year); }
    window.location.href = `cars.html?${params.toString()}`;
  });
}

function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

// Aloqa formasi uchun
function initContactForm() {
  const contactForm = document.getElementById("contactForm");
  if (!contactForm) return;

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const name = document.getElementById("contactName").value.trim();
    const phone = document.getElementById("contactPhone").value.trim();
    const subject = document.getElementById("contactSubject").value;
    const message = document.getElementById("contactMessage").value.trim();

    let hasError = false;

    if (name.length < 2) {
      document.querySelector('[data-error-for="contactName"]').textContent = "Ismingizni kiriting";
      hasError = true;
    } else {
      document.querySelector('[data-error-for="contactName"]').textContent = "";
    }

    const cleanPhone = phone.replace(/[\s\-()]/g, "");
    if (!/^\+?\d{9,13}$/.test(cleanPhone)) {
      document.querySelector('[data-error-for="contactPhone"]').textContent = "Noto'g'ri format";
      hasError = true;
    } else {
      document.querySelector('[data-error-for="contactPhone"]').textContent = "";
    }

    if (!subject) {
      document.querySelector('[data-error-for="contactSubject"]').textContent = "Mavzuni tanlang";
      hasError = true;
    } else {
      document.querySelector('[data-error-for="contactSubject"]').textContent = "";
    }

    if (message.length < 10) {
      document.querySelector('[data-error-for="contactMessage"]').textContent = "Kamida 10 ta belgi yozing";
      hasError = true;
    } else {
      document.querySelector('[data-error-for="contactMessage"]').textContent = "";
    }

    if (hasError) {
      if (typeof showToast === "function") showToast("Iltimos, xatolarni to'g'rilang", "error");
      return;
    }

    if (typeof showToast === "function") showToast("Xabaringiz muvaffaqiyatli yuborildi!", "success");
    contactForm.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initLucide();
  initTheme();
  initHeaderScroll();
  initHamburger();
  initCounters();
  initReveal();
  initYear();
  initSearchForm();
  initSmoothAnchors();
  initContactForm(); // Yangi qo'shildi
});