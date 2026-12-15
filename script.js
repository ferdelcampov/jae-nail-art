
/* JAE Nail House — script.js completo */

const WHATSAPP_NUMBER = "525516383938";
const PHOTO_INTERVAL = 5000;

const nailCategories = [
  {
    type: "sistema",
    title: "Dry manicura",
    description: "Manicura en seco con un acabado limpio y natural.",
    price: 280,
    photos: ["dry manicura.png"]
  },
  {
    type: "sistema",
    title: "Dry pedicura",
    description: "Pedicura con hidratación profunda y toallas calientes.",
    includes: "Incluye hidratación profunda y toallas calientes.",
    price: 450,
    photos: ["dry pedicura.png"]
  },
  {
    type: "sistema",
    title: "Gel semipermanente",
    description: "Color de larga duración con un acabado brillante y uniforme.",
    includes: "Incluye manicura express, nivelación con Rubber, 1 tono.",
    price: 350,
    photos: ["gelsemipermanente.png"]
  },
  {
    type: "sistema",
    title: "Acrílico",
    description: "Extensiones resistentes con un acabado uniforme.",
    includes: "Incluye manicura express, 1 tono.",
    price: 700,
    photos: ["acrílico.png"]
  },
  {
    type: "sistema",
    title: "Soft Gel",
    description: "Extensiones ligeras con apariencia natural y un acabado pulido.",
    includes: "Incluye manicura express, 1 tono.",
    price: 700,
    photos: ["soft gel.png"]
  },
  {
    type: "sistema",
    title: "Polygel",
    description: "Extensiones ligeras y resistentes con un acabado personalizado.",
    includes: "Incluye manicura express, 1 tono.",
    price: 750,
    photos: ["poligel2.png"]
  },
  {
    type: "sistema",
    title: "Vitamina",
    description: "Tratamiento para el cuidado de las uñas.",
    price: 100,
    photos: [
      ["vitamina.png", "Botella blanca sin marca con uñas antes y después.png"]
    ]
  },
  {
    type: "diseño",
    title: "Aurora",
    description: "Reflejos tornasolados que cambian con la luz.",
    photos: ["aurota.jpg"]
  },
  {
    type: "diseño",
    title: "Efecto perlado",
    description: "Acabado delicado con reflejos suaves e iridiscentes.",
    photos: ["acetato..png"]
  },
  {
    type: "diseño",
    title: "Baby Boomer",
    description: "Degradados elegantes en tonos nude, rosa y vino.",
    photos: ["babyboomer..png", "babyboomer (1).png"]
  },
  {
    type: "diseño",
    title: "Cat Eye",
    description: "Efecto magnético con reflejos que cambian con la luz.",
    photos: ["cat eye.png"]
  },
  {
    type: "diseño",
    title: "Cromados",
    description: "Acabado tipo espejo con reflejos metálicos y mucho brillo.",
    photos: ["cromados.m.png"]
  },
  {
    type: "diseño",
    title: "Francés corto",
    description: "La manicura francesa clásica para uñas cortas.",
    photos: ["francés corto.png"]
  },
  {
    type: "diseño",
    title: "Francés",
    description: "Líneas limpias y un diseño clásico y atemporal.",
    photos: ["francés.png"]
  },
  {
    type: "diseño",
    title: "Matching",
    description: "Diseños coordinados para manos y pies con un mismo estilo.",
    photos: ["matching.m.png"]
  },
  {
    type: "diseño",
    title: "Polka Dots",
    description: "Diseños delicados con puntos y detalles minimalistas.",
    photos: ["polkadots..png"]
  },
  {
    type: "diseño",
    title: "Relieve",
    description: "Detalles tridimensionales que dan volumen y textura.",
    photos: ["relieve (1).png"]
  },
  {
    type: "diseño",
    title: "Glitter",
    description: "Destellos y acabados brillantes para un diseño especial.",
    photos: ["glitter.png"]
  },
  {
    type: "diseño",
    title: "Texturas",
    description: "Decoraciones con volumen y detalles especiales en relieve.",
    photos: ["texturas.png"]
  },
  {
    type: "diseño",
    title: "Tintas de alcohol",
    description: "Efectos artísticos con mezclas suaves de color.",
    photos: ["tintas de alcohol (cambiará el nombre).png"]
  }
];

/* RUTAS DE FOTOGRAFÍAS */

function photoPath(name) {
  return "assets/" + encodeURIComponent(name);
}

function photoVariants(name) {
  return [...new Set([
    name,
    name.normalize("NFD"),
    name.normalize("NFC")
  ])];
}

