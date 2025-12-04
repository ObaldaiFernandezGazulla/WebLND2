// CRUD with objects: { name, price, quantity } + localStorage

// ---------- Storage Helpers ----------
const STORAGE_KEY = "dronix_drones_v1";

function isLocalStorageAvailable() {
  try {
    const testKey = "__dronix_test__";
    localStorage.setItem(testKey, "1");
    localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    console.warn("localStorage unavailable:", e);
    return false;
  }
}

/**
 * loadStoredDrones()
 * Returns array of objects { name, price, quantity }.
 */
function loadStoredDrones() {
  try {
    if (!isLocalStorageAvailable()) return [];

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = [
        { name: "Flyox", price: 1499.00, quantity: 2 },
        { name: "Super Dron 3000", price: 799.99, quantity: 5 },
        { name: "FlyUp", price: 499.00, quantity: 3 }
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    const parsed = JSON.parse(raw);

    // Migration: if parsed is array of strings, convert to objects
    if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === "string") {
      const migrated = parsed.map(s => ({
        name: s,
        price: 0,
        quantity: 1
      }));
      saveStoredDrones(migrated);
      return migrated;
    }

    // Validate entries: ensure objects have required keys
    if (Array.isArray(parsed)) {
      return parsed.map(item => {
        if (!item || typeof item !== "object") return { name: String(item || ""), price: 0, quantity: 1 };
        return {
          name: String(item.name || ""),
          price: Number(item.price || 0),
          quantity: Math.max(0, parseInt(item.quantity || 0) || 0)
        };
      });
    }

    return [];
  } catch (e) {
    console.error("Error loading localStorage:", e);
    return [];
  }
}

function saveStoredDrones(arr) {
  try {
    if (!isLocalStorageAvailable()) return false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    try { window.dispatchEvent(new Event("storage")); } catch (e) {}
    return true;
  } catch (e) {
    console.error("Error saving to localStorage:", e);
    return false;
  }
}

function escapeHtml(t) {
  if (!t) return "";
  return String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// ---------- UI Helpers: Toast & Confirm Modal (same behavior as before) ----------
function showToast(message, type = "info", duration = 3000) {
  let container = document.getElementById("dronix-toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "dronix-toast-container";
    container.style.position = "fixed";
    container.style.right = "18px";
    container.style.bottom = "18px";
    container.style.zIndex = 9999;
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.gap = "8px";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "dronix-toast";
  toast.style.minWidth = "200px";
  toast.style.maxWidth = "360px";
  toast.style.padding = "10px 14px";
  toast.style.borderRadius = "8px";
  toast.style.color = "#fff";
  toast.style.boxShadow = "0 8px 24px rgba(11,43,73,0.12)";
  toast.style.fontWeight = "600";
  toast.style.fontSize = "0.95rem";
  toast.style.opacity = "0";
  toast.style.transform = "translateY(8px)";
  toast.style.transition = "opacity 260ms ease, transform 260ms ease";

  if (type === "success") toast.style.background = "#0b7a3a";
  else if (type === "error") toast.style.background = "#b00020";
  else toast.style.background = "#0b2b49";

  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  });

  const remove = () => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    setTimeout(() => {
      toast.remove();
      if (container && container.children.length === 0) container.remove();
    }, 300);
  };

  const timeoutId = setTimeout(remove, duration);
  toast.addEventListener("click", () => { clearTimeout(timeoutId); remove(); });

  return { remove };
}

