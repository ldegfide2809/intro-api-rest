const API_URL = "https://68bb0e1984055bce63f10738.mockapi.io/api/v1/dispositivos_IoT";
const $ = (s) => document.querySelector(s);

function statusBadge(text) {
  return `<span class="badge text-bg-primary">${text}</span>`;
}

// ===== Render =====
function renderRows(data) {
  const tbody = $("#rowsTbody");
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No hay registros</td></tr>`;
    $("#countBadge").textContent = "0";
    return;
  }

  tbody.innerHTML = data
    .slice(0, 5) // 🔹 asegurar solo 5 registros
    .map((registro, index) => {
      const fecha = registro.createdAt
        ? new Date(registro.createdAt).toLocaleString("es-MX", {
            timeZone: "America/Mexico_City",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        : "-";

      return `
        <tr>
          <td>${index + 1}</td>
          <td>${registro.id}</td>
          <td>${statusBadge(registro.status)}</td>
          <td>${registro.ip || "-"}</td>
          <td>${fecha}</td>
        </tr>
      `;
    })
    .join("");

  $("#countBadge").textContent = Math.min(data.length, 5);
}

function renderLatest(item) {
  const box = $("#latestStatus");
  const meta = $("#latestMeta");
  if (!item) {
    box.innerHTML = `<span class="text-muted">Sin datos…</span>`;
    meta.textContent = "";
    return;
  }
  const fecha = item.createdAt
    ? new Date(item.createdAt).toLocaleString("es-MX", { timeZone: "America/Mexico_City" })
    : "-";
  box.innerHTML = `<div class="display-6">${statusBadge(item.status)}</div>`;
  meta.textContent = `ID ${item.id} • ${fecha} • IP ${item.ip || "-"}`;
}

// ===== API =====
async function fetchLastFive() {
  const r = await fetch(API_URL + "?sortBy=createdAt&order=desc&limit=5", { cache: "no-store" });
  if (!r.ok) throw new Error("No se pudo obtener la lista");
  const data = await r.json();
  return data.slice(0, 5); // 🔹 seguridad: solo 5
}

async function createStatusRecord(newRecord) {
  const r = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newRecord),
  });
  if (!r.ok) throw new Error("Error al guardar");
  return r.json();
}

// ===== Init =====
document.addEventListener("DOMContentLoaded", async () => {
  $("#year").textContent = new Date().getFullYear();

  async function refresh() {
    try {
      const data = await fetchLastFive();
      renderRows(data);
      renderLatest(data[0]);
    } catch (err) {
      $("#rowsTbody").innerHTML = `<tr><td colspan="5" class="text-danger text-center">${err.message}</td></tr>`;
      renderLatest(null);
    }
  }

  // Botón actualizar
  $("#refreshBtn").addEventListener("click", refresh);

  // Formulario
  $("#statusForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("#statusSelect").value;
    const name = $("#nameInput")?.value?.trim() || "Dispositivo IoT";
    if (!status) return;

    try {
      await createStatusRecord({ name, status });
      await refresh();
    } catch (err) {
      console.error("Error al guardar:", err);
    }
    $("#statusForm").reset();
  });

  // Cargar al inicio
  refresh();
});
