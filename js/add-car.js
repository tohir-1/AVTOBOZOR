/* ============================================================
   AVTOBOZOR — ADD-CAR.JS
   E'lon joylashtirish: validation · rasm yuklash · saqlash
   ============================================================ */

/* ============================================================
   1. KONSTANTALAR
   ============================================================ */
const CARS_STORAGE_KEY = "avtobozor_cars";
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_IMAGES = 8;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

/* Yuklangan rasmlar (dataURL massivi) */
let uploadedImages = [];

/* ============================================================
   2. VALIDATSIYA QOIDALARI
   ============================================================ */
const validators = {
  brand: (v) => (v ? "" : "Markani tanlang"),
  model: (v) =>
    !v ? "Modelni kiriting" : v.length < 2 ? "Kamida 2 ta belgi" : "",
  year: (v) => {
    if (!v) return "Yilni kiriting";
    const n = Number(v);
    if (Number.isNaN(n)) return "Faqat raqam";
    if (n < 1980 || n > 2025) return "1980–2025 oralig'ida bo'lsin";
    return "";
  },
  price: (v) => {
    if (!v) return "Narxni kiriting";
    const n = Number(v);
    if (Number.isNaN(n)) return "Faqat raqam";
    if (n <= 0) return "Narx musbat bo'lsin";
    return "";
  },
  mileage: (v) => {
    if (v === "") return "Yurgan masofani kiriting";
    const n = Number(v);
    if (Number.isNaN(n)) return "Faqat raqam";
    if (n < 0) return "Manfiy bo'lmasin";
    return "";
  },
  engine: (v) => (v ? "" : "Dvigatel hajmini kiriting"),
  fuel: (v) => (v ? "" : "Yoqilg'i turini tanlang"),
  transmission: (v) => (v ? "" : "Uzatma turini tanlang"),
  body: (v) => (v ? "" : "Kuzov turini tanlang"),
  color: (v) => (v ? "" : "Rangni kiriting"),
  region: (v) => (v ? "" : "Hududni tanlang"),
  seller: (v) =>
    !v ? "Ismingizni kiriting" : v.length < 2 ? "Kamida 2 ta belgi" : "",
  phone: (v) => {
    if (!v) return "Telefon raqamini kiriting";
    const cleaned = v.replace(/[\s\-()]/g, "");
    if (!/^\+?\d{9,13}$/.test(cleaned)) return "Noto'g'ri format (+998901234567)";
    return "";
  },
  description: (v) =>
    !v ? "Tavsifni kiriting" : v.length < 10 ? "Kamida 10 ta belgi" : ""
};

/* ============================================================
   3. XATO KO'RSATISH
   ============================================================ */
function setFieldError(fieldName, message) {
  const errEl = document.querySelector(`[data-error-for="${fieldName}"]`);
  const input = document.getElementById(fieldName);
  if (errEl) errEl.textContent = message || "";
  if (input) {
    input.classList.toggle("is-invalid", !!message);
    input.classList.toggle("is-valid", !message && input.value.trim() !== "");
  }
}

function clearAllErrors(form) {
  form.querySelectorAll("[data-error-for]").forEach((el) => (el.textContent = ""));
  form.querySelectorAll(".is-invalid, .is-valid").forEach((el) => {
    el.classList.remove("is-invalid", "is-valid");
  });
}

/* ============================================================
   4. FORMA VALIDATSIYASI
   ============================================================ */
function validateForm(form) {
  let isValid = true;
  const data = {};

  Object.entries(validators).forEach(([field, validate]) => {
    const input = form.querySelector(`#${field}`);
    if (!input) return;

    const value = input.value.trim();
    const error = validate(value);
    setFieldError(field, error);

    if (error) isValid = false;
    data[field] = input.type === "number" ? Number(value) : value;
  });

  return { isValid, data };
}

/* ============================================================
   5. RASM YUKLASH (FileReader)
   ============================================================ */
function handleFiles(files) {
  const errEl = document.querySelector('[data-error-for="images"]');
  if (errEl) errEl.textContent = "";

  const incoming = Array.from(files || []);

  /* Umumiy sonni tekshirish */
  if (uploadedImages.length + incoming.length > MAX_IMAGES) {
    if (errEl) errEl.textContent = `Maksimal ${MAX_IMAGES} ta rasm yuklash mumkin`;
    return;
  }

  incoming.forEach((file) => {
    /* Tur tekshiruvi */
    if (!ALLOWED_TYPES.includes(file.type)) {
      if (errEl) errEl.textContent = `"${file.name}" — noto'g'ri format (faqat JPG, PNG, WEBP)`;
      return;
    }

    /* Hajm tekshiruvi */
    if (file.size > MAX_FILE_SIZE) {
      if (errEl) errEl.textContent = `"${file.name}" — hajmi 2MB dan oshadi`;
      return;
    }

    /* FileReader bilan dataURL ga o'girish */
    const reader = new FileReader();
    reader.onload = (e) => {
      uploadedImages.push(e.target.result);
      renderPreview();
    };
    reader.onerror = () => {
      if (errEl) errEl.textContent = `"${file.name}" — o'qishda xatolik`;
    };
    reader.readAsDataURL(file);
  });
}

/* ============================================================
   6. PREVIEW CHIQARISH
   ============================================================ */