function showConfirm(message, onConfirm) {
  const overlay = document.createElement("div");
  overlay.style.position = "fixed";
  overlay.style.left = "0";
  overlay.style.top = "0";
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.background = "rgba(0,0,0,0.45)";
  overlay.style.display = "flex";
  overlay.style.alignItems = "center";
  overlay.style.justifyContent = "center";
  overlay.style.zIndex = 10000;
  overlay.style.padding = "20px";

  const box = document.createElement("div");
  box.style.background = "#fff";
  box.style.color = "#0b2340";
  box.style.borderRadius = "10px";
  box.style.padding = "18px";
  box.style.maxWidth = "520px";
  box.style.width = "100%";
  box.style.boxShadow = "0 12px 40px rgba(11,43,73,0.16)";
  box.style.textAlign = "left";

  const p = document.createElement("p");
  p.style.margin = "0 0 12px 0";
  p.style.fontWeight = "700";
  p.textContent = message;

  const controls = document.createElement("div");
  controls.style.display = "flex";
  controls.style.justifyContent = "flex-end";
  controls.style.gap = "10px";

  const btnCancel = document.createElement("button");
  btnCancel.textContent = "Cancelar";
  btnCancel.className = "btn-primary";
  btnCancel.style.background = "#cbd5e1";
  btnCancel.style.color = "#0b2340";

  const btnConfirm = document.createElement("button");
  btnConfirm.textContent = "Confirmar";
  btnConfirm.className = "btn-primary";

  controls.appendChild(btnCancel);
  controls.appendChild(btnConfirm);

  box.appendChild(p);
  box.appendChild(controls);
  overlay.appendChild(box);
  document.body.appendChild(overlay);

  function cleanUp() { overlay.remove(); }

  btnCancel.addEventListener("click", () => { cleanUp(); });

  btnConfirm.addEventListener("click", () => {
    try { if (typeof onConfirm === "function") onConfirm(); showToast("Acción realizada", "success", 1600); }
    catch (e) { console.error("onConfirm error:", e); showToast("Error en la acción", "error", 1800); }
    finally { cleanUp(); }
  });
}

// ---------- Inventory CRUD (objects) ----------

function renderInventory() {
  const listEl = document.getElementById("drone-list");
  if (!listEl) return;

  const drones = loadStoredDrones();
  listEl.innerHTML = "";

  if (!drones || drones.length === 0) {
    listEl.innerHTML = '<p class="text-muted">No hay drones en el inventario.</p>';
    return;
  }

  drones.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "drone-card";

    // Left: main info
    const left = document.createElement("div");
    left.style.display = "flex";
    left.style.flexDirection = "column";
    left.style.gap = "6px";
    left.style.flex = "1";

    const titleRow = document.createElement("div");
    titleRow.style.display = "flex";
    titleRow.style.justifyContent = "space-between";
    titleRow.style.alignItems = "center";
    // name
    const nameDiv = document.createElement("div");
    nameDiv.className = "drone-name";
    nameDiv.textContent = item.name;
    // price and quantity small
    const metaDiv = document.createElement("div");
    metaDiv.style.fontSize = "0.9rem";
    metaDiv.style.color = "var(--muted)";
    metaDiv.textContent = `Precio: €${Number(item.price).toFixed(2)} · Cantidad: ${Number(item.quantity)}`;

    titleRow.appendChild(nameDiv);

    left.appendChild(titleRow);
    left.appendChild(metaDiv);

    // Actions
    const actions = document.createElement("div");
    actions.className = "drone-actions";

    const btnEdit = document.createElement("button");
    btnEdit.type = "button";
    btnEdit.innerHTML = '<i class="fa-solid fa-pen" aria-hidden="true"></i>';
    btnEdit.title = "Editar";
    btnEdit.addEventListener("click", () => enterEditMode(index, item));

    const btnDelete = document.createElement("button");
    btnDelete.type = "button";
    btnDelete.innerHTML = '<i class="fa-solid fa-trash" aria-hidden="true"></i>';
    btnDelete.title = "Eliminar";
    btnDelete.addEventListener("click", () => {
      showConfirm(`¿Seguro que quieres eliminar "${item.name}" (€${Number(item.price).toFixed(2)})?`, () => {
        deleteDrone(index);
      });
    });

    actions.appendChild(btnEdit);
    actions.appendChild(btnDelete);

    card.appendChild(left);
    card.appendChild(actions);

    card.style.display = "flex";
    card.style.justifyContent = "space-between";
    card.style.alignItems = "center";
    card.style.gap = "0.6rem";

    listEl.appendChild(card);
  });
}

function validateDroneFields(name, price, quantity) {
  const errors = [];
  if (!name || String(name).trim().length < 2) errors.push("El nombre debe tener al menos 2 caracteres.");
  const p = Number(price);
  if (Number.isNaN(p) || p < 0) errors.push("El precio debe ser un número válido ≥ 0.");
  const q = parseInt(quantity, 10);
  if (Number.isNaN(q) || q < 0) errors.push("La cantidad debe ser un entero ≥ 0.");
  return errors;
}

