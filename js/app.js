// Simple array with the initial drones
let drones = ["Flyox", "super dron 3000", "FlyUp"];

// References to the DOM (to change the page from JS)
const droneListEl = document.getElementById("drone-list");
const droneFormEl = document.getElementById("drone-form");
const droneNameInput = document.getElementById("drone-name");
const contactForm = document.getElementById("contact-form");

// Short function to escape unusual text and avoid problems in HTML
function escapeHtml(text) {
  if (!text) return "";
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// Display the list of drones on the page (Read)
// Each drone appears with its delete button
function renderInventory() {
  if (!droneListEl) return;

  droneListEl.innerHTML = "";

  if (drones.length === 0) {
    droneListEl.innerHTML = '<p class="text-muted">No hay drones en el inventario.</p>';
    return;
  }

  drones.forEach((name, index) => {
    const card = document.createElement("div");
    card.className = "drone-card";

    // Here I put the name and the delete button
    card.innerHTML = `
      <div class="drone-name">${escapeHtml(name)}</div>
      <div class="drone-actions">
        <button class="btn-delete" data-index="${index}" title="Eliminar">
          <i class="fa-solid fa-trash" aria-hidden="true"></i>
        </button>
      </div>
    `;

    droneListEl.appendChild(card);
  });

  // We add the delete event to each button (I do this after printing).
  document.querySelectorAll(".btn-delete").forEach(btn => {
    btn.addEventListener("click", function () {
      const idx = Number(this.getAttribute("data-index"));
      deleteDrone(idx);
    });
  });
}

// Add a new drone to the array (Create)
// Returns true if added, false if validation failed
function addDrone(name) {
  const trimmed = String(name || "").trim();
  if (trimmed.length < 2) {
    return false; // name too short
  }
  // I put it at the beginning so that it appears at the top.
  drones.unshift(trimmed);
  renderInventory();
  return true;
}

// Delete drone by index (Delete)
// Use splice to remove from the original array
function deleteDrone(index) {
  if (typeof index !== "number") return;
  if (index < 0 || index >= drones.length) return;

  drones.splice(index, 1);
  renderInventory();
}

// CRUD form event (add drone)
if (droneFormEl) {
  droneFormEl.addEventListener("submit", function (ev) {
    ev.preventDefault();

    // Clear previous error messages (if any)
    droneFormEl.querySelectorAll(".field-error").forEach(e => e.remove());

    const name = (droneNameInput && droneNameInput.value) ? droneNameInput.value : "";

    const ok = addDrone(name);
    if (!ok) {
      // Simple message
      const err = document.createElement("div");
      err.className = "field-error";
      err.textContent = "El nombre del dron debe tener al menos 2 caracteres.";
      droneNameInput.parentElement.appendChild(err);
      droneNameInput.focus();
      return;
    }

    // If everything is OK, clear the form
    droneFormEl.reset();
    droneNameInput.focus();
  });
}

// Contact form validation 
if (contactForm) {
  contactForm.addEventListener("submit", function (ev) {
    ev.preventDefault();

    // Remove old errors
    contactForm.querySelectorAll(".field-error").forEach(e => e.remove());

    let valid = true;

    function showError(input, message) {
      valid = false;
      const div = document.createElement("div");
      div.className = "field-error";
      div.textContent = message;
      input.parentElement.appendChild(div);
      input.focus();
    }

    const name = document.getElementById("input-name");
    if (!name || name.value.trim().length < 2) {
      showError(name, "El nombre debe tener al menos 2 caracteres.");
    }

    const email = document.getElementById("input-email");
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !re.test(email.value.trim())) {
      showError(email, "Correo electrónico inválido.");
    }

    const service = document.getElementById("input-service");
    if (!service || !service.value) {
      showError(service, "Debes seleccionar un servicio.");
    }

    const message = document.getElementById("input-message");
    if (!message || message.value.trim().length < 10) {
      showError(message, "El mensaje debe tener mínimo 10 caracteres.");
    }

    if (!valid) return;

    alert("Mensaje enviado correctamente (simulado).");
    contactForm.reset();
  });
}

// Initialization: paint the list when loading the page and put the year in the footer
document.addEventListener("DOMContentLoaded", function () {
  renderInventory();

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