function renderPreview() {
  const preview = document.getElementById("uploadPreview");
  if (!preview) return;

  preview.innerHTML = "";

  uploadedImages.forEach((src, index) => {
    const item = document.createElement("div");
    item.className = "preview-item";

    const img = document.createElement("img");
    img.src = src;
    img.alt = `Rasm ${index + 1}`;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "preview-item__remove";
    removeBtn.setAttribute("aria-label", "Rasmni olib tashlash");
    removeBtn.innerHTML = '<i data-lucide="x"></i>';
    removeBtn.addEventListener("click", () => {
      uploadedImages.splice(index, 1);
      renderPreview();
    });

    item.appendChild(img);
    item.appendChild(removeBtn);
    preview.appendChild(item);
  });

  if (typeof initLucide === "function") initLucide();
}

/* ============================================================
   7. DRAG & DROP
   ============================================================ */
function initDragDrop() {
  const area = document.getElementById("uploadArea");
  const input = document.getElementById("imagesInput");
  if (!area || !input) return;

  area.addEventListener("dragover", (e) => {
    e.preventDefault();
    area.classList.add("is-dragover");
  });

  area.addEventListener("dragleave", () => {
    area.classList.remove("is-dragover");
  });

  area.addEventListener("drop", (e) => {
    e.preventDefault();
    area.classList.remove("is-dragover");
    if (e.dataTransfer?.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  });

  input.addEventListener("change", (e) => {
    handleFiles(e.target.files);
    input.value = ""; // bir xil faylni qayta tanlash uchun
  });
}

/* ============================================================
   8. YANGI ID YARATISH
   ============================================================ */
function generateCarId() {
  const stored = getStoredCarsSafe();
  const baseCars = typeof carsData !== "undefined" ? carsData : [];
  const allIds = [...baseCars.map((c) => c.id), ...stored.map((c) => c.id)];
  return allIds.length ? Math.max(...allIds) + 1 : 1;
}

/* Xavfsiz stored cars olish */
function getStoredCarsSafe() {
  try {
    const raw = localStorage.getItem(CARS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/* ============================================================
   9. E'LONNI SAQLASH
   ============================================================ */
function saveCar(carData) {
  try {
    const stored = getStoredCarsSafe();
    stored.push(carData);
    localStorage.setItem(CARS_STORAGE_KEY, JSON.stringify(stored));
    return true;
  } catch (e) {
    console.error("Save car error:", e);
    return false;
  }
}

/* ============================================================
   10. FORMA SUBMIT
   ============================================================ */
function initFormSubmit() {
  const form = document.getElementById("carForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    /* Barcha xatolarni tozalash */
    clearAllErrors(form);

    /* Validatsiya */
    const { isValid, data } = validateForm(form);

    /* Rasm tekshiruvi */
    const imagesError = document.querySelector('[data-error-for="images"]');
    if (uploadedImages.length === 0) {
      if (imagesError) imagesError.textContent = "Kamida 1 ta rasm yuklang";
      if (isValid && typeof showToast === "function") {
        showToast("Iltimos, kamida 1 ta rasm yuklang", "error");
      }
      return;
    }

    if (!isValid) {
      if (typeof showToast === "function") {
        showToast("Iltimos, barcha maydonlarni to'g'ri to'ldiring", "error");
      }
      // Birinchi xato maydonga scroll
      const firstInvalid = form.querySelector(".is-invalid");
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        firstInvalid.focus({ preventScroll: true });
      }
      return;
    }

    /* Yangi avtomobil obyekti */
    const newCar = {
      id: generateCarId(),
      brand: data.brand,
      model: data.model,
      year: Number(data.year),
      price: Number(data.price),
      mileage: Number(data.mileage),
      fuel: data.fuel,
      transmission: data.transmission,
      engine: data.engine,
      body: data.body,
      color: data.color,
      region: data.region,
      description: data.description,
      images: [...uploadedImages],
      phone: data.phone,
      seller: data.seller,
      featured: false,
      createdAt: Date.now()
    };

    /* Saqlash */
    const ok = saveCar(newCar);

    if (!ok) {
      if (typeof showToast === "function") {
        showToast("Saqlashda xatolik. Brauzer xotirasi to'lgan bo'lishi mumkin.", "error");
      }
      return;
    }

    /* Muvaffaqiyat */
    if (typeof showToast === "function") {
      showToast("E'lon muvaffaqiyatli joylashtirildi!", "success");
    }

    /* 1.2 soniyadan keyin katalogga o'tish */
    setTimeout(() => {
      window.location.href = `car-details.html?id=${newCar.id}`;
    }, 1200);
  });
}

/* ============================================================
   11. REAL-TIME VALIDATSIYA (blur)
   ============================================================ */
function initRealtimeValidation() {
  const form = document.getElementById("carForm");
  if (!form) return;

  Object.keys(validators).forEach((fieldName) => {
    const input = document.getElementById(fieldName);
    if (!input) return;

    input.addEventListener("blur", () => {
      const value = input.value.trim();
      const error = validators[fieldName](value);
      setFieldError(fieldName, error);
    });

    input.addEventListener("input", () => {
      // Xato bo'lsa, yozganda tozalash
      if (input.classList.contains("is-invalid")) {
        const value = input.value.trim();
        const error = validators[fieldName](value);
        setFieldError(fieldName, error);
      }
    });
  });
}

/* ============================================================
   12. DOMContentLoaded
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("carForm")) return;

  initFormSubmit();
  initRealtimeValidation();
  initDragDrop();

  if (typeof initLucide === "function") initLucide();
});