function addDroneFromForm(name, price, quantity) {
  const errors = validateDroneFields(name, price, quantity);
  if (errors.length) return { ok: false, errors };

  const arr = loadStoredDrones();
  arr.unshift({ name: String(name).trim(), price: Number(price), quantity: parseInt(quantity, 10) });
  const ok = saveStoredDrones(arr);
  if (ok) {
    renderInventory();
    showToast(`Dron "${String(name).trim()}" añadido`, "success", 2000);
  } else {
    showToast("Error guardando dron", "error", 2000);
  }
  return { ok };
}

function deleteDrone(index) {
  const arr = loadStoredDrones();
  if (!Array.isArray(arr) || index < 0 || index >= arr.length) return false;
  const removed = arr.splice(index, 1);
  const ok = saveStoredDrones(arr);
  if (ok) {
    renderInventory();
    showToast(`Dron "${removed[0].name}" eliminado`, "info", 1800);
  } else {
    showToast("Error eliminando dron", "error", 1800);
  }
  return ok;
}

function updateDroneObject(index, newName, newPrice, newQuantity, onFail) {
  const errors = validateDroneFields(newName, newPrice, newQuantity);
  if (errors.length) {
    if (typeof onFail === "function") onFail(errors);
    return false;
  }
  const arr = loadStoredDrones();
  if (!Array.isArray(arr) || index < 0 || index >= arr.length) {
    if (typeof onFail === "function") onFail(["Índice inválido."]);
    return false;
  }
  arr[index] = { name: String(newName).trim(), price: Number(newPrice), quantity: parseInt(newQuantity, 10) };
  const ok = saveStoredDrones(arr);
  if (ok) {
    renderInventory();
    showToast(`Dron actualizado: "${String(newName).trim()}"`, "success", 1600);
  } else {
    if (typeof onFail === "function") onFail(["Error guardando."]);
    showToast("Error actualizando dron", "error", 1600);
  }
  return ok;
}

function enterEditMode(index, item) {
  // We'll replace the item card with a small inline editor
  const listEl = document.getElementById("drone-list");
  if (!listEl) return;
  // Render inventory as usual, then find the nth child and replace its left part
  renderInventory(); // ensure DOM structure
  const card = listEl.children[index];
  if (!card) return;

  const left = card.querySelector("div");
  if (!left) return;

  left.innerHTML = "";

  // Name input
  const inputName = document.createElement("input");
  inputName.type = "text";
  inputName.value = item.name;
  inputName.style.padding = "0.4rem";
  inputName.style.border = "1px solid #e6eef5";
  inputName.style.borderRadius = "6px";
  inputName.style.marginBottom = "6px";
  inputName.style.width = "100%";

  // Price input
  const inputPrice = document.createElement("input");
  inputPrice.type = "number";
  inputPrice.step = "0.01";
  inputPrice.min = "0";
  inputPrice.value = Number(item.price).toFixed(2);
  inputPrice.style.padding = "0.4rem";
  inputPrice.style.border = "1px solid #e6eef5";
  inputPrice.style.borderRadius = "6px";
  inputPrice.style.marginBottom = "6px";
  inputPrice.style.width = "100%";

  // Quantity input
  const inputQuantity = document.createElement("input");
  inputQuantity.type = "number";
  inputQuantity.step = "1";
  inputQuantity.min = "0";
  inputQuantity.value = Number(item.quantity);
  inputQuantity.style.padding = "0.4rem";
  inputQuantity.style.border = "1px solid #e6eef5";
  inputQuantity.style.borderRadius = "6px";
  inputQuantity.style.width = "100%";

  // Buttons and error holder
  const btnSave = document.createElement("button");
  btnSave.textContent = "Guardar";
  btnSave.className = "btn-primary";
  btnSave.style.marginTop = "8px";
  btnSave.style.marginRight = "8px";

  const btnCancel = document.createElement("button");
  btnCancel.textContent = "Cancelar";
  btnCancel.style.marginTop = "8px";

  const errHolder = document.createElement("div");
  errHolder.className = "field-error";
  errHolder.style.display = "none";
  errHolder.style.marginTop = "6px";

  left.appendChild(inputName);
  left.appendChild(inputPrice);
  left.appendChild(inputQuantity);
  left.appendChild(btnSave);
  left.appendChild(btnCancel);
  left.appendChild(errHolder);

  inputName.focus();
  inputName.select();

  btnSave.addEventListener("click", () => {
    updateDroneObject(index, inputName.value, inputPrice.value, inputQuantity.value, (errs) => {
      errHolder.textContent = errs.join(" ");
      errHolder.style.display = "block";
    });
  });

  btnCancel.addEventListener("click", () => {
    renderInventory();
  });
}

function setupContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const inputName = document.getElementById("input-name");
  const inputEmail = document.getElementById("input-email");
  const inputService = document.getElementById("input-service");
  const inputMessage = document.getElementById("input-message");

  form.addEventListener("submit", ev => {
    ev.preventDefault();
    form.querySelectorAll(".field-error").forEach(e => e.remove());

    let valid = true;
    function showError(input, msg) {
      valid = false;
      const div = document.createElement("div");
      div.className = "field-error";
      div.textContent = msg;
      input.parentElement.appendChild(div);
      input.focus();
    }

    if (!inputName || inputName.value.trim().length < 2) {
      showError(inputName, "El nombre debe tener al menos 2 caracteres.");
    }

    const mailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!inputEmail || !mailReg.test(inputEmail.value.trim())) {
      showError(inputEmail, "Correo electrónico inválido.");
    }

    if (!inputService || !inputService.value.trim()) {
      showError(inputService, "Debes seleccionar un servicio.");
    }

    if (!inputMessage || inputMessage.value.trim().length < 10) {
      showError(inputMessage, "El mensaje debe tener mínimo 10 caracteres.");
    }

    if (!valid) return;

    showToast("Mensaje enviado correctamente (simulado).", "success", 2200);
    form.reset();
  });
}

// ---------- Init ----------

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Setup contact form
  setupContactForm();

  const droneFormEl = document.getElementById("drone-form");
  const inputName = document.getElementById("drone-name");
  const inputPrice = document.getElementById("drone-price");
  const inputQuantity = document.getElementById("drone-quantity");

  if (droneFormEl && inputName && inputPrice && inputQuantity) {
    droneFormEl.addEventListener("submit", ev => {
      ev.preventDefault();
      droneFormEl.querySelectorAll(".field-error").forEach(e => e.remove());
      droneFormEl.querySelectorAll(".field-success").forEach(e => e.remove());

      const name = inputName.value;
      const price = inputPrice.value;
      const quantity = inputQuantity.value;

      const res = addDroneFromForm(name, price, quantity);
      if (!res.ok) {
        // show first error
        const errDiv = document.createElement("div");
        errDiv.className = "field-error";
        errDiv.textContent = res.errors ? res.errors.join(" ") : "Invalid input.";
        inputName.parentElement.appendChild(errDiv);
        inputName.focus();
        return;
      }

      droneFormEl.reset();
      const msg = document.createElement("div");
      msg.className = "field-success";
      msg.style.color = "#0b7a3a";
      msg.style.fontWeight = "700";
      msg.style.marginTop = "0.4rem";
      msg.textContent = `Dron "${escapeHtml(name)}" añadido correctamente.`;

      droneFormEl.appendChild(msg);
      setTimeout(() => msg.remove(), 2500);
    });
  } else {
    console.warn("Inventory form or inputs not found. Make sure you've updated the HTML form with price and quantity fields.");
  }

  const btnClearAll = document.getElementById("btn-clear-all");
  if (btnClearAll) {
    btnClearAll.addEventListener("click", () => {
      showConfirm("¿Seguro que quieres vaciar TODO el inventario? Esta acción no se puede deshacer.", () => {
        saveStoredDrones([]);
        renderInventory();
      });
    });
  }

  // Initial render
  renderInventory();

  // Debug API
  window._dronix = {
    loadStoredDrones,
    saveStoredDrones,
    addDroneFromForm,
    updateDroneObject,
    deleteDrone
  };
});