async function checkPhotoExists(name) {
  try {
    const response = await fetch(photoPath(name), {
      method: "HEAD",
      cache: "force-cache"
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function firstAvailablePhoto(option) {
  const candidates = Array.isArray(option) ? option : [option];

  for (const name of candidates) {
    for (const variant of photoVariants(name)) {
      if (await checkPhotoExists(variant)) {
        return variant;
      }
    }
  }

  return null;
}

async function validPhotos(options) {
  const results = await Promise.all(
    options.map(firstAvailablePhoto)
  );
  return [...new Set(results.filter(Boolean))];
}

function setPhotoWithFallback(img, filename) {
  const variants = photoVariants(filename);
  let attempt = 0;

  img.style.display = "block";

  if (img.parentElement) {
    delete img.parentElement.dataset.pending;
  }

  img.onerror = () => {
    attempt++;

    if (attempt < variants.length) {
      img.src = photoPath(variants[attempt]);
    } else {
      img.onerror = null;
      img.style.display = "none";

      if (img.parentElement) {
        img.parentElement.dataset.pending = "Foto pendiente";
      }
    }
  };

  img.src = photoPath(variants[0]);
}

function whatsappURL(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/* CARRUSELES DE SISTEMAS Y DISEÑOS */

async function createNailGalleries(container, categories) {
  if (!container) return;

  container.textContent = "Cargando...";

  const results = await Promise.all(
    categories.map(async category => {
      const photos = await validPhotos(category.photos);
      return photos.length ? { ...category, photos } : null;
    })
  );

  const available = results.filter(Boolean);
  container.replaceChildren();

  if (!available.length) {
    container.textContent =
      "No se encontraron fotografías en assets. Revisa sus nombres.";
    return;
  }

  const wrapper = document.createElement("div");
  wrapper.className = "nail-carousel";

  const track = document.createElement("div");
  track.className = "nail-track";
  track.tabIndex = 0;
  track.setAttribute(
    "aria-label",
    "Carrusel de servicios y diseños de JAE"
  );

  const previous = document.createElement("button");
  previous.type = "button";
  previous.className = "nail-arrow";
  previous.textContent = "←";
  previous.setAttribute("aria-label", "Ver diseños anteriores");

  const next = document.createElement("button");
  next.type = "button";
  next.className = "nail-arrow";
  next.textContent = "→";
  next.setAttribute("aria-label", "Ver siguientes diseños");

  for (const category of available) {
    const card = document.createElement("article");
    card.className = "nail-category-card";

    const imageBox = document.createElement("div");
    imageBox.className = "nail-image";

    const image = document.createElement("img");
    image.loading = "lazy";
    image.decoding = "async";
    image.alt = category.title;

    let active = 0;

    const indicators = document.createElement("div");
    indicators.className = "nail-indicators";

    const dots = category.photos.map(() => {
      const dot = document.createElement("span");
      dot.className = "nail-dot";
      indicators.appendChild(dot);
      return dot;
    });

    function showPhoto() {
      image.alt = `${category.title} - fotografía ${active + 1}`;
      setPhotoWithFallback(image, category.photos[active]);

      dots.forEach((dot, index) => {
        dot.classList.toggle("active", index === active);
      });
    }

    imageBox.appendChild(image);
    showPhoto();

    if (category.photos.length > 1) {
      setInterval(() => {
        if (!document.hidden) {
          active = (active + 1) % category.photos.length;
          showPhoto();
        }
      }, PHOTO_INTERVAL);
    }

    const title = document.createElement("h3");
    title.textContent = category.title;

    const description = document.createElement("p");
    description.className = "nail-description";
    description.textContent = category.description;

    card.append(imageBox, title, indicators, description);

    // Descripción adicional: va antes del precio.
    if (category.includes) {
      const includes = document.createElement("p");
      includes.className = "nail-includes";
      includes.textContent = category.includes;
      card.appendChild(includes);
    }

    const price = document.createElement("p");
    price.className = "nail-price";

    if (category.price !== undefined) {
      price.appendChild(document.createTextNode("Desde "));

      const value = document.createElement("strong");
      value.textContent = "$" + category.price.toLocaleString("es-MX");

      price.appendChild(value);
    } else {
      price.textContent = "Cotiza tu diseño";
    }

    const reserve = document.createElement("a");
    reserve.className = "nail-reserve";
    reserve.textContent = "Reservar";
    reserve.target = "_blank";
    reserve.rel = "noopener noreferrer";

    reserve.href = whatsappURL(
      `Hola JAE ✨\n\nMe gustaría solicitar una cita.\n\nDiseño que me interesa: ${category.title}\n\n¿Me podrían confirmar el precio y los horarios disponibles?\n\nMuchas gracias.`
    );

    card.append(price, reserve);
    track.appendChild(card);
  }

  const step = () => {
    const card = track.querySelector(".nail-category-card");

    return card
      ? card.getBoundingClientRect().width +
        (parseFloat(getComputedStyle(track).columnGap) || 0)
      : track.clientWidth;
  };

  previous.addEventListener("click", () => {
    track.scrollBy({
      left: -step(),
      behavior: "smooth"
    });
  });

  next.addEventListener("click", () => {
    track.scrollBy({
      left: step(),
      behavior: "smooth"
    });
  });

  function updateArrows() {
    previous.disabled = track.scrollLeft <= 2;
    next.disabled =
      track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
  }

  track.addEventListener("scroll", updateArrows, {
    passive: true
  });

  window.addEventListener("resize", updateArrows);

  wrapper.append(previous, track, next);
  container.appendChild(wrapper);

  requestAnimationFrame(updateArrows);
}

/* RESERVACIONES */

const form = document.getElementById("booking-form");
const service = document.getElementById("service");
const designInput = document.getElementById("design");
const dateInput = document.getElementById("date");
const timeInput = document.getElementById("time");
const bookingStatus = document.getElementById("booking-status");
const clientName = document.getElementById("client-name");
const phone = document.getElementById("phone");

function todayInMexico() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  const part = type =>
    parts.find(item => item.type === type).value;

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function setStatus(message, error = false) {
  if (!bookingStatus) return;

  bookingStatus.textContent = message;
  bookingStatus.style.color = error ? "#9a3830" : "#947044";
}


function updateTimes() {
  if (!dateInput || !timeInput) return;

  timeInput.replaceChildren(
    new Option("Selecciona un horario", "")
  );

  timeInput.disabled = true;

  if (!dateInput.value) {
    setStatus("");
    return;
  }

  if (dateInput.value < todayInMexico()) {
    setStatus(
      "Selecciona una fecha de hoy en adelante.",
      true
    );
    return;
  }

  const [year, month, day] =
    dateInput.value.split("-").map(Number);

  const weekday = new Date(
    Date.UTC(year, month - 1, day)
  ).getUTCDay();

  // LUNES Y DOMINGOS CERRADOS
  if (weekday === 0 || weekday === 1) {

    dateInput.value = "";

    setStatus(
      "Los lunes y domingos estamos cerrados. Selecciona otro día.",
      true
    );

    return;
  }

  // MARTES A VIERNES: 10:00 - 18:00
  // SÁBADOS: 09:00 - 14:00

  const first = weekday === 6 ? 9 : 10;
  const last = weekday === 6 ? 14 : 18;

  for (let hour = first; hour <= last; hour++) {
    const label =
      String(hour).padStart(2, "0") + ":00";

    timeInput.add(
      new Option(label, label)
    );
  }

  timeInput.disabled = false;
  setStatus("");
}

function initBookingForm() {
  if (
    !form || !service || !dateInput ||
    !timeInput || !clientName || !phone
  ) return;

  dateInput.min = todayInMexico();
  dateInput.addEventListener("change", updateTimes);

  form.addEventListener("submit", event => {
    event.preventDefault();
    dateInput.min = todayInMexico();

    if (!form.reportValidity()) return;

    if (
      dateInput.value < todayInMexico() ||
      timeInput.disabled ||
      !timeInput.value
    ) {
      setStatus("Selecciona una fecha y un horario válidos.", true);
      return;
    }

    const formattedDate = new Date(
      dateInput.value + "T12:00:00"
    ).toLocaleDateString("es-MX", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    const selectedDesign =
      designInput?.value.trim() || "Sin especificar";

    const isMonday =
      new Date(dateInput.value + "T12:00:00").getDay() === 1;

    const mondayNote = isMonday
      ? "\nNota: quisiera consultar disponibilidad para el lunes."
      : "";

    const message =
      `Hola JAE ✨\n\n` +
      `Quisiera solicitar una cita.\n\n` +
      `Servicio: ${service.value}\n` +
      `Diseño de inspiración: ${selectedDesign}\n\n` +
      `Fecha: ${formattedDate}\n` +
      `Horario: ${timeInput.value}\n\n` +
      `Nombre: ${clientName.value.trim()}\n` +
      `Teléfono: ${phone.value.trim()}\n\n` +
      `Quedo pendiente de la confirmación de disponibilidad.` +
      `${mondayNote}\n\n¡Gracias!`;

    window.open(
      whatsappURL(message),
      "_blank",
      "noopener,noreferrer"
    );

    setStatus(
      "Se abrió WhatsApp. Envía el mensaje para solicitar tu cita."
    );
  });
}

/* CARRUSEL ESTERILIZACIÓN */

function initSterileCarousel() {
  const root = document.querySelector("[data-sterile]");
  if (!root) return;

  const track = root.querySelector(".sterile-track");
  const previous = root.querySelector("[data-sprev]");
  const next = root.querySelector("[data-snext]");

  if (!track || !previous || !next) return;

  const step = () => {
    const slide = track.querySelector(".sterile-slide");

    return slide
      ? slide.getBoundingClientRect().width +
        (parseFloat(getComputedStyle(track).columnGap) || 0)
      : track.clientWidth;
  };

  previous.addEventListener("click", () => {
    track.scrollBy({
      left: -step(),
      behavior: "smooth"
    });
  });

  next.addEventListener("click", () => {
    track.scrollBy({
      left: step(),
      behavior: "smooth"
    });
  });
}

/* CARRUSEL MEN CARE */

async function initMenCarousel() {
  const root = document.querySelector("[data-men-carousel]");
  if (!root) return;

  const track = root.querySelector(".men-care-track");
  const previous = root.querySelector("[data-men-prev]");
  const next = root.querySelector("[data-men-next]");
  const count = root.querySelector(".men-care-count");
  const controls = root.querySelector(".men-care-controls");

  if (!track || !previous || !next || !count || !controls) {
    return;
  }

  const options = [
    {
      label: "Manicura Men Care",
      files: [
        "men-care-manicura.webp",
        "Imagen de ChatGPT 12 nov 2026, 03_47_11 p.m-2.png"
      ]
    },
    {
      label: "Pedicura Men Care",
      files: [
        "men-care-pedicura.webp",
        "Imagen de ChatGPT 12 nov 2026, 03_47_10 p.m-1.png"
      ]
    },
    {
      label: "Bienestar Men Care",
      files: [
        "men-care-bienestar.webp",
        "man-doing-his-self-care-ritual.jpg"
      ]
    }
  ];

  const entries = (
    await Promise.all(
      options.map(async item => {
        const photo = await firstAvailablePhoto(item.files);
        return photo ? { ...item, photo } : null;
      })
    )
  ).filter(Boolean);

  track.replaceChildren();

  if (!entries.length) {
    const p = document.createElement("p");
    p.className = "men-care-no-photos";
    p.textContent = "Fotografías de Men Care próximamente";
    track.appendChild(p);
    controls.hidden = true;
    return;
  }

  for (const entry of entries) {
    const figure = document.createElement("figure");
    figure.className = "men-care-slide";

    const img = document.createElement("img");
    img.src = photoPath(entry.photo);
    img.alt = entry.label;
    img.loading = "lazy";

    const caption = document.createElement("figcaption");
    caption.textContent = entry.label;

    figure.append(img, caption);
    track.appendChild(figure);
  }

  const slides = [
    ...track.querySelectorAll(".men-care-slide")
  ];

  controls.hidden = slides.length < 2;
  let current = 0;

  function show(index, smooth = true) {
    current = (index + slides.length) % slides.length;

    track.scrollTo({
      left: slides[current].offsetLeft - slides[0].offsetLeft,
      behavior: smooth ? "smooth" : "auto"
    });

    count.textContent = `${current + 1} / ${slides.length}`;
  }

  show(0, false);

  previous.addEventListener("click", () => {
    show(current - 1);
  });

  next.addEventListener("click", () => {
    show(current + 1);
  });

  track.addEventListener("scroll", () => {
    let nearest = 0;
    let distance = Infinity;

    slides.forEach((slide, index) => {
      const d = Math.abs(
        track.scrollLeft -
        (slide.offsetLeft - slides[0].offsetLeft)
      );

      if (d < distance) {
        distance = d;
        nearest = index;
      }
    });

    current = nearest;
    count.textContent = `${current + 1} / ${slides.length}`;
  }, { passive: true });

  window.addEventListener("resize", () => {
    show(current, false);
  });

  if (
    slides.length > 1 &&
    !window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    setInterval(() => {
      if (
        !document.hidden &&
        !root.matches(":hover") &&
        !root.matches(":focus-within")
      ) {
        show(current + 1);
      }
    }, PHOTO_INTERVAL);
  }
}

/* WHATSAPP FLOTANTE */

function initWhatsappPop() {
  const btn = document.querySelector(".whatsapp-float");
  if (!btn) return;

  setInterval(() => {
    btn.classList.remove("wa-popped");
    void btn.offsetWidth;
    btn.classList.add("wa-popped");
  }, 7000);
}

/* INICIAR TODOS LOS COMPONENTES */

document.addEventListener("DOMContentLoaded", () => {
  createNailGalleries(
    document.getElementById("nail-collections"),
    nailCategories.filter(item => item.type === "sistema")
  );

  createNailGalleries(
    document.getElementById("nail-designs"),
    nailCategories.filter(item => item.type === "diseño")
  );

  initSterileCarousel();
  initMenCarousel();
  initBookingForm();
  initWhatsappPop();
});
